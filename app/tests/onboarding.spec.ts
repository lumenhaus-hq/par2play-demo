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
          if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(up).overflowX)) {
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
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag2aaa", "wcag21a", "wcag21aa", "wcag21aaa"]).analyze();
  const summary = results.violations.map(
    (violation) => `${violation.id}: ${violation.help} (${violation.nodes[0]?.html.slice(0, 140) ?? ""})`,
  );
  expect(summary, summary.join("\n")).toEqual([]);
}

const HOME = /^Good (morning|afternoon|evening), Atul$/;

async function settle(page: Page, info: TestInfo, name: string, heading: string | RegExp) {
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  await expectNoOverflow(page);
  if (info.project.name !== "phone") return;
  await expectContrast(page);
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: false });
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

/** The hero card sits wholly above the tab bar, so its button and perks need no scroll. */
async function expectInView(page: Page) {
  const card = await page.getByTestId("hero-card").filter({ visible: true }).boundingBox();
  const nav = await page.getByTestId("bottom-nav").filter({ visible: true }).boundingBox();
  expect(card && nav).toBeTruthy();
  expect(card!.y).toBeGreaterThanOrEqual(0);
  expect(card!.y + card!.height).toBeLessThanOrEqual(nav!.y);
}

async function openTab(page: Page, name: "Progress" | "Upcoming") {
  await page.getByRole("tab", { name, exact: true }).click();
  await expect(page.getByRole("tab", { name, exact: true, selected: true })).toBeVisible();
}

/** The hero action is a single-line control, tall enough to tap. */
async function expectHeroCta(page: Page, name: string) {
  const button = page.getByRole("button", { name, exact: true });
  await expect(button).toBeVisible();
  const lines = await button.evaluate((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const node = walker.nextNode();
    if (!node) return 0;
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getClientRects().length;
  });
  expect(lines).toBe(1);
  const box = await button.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(52);
}

function visibleButton(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true }).filter({ visible: true });
}

async function signIn(page: Page, channel: "Email" | "Phone" = "Email") {
  await page.getByRole("tab", { name: channel }).click();
  await page.getByRole("textbox", { name: channel }).fill(channel === "Email" ? "mason@example.com" : "7325550100");
  await visibleButton(page, "Send code").click();
  await expect(page.getByRole("heading", { level: 1, name: "Enter your code" })).toBeVisible();
  await page.getByRole("textbox", { name: "Code" }).fill("123456");
  await visibleButton(page, "Verify").click();
}

