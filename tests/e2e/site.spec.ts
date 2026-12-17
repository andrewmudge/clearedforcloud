import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getPublishedProjects } from "../../src/lib/projects";

const routes = [
  "/",
  "/projects",
  "/about",
  ...getPublishedProjects().map((p) => `/projects/${p.slug}`),
];

function trackConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on(
    "console",
    (msg) => msg.type() === "error" && errors.push(msg.text()),
  );
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

for (const route of routes) {
  test(`${route} renders, has no console errors and no serious a11y violations`, async ({
    page,
  }) => {
    const errors = trackConsoleErrors(page);
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/Andrew Mudge/);

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    const serious = violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(
      serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
    ).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("internal links resolve", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const route of routes) {
    await page.goto(route);
    const hrefs = await page
      .locator("a[href^='/']")
      .evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const href of hrefs) seen.add(href.split("#")[0] || "/");
  }
  for (const href of seen) {
    const res = await request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test("unknown routes show the 404 page", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(
    page.getByRole("link", { name: /case studies|home/i }).first(),
  ).toBeVisible();
});

test("skip link moves focus to main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: /skip to content/i });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("mobile menu is keyboard operable", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile",
    "menu button is hidden from md up",
  );
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /open menu/i });
  const menu = page.locator(
    `[id="${await toggle.getAttribute("aria-controls")}"]`,
  );
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: /close menu/i }),
  ).toHaveAttribute("aria-expanded", "true");
  const menuLink = menu.getByRole("link", { name: "Work" });
  await expect(menuLink).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(menuLink).toBeHidden();
  await expect(page.getByRole("button", { name: /open menu/i })).toBeFocused();

  await page.getByRole("button", { name: /open menu/i }).click();
  await menu.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(menu).toBeHidden();
});

test("architecture diagrams have a text alternative", async ({ page }) => {
  for (const p of getPublishedProjects().filter((p) => p.architecture)) {
    await page.goto(`/projects/${p.slug}`);
    const svg = page.locator("#architecture svg[role='img']");
    await expect(svg).toHaveAttribute("aria-labelledby", /.+/);
    await expect(page.locator("#architecture details")).toHaveCount(1);
  }
});
