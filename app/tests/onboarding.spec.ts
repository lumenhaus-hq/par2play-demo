import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const shots = path.resolve("test-results/screenshots");

function track(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

async function expectNoOverflow(page: Page) {
  const offenders = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return Array.from(document.querySelectorAll("body *"))
      .flatMap((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return [];
        if (rect.right <= width + 1 && rect.left >= -1) return [];
        const el = node as HTMLElement;
        const text = (el.innerText || "").replace(/\s+/g, " ").slice(0, 48);
        return [`${el.tagName} ${text} left=${rect.left.toFixed(0)} right=${rect.right.toFixed(0)}`];
      })
      .slice(0, 8);
  });
  expect(offenders, offenders.join("\n")).toEqual([]);
}

async function expectContrast(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const summary = results.violations.map(
    (violation) => `${violation.id}: ${violation.help} (${violation.nodes[0]?.html.slice(0, 140) ?? ""})`,
  );
  expect(summary, summary.join("\n")).toEqual([]);
}

async function settle(page: Page, info: TestInfo, name: string, heading: string) {
  const title = page.getByRole("heading", { level: 1, name: heading });
  await expect(title).toBeVisible();
  await expectNoOverflow(page);
  if (info.project.name !== "phone") return;
  await expectContrast(page);
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: false });
}

async function continueOn(page: Page) {
  await page.getByRole("button", { name: "Continue" }).click();
}

