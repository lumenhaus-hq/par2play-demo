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
    .withTags(["wcag2a", "wcag2aa", "wcag2aaa", "wcag21a", "wcag21aa", "wcag21aaa"])
    .analyze();
  const summary = results.violations.map(
    (violation) => `${violation.id}: ${violation.help} (${violation.nodes[0]?.html.slice(0, 140) ?? ""})`,
  );
  expect(summary, summary.join("\n")).toEqual([]);
}

async function settle(page: Page, info: TestInfo, name: string, heading: string) {
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  await expectNoOverflow(page);
  if (info.project.name !== "phone") return;
  await expectContrast(page);
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: false });
}

function visibleButton(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true }).filter({ visible: true });
}

async function signIn(page: Page) {
  await page.getByRole("radio", { name: "Email" }).click();
  await page.getByRole("textbox", { name: "Email" }).fill("mason@example.com");
  await visibleButton(page, "Send code").click();
  await page.getByRole("textbox", { name: "Code" }).fill("123456");
  await visibleButton(page, "Confirm").click();
}

test("member onboarding books a weekly lesson", async ({ page }, info) => {
  const errors = track(page);
  await page.goto("app/");
  await expect(page.getByRole("heading", { level: 1, name: "Par2Play" })).toBeVisible();
  if (info.project.name === "phone") {
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: path.join(shots, "01-splash.png") });
  }
  await settle(page, info, "02-welcome", "A bay for your people.");
  await visibleButton(page, "Take a quick tour").click();
  await settle(page, info, "03-tour", "A bay, when you want it.");
  await visibleButton(page, "Continue").click();
  await settle(page, info, "04-tour-coach", "A coach in the bay.");
  await visibleButton(page, "Sign in").click();
  await settle(page, info, "05-sign-in", "Welcome, member.");
  await page.getByRole("radio", { name: "Email" }).click();
  await page.getByRole("textbox", { name: "Email" }).fill("mason@example.com");
  await visibleButton(page, "Send code").click();
  await settle(page, info, "06-code", "What's the code?");
  await page.getByRole("textbox", { name: "Code" }).fill("123456");
  await visibleButton(page, "Confirm").click();
  await settle(page, info, "07-you", "Name and date of birth");
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveValue("Mason");
  await page.getByLabel("Date of birth").fill("1990-04-02");
  await visibleButton(page, "Continue").click();

  await settle(page, info, "08-experience", "Experience with golf");
  await page.getByRole("radio", { name: /I play/ }).click();
  await page.getByRole("textbox", { name: "Handicap index" }).fill("12");
  await visibleButton(page, "Continue").click();

  await settle(page, info, "09-looking", "What are you looking for?");
  await page.getByRole("radio", { name: /Get better/ }).click();
  await page.getByRole("checkbox", { name: /Get up and down/ }).click();
  await visibleButton(page, "Continue").click();

  await settle(page, info, "10-time", "Time preference");
  await page.getByRole("checkbox", { name: /After work/ }).click();
  await page.getByRole("radio", { name: /Same hour each week/ }).click();
  await visibleButton(page, "Continue").click();

  await settle(page, info, "11-social", "Social or solo?");
  await page.getByRole("radio", { name: /Friends or family/ }).click();
  await visibleButton(page, "Continue").click();

  await settle(page, info, "12-match", "Your next move");
  await expect(page.getByText("Best first move")).toBeVisible();
  await expect(page.getByText(/Why this fits you/)).toBeVisible();
  await expect(page.getByText(/30-minute lesson is \$100/)).toBeVisible();
  await visibleButton(page, "Show me another").click();
  await expect(page.getByText(/\$70 an hour/)).toBeVisible();
  await visibleButton(page, "Show me another").click();
  await visibleButton(page, "Book lessons").click();

  await settle(page, info, "13-lessons", "Lessons");
  await expect(page.getByRole("tab", { name: "Lessons" })).toBeVisible();
  await expect(page.getByText(/How a lesson works/)).toBeVisible();
  await visibleButton(page, "Pick a time").click();

  await settle(page, info, "13-book", "Book it");
  await expect(page.getByText("Par2Play Somerset, 695 Hamilton Street, Suite G")).toBeVisible();
  await expect(page.getByRole("switch", { name: "Remind me before my session?" })).toBeChecked();
  await expect(page.getByText(/Points wallet/)).toBeVisible();
  await visibleButton(page, "Confirm").click();

  await settle(page, info, "14-home", "Hello Mason");
  await expect(page.getByRole("button", { name: /pts/i })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Overview" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Up next" })).toBeVisible();
  await expect(page.getByText("Tue · 6:00pm").filter({ visible: true })).toHaveCount(1);
  await page.getByRole("tab", { name: "Activity" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "This week in the bay" })).toBeVisible();
  await visibleButton(page, "Settings").click();
  await settle(page, info, "15-settings", "Settings");
  await visibleButton(page, "Redo onboarding").click();
  await expect(page.getByRole("heading", { level: 1, name: "Name and date of birth" })).toBeVisible();

  const serious = errors.filter((error) => /hydrat/i.test(error) || !/favicon/i.test(error));
  expect(serious, serious.join("\n")).toEqual([]);
});

