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
        if (node.closest('[data-testid="backdrop"]')) return [];
        for (let up = node.parentElement; up; up = up.parentElement) {
          if (/(auto|scroll)/.test(getComputedStyle(up).overflowX)) {
            const box = up.getBoundingClientRect();
            if (box.left >= -1 && box.right <= width + 1) return [];
          }
        }
        if (rect.right <= width + 1 && rect.left >= -1) return [];
        const el = node as HTMLElement;
        const text = (el.innerText || "").replace(/\s+/g, " ").slice(0, 48);
        return [`${el.tagName} ${text} left=${rect.left.toFixed(0)} right=${rect.right.toFixed(0)} ${el.outerHTML.slice(0, 160)}`];
      })
      .slice(0, 8);
  });
  expect(offenders, offenders.join("\n")).toEqual([]);
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sideways).toBeLessThanOrEqual(0);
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

/** The hero's two actions sit side by side at equal width, above the fold. */
async function expectHeroButtons(page: Page, primary: string, secondary: string) {
  const viewport = page.viewportSize();
  const boxes = await Promise.all([visibleButton(page, primary), visibleButton(page, secondary)].map((button) => button.boundingBox()));
  const [first, second] = boxes;
  expect(first && second).toBeTruthy();
  if (!first || !second || !viewport) return;
  expect(Math.abs(first.width - second.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(first.y - second.y)).toBeLessThanOrEqual(1);
  expect(first.y + first.height).toBeLessThanOrEqual(viewport.height);
}

/** Home at the current viewport: the fold, then the sections below it. */
async function homeShots(page: Page, info: TestInfo, name: string) {
  mkdirSync(shots, { recursive: true });
  const size = info.project.name === "phone" ? "390" : "360";
  await page.screenshot({ path: path.join(shots, `${name}-${size}.png`) });
  await page.getByRole("heading", { level: 2, name: "Your progress" }).evaluate((node) => node.scrollIntoView({ block: "start" }));
  await page.screenshot({ path: path.join(shots, `${name}-${size}-below.png`) });
  await page.getByRole("heading", { level: 2, name: "Leaderboard" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(shots, `${name}-${size}-end.png`) });
  await page.getByTestId("home-hero").scrollIntoViewIfNeeded();
}

/** The checkout must fit one view: nothing on the page scrolls vertically. */
async function expectOneView(page: Page) {
  const scrollers = await page.evaluate(() =>
    Array.from(document.querySelectorAll("body *"))
      .filter((node) => {
        const el = node as HTMLElement;
        const style = getComputedStyle(el);
        return /(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1 && el.clientHeight > 0;
      })
      .map((node) => `${(node as HTMLElement).scrollHeight} > ${(node as HTMLElement).clientHeight}`),
  );
  expect(scrollers, scrollers.join("\n")).toEqual([]);
}

function visibleButton(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true }).filter({ visible: true });
}

async function signIn(page: Page, channel: "Email" | "Phone" = "Email") {
  await page.getByRole("tab", { name: channel }).click();
  await page
    .getByRole("textbox", { name: channel })
    .fill(channel === "Email" ? "mason@example.com" : "7325550100");
  await visibleButton(page, "Send code").click();
  await expect(page.getByRole("heading", { level: 1, name: "Enter your code" })).toBeVisible();
  await page.getByRole("textbox", { name: "Code" }).fill("123456");
  await visibleButton(page, "Verify").click();
}