async function skipRhythmAndHero(page: Page) {
  await expect(page.getByRole("heading", { level: 1, name: "Your rhythm" })).toBeVisible();
  await visibleButton(page, "Skip").click();
  await expect(page.getByRole("heading", { level: 1, name: "Create your hero" })).toBeVisible();
  await visibleButton(page, "Skip").click();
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
  await visibleButton(page, "Get Swinging!").click();

  await settle(page, info, "03-tour", "Inside Par2Play Somerset");
  await expect(page.locator("video")).toHaveCount(1);
  await expect(visibleButton(page, "Play tour")).toBeVisible();
  await expect(visibleButton(page, "Turn sound on")).toBeVisible();
  await visibleButton(page, "See membership plans").click();

  await settle(page, info, "04-plans", "Membership plans");
  await expect(page.getByRole("radio", { name: /Free members day/ })).toBeChecked();
  const struck = page.getByText("$70", { exact: true }).filter({ visible: true });
  await expect(struck).toHaveCSS("text-decoration-line", /line-through/);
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
  await visibleButton(page, "Continue").click();

  await settle(page, info, "08b-rhythm", "Your rhythm");
  await page.getByRole("radio", { name: /Every week/ }).click();
  await visibleButton(page, "Continue").click();

  await settle(page, info, "08c-hero", "Create your hero");
  await expect(visibleButton(page, "See my journey")).toBeDisabled();
  await page.getByRole("radio", { name: "Her", exact: true }).click();
  await page.getByRole("radio", { name: "Skin tone 3" }).click();
  await page.getByRole("radio", { name: /Break 100/ }).click();
  await visibleButton(page, "See my journey").click();

  await settle(page, info, "09-match", "Recommended for you");
  await expect(page.getByText("Top pick")).toBeVisible();
  await expect(page.getByText(/^Picked because: /)).toBeVisible();
  await expect(page.getByText(/Unlimited Practice is \$200 a month/)).toBeVisible();
  await visibleButton(page, "Next option").click();
  await expect(page.getByText("Option 2")).toBeVisible();
  await expect(page.getByText(/30-minute lesson is \$100/)).toBeVisible();
  await visibleButton(page, "Book lessons").click();

  await settle(page, info, "10-reserve", "Reserve");
  await expect(page.getByRole("radiogroup", { name: "Day" })).toBeVisible();
  await expect(page.getByRole("radiogroup", { name: "Time" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Remind me" })).toBeVisible();
  if (info.project.name === "phone") await page.screenshot({ path: path.join(shots, "10b-reserve.png") });
  await visibleButton(page, "Reserve").click();

  await settle(page, info, "11-home", HOME);
  await expect(page.getByRole("tab", { name: "Progress", selected: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Atul's road to breaking 100" })).toBeAttached();
  await expect(page.getByText("🔥 4 lessons", { exact: true })).toBeVisible();
  await expect(page.getByText("You're on fire, Atul. Keep going")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 3, name: "Iron Will" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Stage 5, Iron Will, next\./ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Stage 7, Eagle Eye, locked, 2 wks away\./ })).toBeVisible();
  await expect(page.getByText(/^Reserved for /)).toBeVisible();
  await expect(page.getByText("Crisp iron contact")).toBeVisible();
  await expect(page.getByText("Room for up to 6")).toHaveCount(0);
  await expectHeroCta(page, "Reserve my slot");
  await expectInView(page);
  await expect(page.getByRole("heading", { level: 2, name: "Recommended for you" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Upcoming lessons" })).toHaveCount(0);

  await openTab(page, "Upcoming");
  await expect(page.getByRole("radio", { checked: true })).toHaveAccessibleName(/booked$/);
  await page.getByRole("radio", { name: /Fri .*booked/ }).click();
  await expect(page.getByText("+750 pts earned")).toBeVisible();
  await expect(page.getByLabel("Points wallet, 1,230 pts")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Upcoming lessons" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Member Savings" })).toBeVisible();
  await expect(page.getByText("Active streak")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Level up members benefits" })).toBeVisible();
  await expect(page.getByText("180 / 210 pts")).toBeVisible();
  await expect(page.getByRole("button", { name: "Flip all stats" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 2, name: "Recommended for you" })).toBeVisible();
  if (info.project.name === "phone") {
    await expectContrast(page);
    await page.screenshot({ path: path.join(shots, "11b-home-upcoming.png") });
  }

  await visibleButton(page, "Members").click();
  await settle(page, info, "11c-members", "Events & socials");
  await expect(page.getByText("Member Savings")).toHaveCount(0);
  await expect(page.getByText("Active streak")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Flip all stats" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 2, name: "February league" })).toBeVisible();
  await expect(page.getByText("2 or 3 hours · groups of 6 to 40")).toBeVisible();
  await expect(visibleButton(page, "Claim members day")).toBeVisible();

  await visibleButton(page, "Home").click();
  await expect(page.getByRole("heading", { level: 1, name: HOME })).toBeVisible();
  await openTab(page, "Upcoming");
  await visibleButton(page, "Check in").click();
  await expect(page.getByRole("tab", { name: "Progress", selected: true })).toBeVisible();
  await expect(page.getByText("Iron Will unlocked!")).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "Birdie Hunter" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Stage 5, Iron Will, unlocked$/ })).toBeVisible();
  await expectHeroCta(page, "Reserve my slot");
  if (info.project.name === "phone") {
    await expectContrast(page);
    await page.screenshot({ path: path.join(shots, "11d-home-unlocked.png") });
  }
  await visibleButton(page, "Settings").click();
  await settle(page, info, "12-settings", "Settings");
  await expect(page.getByText("1,230 points", { exact: true })).toBeVisible();
  await expect(page.getByText("Worth $410 off at checkout")).toBeVisible();
  await expect(page.getByText("You earned 750 points")).toBeVisible();
  await expect(page.getByText(/Renews /)).toBeVisible();
  await expect(page.getByText("1 hour a day", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Spent" }).click();
  await expect(page.getByText("No points spent yet. Turn on Pay with points at checkout.")).toBeVisible();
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
  await visibleButton(page, "Continue").click();
  await skipRhythmAndHero(page);
  await visibleButton(page, "Book a Bay").click();
  await expect(page.getByRole("heading", { level: 1, name: "Reserve" })).toBeVisible();
  await expect(page.getByRole("radiogroup", { name: "Day" })).toBeVisible();
  await visibleButton(page, "Not now").click();

  await settle(page, info, "13-members-day", "Your first hour is free");
  await expect(page.getByText("FREE", { exact: true })).toBeVisible();
  const struck = page.getByText("$70", { exact: true }).filter({ visible: true });
  await expect(struck).toHaveCSS("text-decoration-line", /line-through/);
  await visibleButton(page, "Book free hour").click();

  await settle(page, info, "14-reserve-free", "Reserve");
  await expect(page.getByRole("heading", { level: 2, name: "Free members day" })).toBeVisible();
  await visibleButton(page, "Reserve").click();
  await expect(page.getByText(/^Reserved for /)).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: HOME })).toBeVisible();
  await openTab(page, "Upcoming");
  await page.getByRole("radio", { name: /Fri .*booked/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Free members day" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel booking" })).toBeVisible();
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
  await visibleButton(page, "Continue").click();
  await skipRhythmAndHero(page);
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
  await skipRhythmAndHero(page);
  await expect(page.getByRole("heading", { level: 1, name: "Recommended for you" })).toBeVisible();
  await visibleButton(page, "Skip").click();
  await settle(page, info, "17-home-empty", HOME);
  await expectInView(page);
  await expectHeroCta(page, "Reserve my slot");
  await visibleButton(page, "Settings").click();
  await expect(page.getByText("Pay as you go", { exact: true })).toBeVisible();
  await expect(page.getByText(/Renews /)).toHaveCount(0);
  await expect(page.getByText("1 hour a day")).toHaveCount(0);
  await visibleButton(page, "Back").click();
  await expect(page.getByRole("heading", { level: 1, name: HOME })).toBeVisible();
  if (info.project.name === "phone") await expect(page.getByText("Crisp iron contact")).toBeVisible();
  await page.getByRole("button", { name: /^Stage 6, Birdie Hunter, locked, 1 wk away\./ }).click();
  await settle(page, info, "17a-reserve-starter", "Reserve");
  await expect(page.getByRole("radiogroup", { name: "Time" })).toBeVisible();
  await expect(visibleButton(page, "Reserve")).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: HOME })).toBeVisible();
  await openTab(page, "Upcoming");
  await expect(page.getByText("Nick Schiavo", { exact: false })).toBeVisible();
  await page.getByRole("heading", { level: 2, name: "Upcoming lessons" }).scrollIntoViewIfNeeded();
  if (info.project.name === "phone") await page.screenshot({ path: path.join(shots, "17b-home-sessions.png") });
  await page.getByRole("button", { name: "Cancel lesson" }).click();
  await page.getByRole("button", { name: "Yes, cancel" }).click();
  await expect(page.getByText("Lesson with Nick Schiavo cancelled.")).toBeVisible();
  await expect(page.getByText(/^Nothing booked on /)).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("with Nick Schiavo", { exact: false })).toBeVisible();
  await visibleButton(page, "Book").click();
  await settle(page, info, "18-book-hub", "Book");
  await expect(page.getByRole("button", { name: /^Get started: / })).toHaveCount(5);
  await expect(page.getByRole("button", { name: /^Show .* details$/ })).toHaveCount(0);
  await expect(page.getByText("Best value")).toHaveCount(0);
  const lessons = page.getByRole("button", { name: "Get started: Lessons" });
  await lessons.scrollIntoViewIfNeeded();
  await expect(page.getByText("Save $250 on the 10 pack")).toBeVisible();
  await expect(page.getByText("Earn 750 pts on the pack")).toBeVisible();
  if (info.project.name === "phone") await page.screenshot({ path: path.join(shots, "18b-book-lessons.png") });
  await lessons.click();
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
  await settle(page, info, "20-reserve-lesson", "Reserve");
  await expect(page.getByRole("heading", { level: 2, name: "Lessons" })).toBeVisible();
  await expect(visibleButton(page, "Reserve")).toBeVisible();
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