test("backing out of booking offers a free members day", async ({ page }, info) => {
  await page.goto("app/sign-in/");
  await signIn(page);
  await page.getByLabel("Date of birth").fill("1990-04-02");
  await visibleButton(page, "Continue").click();
  await page.getByRole("radio", { name: /A few rounds/ }).click();
  await visibleButton(page, "Continue").click();
  await page.getByRole("radio", { name: /Just for fun/ }).click();
  await visibleButton(page, "Continue").click();
  await page.getByRole("checkbox", { name: /Weekends/ }).click();
  await page.getByRole("radio", { name: /I'll book as I go/ }).click();
  await visibleButton(page, "Continue").click();
  await page.getByRole("radio", { name: /Just me/ }).click();
  await visibleButton(page, "Continue").click();
  await visibleButton(page, "Book a Bay").click();
  await visibleButton(page, "Not now").click();
  await settle(page, info, "16-members-day", "Try a free members day");
  await expect(page.getByText("FREE", { exact: true })).toBeVisible();
  const struck = page.getByText("$70", { exact: true }).filter({ visible: true });
  await expect(struck).toBeVisible();
  await expect(struck).toHaveCSS("text-decoration-line", /line-through/);
  await visibleButton(page, "Try members day").click();
  await expect(page.getByRole("heading", { level: 1, name: "Hello Mason" })).toBeVisible();
  await expect(page.getByText("FREE", { exact: true }).filter({ visible: true })).toHaveCount(1);
});

test("a junior path recommends Juniors", async ({ page }, info) => {
  await page.goto("app/sign-in/");
  await page.getByRole("radio", { name: "Phone" }).click();
  await page.getByRole("textbox", { name: "Phone" }).fill("7325550100");
  await visibleButton(page, "Send code").click();
  await page.getByRole("textbox", { name: "Code" }).fill("000000");
  await visibleButton(page, "Confirm").click();
  await page.getByLabel("Date of birth").fill("2015-06-01");
  await visibleButton(page, "Continue").click();
  await expect(page.getByRole("heading", { name: "Experience with golf" })).toBeVisible();
  await page.getByRole("button", { name: "Skip", exact: true }).last().click();
  await expect(page.getByRole("heading", { name: "What are you looking for?" })).toBeVisible();
  await page.getByRole("radio", { name: /For my kid/ }).last().click();
  await page.getByRole("button", { name: "Continue", exact: true }).last().click();
  await expect(page.getByRole("heading", { name: "Time preference" })).toBeVisible();
  await page.getByRole("button", { name: "Skip", exact: true }).last().click();
  await expect(page.getByRole("heading", { name: "Social or solo?" })).toBeVisible();
  await page.getByRole("button", { name: "Skip", exact: true }).last().click();
  await settle(page, info, "17-junior", "Your next move");
  await expect(page.getByText("Juniors is $249 a month.")).toBeVisible();
  await expect(visibleButton(page, "See Juniors")).toBeVisible();
});

test("styleguide renders the shared components", async ({ page }, info) => {
  await page.goto("app/styleguide/");
  await settle(page, info, "18-styleguide", "Styleguide");
  await expect(visibleButton(page, "Primary").first()).toBeVisible();
  await expect(page.getByRole("radio", { name: /Add yards off the tee/ })).toBeVisible();
});

test("a deep link opens the sign-in screen", async ({ page }) => {
  const errors = track(page);
  await page.goto("app/sign-in/");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, member." })).toBeVisible();
  await expectNoOverflow(page);
  expect(errors.filter((error) => /hydrat/i.test(error))).toEqual([]);
});