test("welcome to booking on a membership plan", async ({ page }, info) => {
  const errors = track(page);
  await page.goto("app/");
  await expect(page.getByRole("heading", { level: 1, name: "Par2Play" })).toBeVisible();
  if (info.project.name === "phone") {
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: path.join(shots, "01-splash.png") });
  }
  await settle(page, info, "02-welcome", "Work your way to your first birdie, then hole in one!");
  await expect(page.getByText("First birdie", { exact: true })).toBeVisible();
  await expect(page.getByText("4.9 on Google · 152 reviews")).toBeVisible();
  await visibleButton(page, "Watch the tour").click();

  await settle(page, info, "03-tour", "Inside Par2Play Somerset");
  await expect(page.locator("video")).toHaveCount(1);
  await expect(visibleButton(page, "Play tour")).toBeVisible();
  await expect(visibleButton(page, "Turn sound on")).toBeVisible();
  await visibleButton(page, "See membership plans").click();

  await settle(page, info, "04-plans", "Membership plans");
  await expect(page.getByRole("radio", { name: /Free members day/ })).toBeChecked();
  const struck = page.getByText("$70", { exact: true }).filter({ visible: true });
  await expect(struck).toHaveCSS("text-decoration-line", /line-through/);
  await expect(page.getByText("Great place, great staff, amazing owners.", { exact: false })).toBeVisible();
  await page.getByRole("radio", { name: "Unlimited practice, $200 a month" }).click();
  await visibleButton(page, "Choose plan").click();

  await settle(page, info, "05-sign-in", "Join Unlimited practice");
  await page.getByRole("tab", { name: "Email" }).click();
  await page.getByRole("textbox", { name: "Email" }).fill("mason@example.com");
  await visibleButton(page, "Send code").click();
  await settle(page, info, "06-code", "Enter your code");
  await page.getByRole("textbox", { name: "Code" }).fill("123456");
  await visibleButton(page, "Verify").click();

  await settle(page, info, "07-skill", "Your skill level");
  await page.getByRole("radio", { name: /I play regularly/ }).click();
  await page.getByRole("textbox", { name: "Handicap index" }).fill("12");
  await visibleButton(page, "Continue").click();

  await settle(page, info, "08-goals", "Your goals");
  await page.getByRole("radio", { name: /Get better/ }).click();
  await page.getByRole("checkbox", { name: /Short game/ }).click();
  await page.getByRole("radio", { name: /Friends or family/ }).click();
  await visibleButton(page, "See recommendations").click();

  await settle(page, info, "09-match", "Recommended for you");
  await expect(page.getByText("Top pick")).toBeVisible();
  await expect(page.getByText(/^Picked because: /)).toBeVisible();
  await expect(page.getByText(/Unlimited Practice is \$200 a month/)).toBeVisible();
  await visibleButton(page, "Next option").click();
  await expect(page.getByText("Option 2")).toBeVisible();
  await expect(page.getByText(/30-minute lesson is \$100/)).toBeVisible();
  await visibleButton(page, "Book lessons").click();

  await settle(page, info, "10-checkout", "Checkout");
  await expectOneView(page);
  await expect(page.getByRole("radio", { name: /10 Pack, \$750/ })).toBeChecked();
  await expect(page.getByText("You pay")).toBeVisible();
  await page.getByRole("checkbox", { name: "Pay with points" }).click();
  await expect(page.getByRole("checkbox", { name: "Pay with points" })).toBeChecked();
  await expect(page.getByText("$590", { exact: true })).toBeVisible();
  await expectOneView(page);
  if (info.project.name === "phone") await page.screenshot({ path: path.join(shots, "10b-checkout-points.png") });
  await visibleButton(page, "Pay $590 at the desk").click();

  await settle(page, info, "11-home", "Hey Mason");
  await expect(page.getByText("UP NEXT · LESSONS · 30 MIN")).toBeVisible();
  await expect(page.getByText("9:00am · Bay 1")).toBeVisible();
  await expect(page.getByText("Nick Schiavo, PGA coach")).toBeVisible();
  await expect(page.getByText("+590 pts earned · 480 pts used")).toBeVisible();
  await expect(page.getByLabel("Points wallet, 590 pts")).toBeVisible();
  await expectHeroButtons(page, "Add to calendar", "Cancel");
  await homeShots(page, info, "home-booked");
  await expect(page.getByLabel("First swing, done")).toBeAttached();
  await expect(page.getByText("Unlimited Practice", { exact: true })).toBeVisible();
  await visibleButton(page, "Cancel").click();
  await visibleButton(page, "Yes, cancel").click();
  await expect(page.getByText("Lessons cancelled.")).toBeVisible();
  await expect(page.getByText("YOUR NEXT MOVE")).toBeVisible();
  await visibleButton(page, "Undo").click();
  await expect(page.getByText("9:00am · Bay 1")).toBeVisible();
  await visibleButton(page, "Settings").click();
  await settle(page, info, "12-settings", "Settings");
  await visibleButton(page, "Retake questions").click();
  await expect(page.getByRole("heading", { level: 1, name: "Your skill level" })).toBeVisible();

  const serious = errors.filter((error) => /hydrat/i.test(error) || !/favicon/i.test(error));
  expect(serious, serious.join("\n")).toEqual([]);
});