test("member onboarding books a weekly lesson", async ({ page }, info) => {
  const errors = track(page);
  await page.goto("app/");
  await expect(page.getByRole("heading", { level: 1, name: "Par2Play" })).toBeVisible();
  await expectNoOverflow(page);
  if (info.project.name === "phone") {
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: path.join(shots, "01-splash.png") });
  }

  await settle(page, info, "02-welcome", "A bay for your people.");
  await page.getByRole("button", { name: "Take a quick tour" }).click();
  await settle(page, info, "03-tour-bay", "A bay, when you want it.");
  await page.getByRole("button", { name: "Continue" }).click();
  await settle(page, info, "04-tour-coach", "A coach in the bay.");
  await page.getByRole("button", { name: "Continue" }).click();
  await settle(page, info, "05-tour-people", "Juniors and coworkers.");
  await page.getByRole("button", { name: "Sign in" }).click();
  await settle(page, info, "06-sign-in", "Welcome, member.");
  await page.getByRole("radio", { name: "Email" }).click();
  await page.getByRole("textbox", { name: "Email" }).fill("mason@example.com");
  await page.getByRole("button", { name: "Send code" }).click();

  await settle(page, info, "07-code", "What's the code?");
  await page.getByRole("textbox", { name: "Code" }).fill("123456");
  await page.getByRole("button", { name: "Confirm" }).click();

  await settle(page, info, "08-hello", "Hello, Mason");
  await expect(page.getByText("Unlimited Practice")).toBeVisible();
  await page.getByRole("button", { name: "Let's set you up" }).click();

  await settle(page, info, "09-dob", "Date of birth");
  await page.getByLabel("Date of birth").fill("1990-04-02");
  await continueOn(page);

  await settle(page, info, "10-intent", "What brings you in?");
  await page.getByRole("radio", { name: "Get better at golf" }).click();
  await continueOn(page);

  await settle(page, info, "11-played", "Ever played?");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "What brings you in?" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Get better at golf" })).toBeChecked();
  await continueOn(page);

  await page.getByRole("radio", { name: "Regularly" }).click();
  await settle(page, info, "11-played", "Ever played?");
  await continueOn(page);

  await settle(page, info, "12-handicap", "Handicap");
  await page.getByRole("textbox", { name: "Handicap" }).fill("12");
  await continueOn(page);

  await settle(page, info, "13-focus", "What to work on");
  await page.getByRole("checkbox", { name: "Short game" }).click();
  await page.getByRole("checkbox", { name: "Consistency" }).click();
  await continueOn(page);

  await settle(page, info, "14-company", "Who do you play with?");
  await page.getByRole("radio", { name: "Friends or family" }).click();
  await continueOn(page);

  await settle(page, info, "15-windows", "When can you come in?");
  await page.getByRole("checkbox", { name: "Weekday evenings" }).click();
  await continueOn(page);

  await settle(page, info, "16-cadence", "Same time each week?");
  await page.getByRole("radio", { name: "Same slot every week" }).click();
  await continueOn(page);

  await settle(page, info, "17-permissions", "Last step");
  await expect(page.getByText("This preview saves your choice on this device.")).toBeVisible();
  await page.getByRole("switch", { name: "Notifications" }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await settle(page, info, "18-match", "Your match");
  await expect(page.getByText(/30-minute lesson is \$100/)).toBeVisible();
  await expect(page.getByText("Nick Schiavo or Nick Monticello")).toBeVisible();
  await expect(page.getByText(/same slot held each week/)).toBeVisible();
  await page.getByRole("button", { name: "Show me another" }).click();
  await expect(page.getByText(/\$70 an hour/)).toBeVisible();
  await page.getByRole("button", { name: "Show me another" }).click();
  await expect(page.getByRole("button", { name: "Book lessons" })).toBeVisible();
  await page.getByRole("button", { name: "Book lessons" }).click();

  await settle(page, info, "19-book", "Book it");
  await expect(page.getByText("Par2Play Somerset, 695 Hamilton Street, Suite G")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Tue · 6:00pm" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Tue · 9:00am" })).toHaveCount(0);
  await expect(page.getByText("Card held. Pay at the venue.")).toBeVisible();
  await page.getByRole("radio", { name: "Tue · 6:00pm" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();

  await settle(page, info, "20-home", "Hello, Mason");
  await expect(page.getByRole("heading", { level: 2, name: "Up next" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Weekly lessons" })).toBeVisible();
  await expect(page.getByText("Tue · 6:00pm").filter({ visible: true })).toHaveCount(1);
  await expect(page.getByText("Card held. Pay at the venue.").filter({ visible: true })).toHaveCount(1);

  await page.getByRole("button", { name: "Settings" }).click();
  await settle(page, info, "21-settings", "Settings");
  await expect(page.getByText("Signed in as Mason")).toBeVisible();
  await page.getByRole("button", { name: "Redo onboarding" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hello, Mason" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Up next" })).toHaveCount(0);

  const serious = errors.filter((error) => /hydrat/i.test(error) || !/favicon/i.test(error));
  expect(serious, serious.join("\n")).toEqual([]);
});

test("a junior path uses parent wording and the Juniors price", async ({ page }, info) => {
  const errors = track(page);
  await page.goto("app/");
  await expect(page.getByRole("heading", { level: 1, name: "A bay for your people." })).toBeVisible();
  await page.getByRole("button", { name: "Sign in" }).click();
  await settle(page, info, "junior-sign-in", "Welcome, member.");
  await page.getByRole("radio", { name: "Phone" }).click();
  await page.getByRole("textbox", { name: "Phone" }).fill("7325550100");
  await page.getByRole("button", { name: "Send code" }).click();
  await page.getByRole("textbox", { name: "Code" }).fill("000000");
  await page.getByRole("button", { name: "Confirm" }).click();
  await page.getByRole("button", { name: "Let's set you up" }).click();
  await page.getByLabel("Date of birth").fill("2015-06-01");
  await continueOn(page);
  await expect(page.getByRole("heading", { level: 1, name: "What brings them in?" })).toBeVisible();
  await expect(page.getByText("A parent or guardian can answer.").filter({ visible: true })).toHaveCount(1);
  await expectNoOverflow(page);
  if (info.project.name === "phone") {
    await expectContrast(page);
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: path.join(shots, "22-junior.png") });
  }
  for (const heading of ["What brings them in?", "Have they played?", "Who do they play with?", "When can they come in?", "Same time each week?"]) {
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await page.getByRole("button", { name: "Skip" }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Last step" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Your match" })).toBeVisible();
  await expect(page.getByText("Juniors is $249 a month.")).toBeVisible();
  await expect(page.getByRole("button", { name: "See Juniors" })).toBeVisible();
  await expectNoOverflow(page);
  expect(errors.filter((error) => /hydrat/i.test(error))).toEqual([]);
});

test("a deep link opens the sign-in screen", async ({ page }) => {
  const errors = track(page);
  await page.goto("app/sign-in/");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, member." })).toBeVisible();
  await expectNoOverflow(page);
  expect(errors.filter((error) => /hydrat/i.test(error))).toEqual([]);
});