test("backing out of booking offers a free first hour", async ({ page }, info) => {
  await page.goto("app/sign-in/");
  await signIn(page);
  await expect(page.getByRole("heading", { level: 1, name: "Your skill level" })).toBeVisible();
  await page.getByRole("radio", { name: /A few rounds in/ }).click();
  await visibleButton(page, "Continue").click();
  await page.getByRole("radio", { name: /Play for fun/ }).click();
  await page.getByRole("radio", { name: /On my own/ }).click();
  await visibleButton(page, "See recommendations").click();
  await visibleButton(page, "Book a Bay").click();
  await expect(page.getByRole("heading", { level: 1, name: "Checkout" })).toBeVisible();
  await expect(page.getByText("$70", { exact: true }).filter({ visible: true })).toBeVisible();
  await visibleButton(page, "Not now").click();

  await settle(page, info, "13-members-day", "Your first hour is free");
  await expect(page.getByText("FREE", { exact: true })).toBeVisible();
  const struck = page.getByText("$70", { exact: true }).filter({ visible: true });
  await expect(struck).toHaveCSS("text-decoration-line", /line-through/);
  await visibleButton(page, "Book free hour").click();

  await settle(page, info, "14-checkout-free", "Checkout");
  await expectOneView(page);
  await expect(page.getByText("FREE", { exact: true }).filter({ visible: true })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Pay with points" })).toBeDisabled();
  await visibleButton(page, "Book free hour").click();
  await expect(page.getByRole("heading", { level: 1, name: "Hey Mason" })).toBeVisible();
  await expect(page.getByText(/^UP NEXT · FREE MEMBERS DAY/)).toBeVisible();
  await expectHeroButtons(page, "Add to calendar", "Cancel");
});

test("choosing a junior plan leads with Juniors", async ({ page }, info) => {
  await page.goto("app/plans/");
  await page.getByRole("radio", { name: "Junior, $249 a month" }).click();
  await visibleButton(page, "Choose plan").click();
  await expect(page.getByRole("heading", { level: 1, name: "Join Junior" })).toBeVisible();
  await signIn(page, "Phone");
  await expect(page.getByRole("heading", { level: 1, name: "Your skill level" })).toBeVisible();
  await visibleButton(page, "Skip").click();
  await expect(page.getByRole("heading", { level: 1, name: "Your goals" })).toBeVisible();
  await page.getByRole("radio", { name: /Golf for my kid/ }).click();
  await visibleButton(page, "See recommendations").click();
  await settle(page, info, "15-junior", "Recommended for you");
  await expect(page.getByText("Juniors is $249 a month.")).toBeVisible();
  await expect(visibleButton(page, "See Juniors")).toBeVisible();
});

test("booking hub opens a subpage and checks out in one view", async ({ page }, info) => {
  await page.goto("app/sign-in/");
  await signIn(page);
  await expect(page.getByRole("heading", { level: 1, name: "Your skill level" })).toBeVisible();
  await visibleButton(page, "Skip").click();
  await expect(page.getByRole("heading", { level: 1, name: "Your goals" })).toBeVisible();
  await visibleButton(page, "Skip").click();
  await expect(page.getByRole("heading", { level: 1, name: "Recommended for you" })).toBeVisible();
  await visibleButton(page, "Skip").click();
  await settle(page, info, "17-home-new", "Hey Mason");
  await expect(page.getByRole("heading", { level: 2, name: /Nothing booked. Your clubs are filing a complaint./ })).toBeVisible();
  await expectHeroButtons(page, "Book a Bay", "Find my level");
  await homeShots(page, info, "home-new-member");
  await visibleButton(page, "Book").click();
  await settle(page, info, "18-book-hub", "Book");
  await page.getByRole("button", { name: /^Lessons/ }).click();
  await settle(page, info, "19-lessons", "Lessons");
  const warmUp = page.getByRole("button", { name: /^2\s*Ease into it/ });
  await warmUp.click();
  await expect(warmUp).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/Take a few warm swings/)).toBeVisible();
  if (info.project.name === "phone") await page.screenshot({ path: path.join(shots, "19b-lessons-steps.png") });
  await page.getByText("Four bays", { exact: true }).scrollIntoViewIfNeeded();
  if (info.project.name === "phone") await page.screenshot({ path: path.join(shots, "19c-lessons-perks.png") });
  await page.getByRole("radio", { name: /1 Lesson, \$100/ }).click();
  await visibleButton(page, "Check out").click();
  await settle(page, info, "20-checkout-lesson", "Checkout");
  await expectOneView(page);
  await expect(page.getByRole("radio", { name: /1 Lesson, \$100/ })).toBeChecked();
  await page.getByRole("checkbox", { name: "Pay with points" }).click();
  await expect(visibleButton(page, "Book with points")).toBeVisible();
});

test("home leads with the best next move when nothing is booked", async ({ page }, info) => {
  await page.goto("app/sign-in/");
  await signIn(page);
  await expect(page.getByRole("heading", { level: 1, name: "Your skill level" })).toBeVisible();
  await page.getByRole("radio", { name: /I play regularly/ }).click();
  await page.getByRole("textbox", { name: "Handicap index" }).fill("18");
  await visibleButton(page, "Continue").click();
  await expect(page.getByRole("heading", { level: 1, name: "Your goals" })).toBeVisible();
  await page.getByRole("radio", { name: /Get better/ }).click();
  await page.getByRole("checkbox", { name: /Short game/ }).click();
  await page.getByRole("radio", { name: /On my own/ }).click();
  await visibleButton(page, "See recommendations").click();
  await expect(page.getByRole("heading", { level: 1, name: "Recommended for you" })).toBeVisible();
  await visibleButton(page, "Skip").click();
  await settle(page, info, "home-next-move", "Hey Mason");
  await expect(page.getByText("YOUR NEXT MOVE")).toBeVisible();
  await expect(page.getByText(/with Nick Schiavo or Nick Monticello/)).toBeVisible();
  await expectHeroButtons(page, "Book lessons", "Other options");
  await homeShots(page, info, "home-nothing-booked");
  await expect(page.getByText("weeks in a row", { exact: true })).toBeAttached();
  await expect(page.getByText("150 pts to the next.", { exact: false })).toBeAttached();

  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Hey Mason" })).toBeVisible();
  const shift = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
            if (!entry.hadRecentInput) total += entry.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(total), 1500);
      }),
  );
  expect(shift).toBeLessThan(0.1);
});

test("styleguide renders the shared components", async ({ page }, info) => {
  await page.goto("app/styleguide/");
  await settle(page, info, "16-styleguide", "Styleguide");
  await expect(visibleButton(page, "Primary").first()).toBeVisible();
  await expect(page.getByRole("radio", { name: /More distance/ })).toBeVisible();
});

test("a deep link opens the sign-in screen", async ({ page }) => {
  const errors = track(page);
  await page.goto("app/sign-in/");
  await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
  await expectNoOverflow(page);
  expect(errors.filter((error) => /hydrat/i.test(error))).toEqual([]);
});
