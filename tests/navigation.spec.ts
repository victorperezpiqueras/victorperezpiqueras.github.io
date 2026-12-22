import { data, expect, openSection, test } from "./fixtures";

const SECTION_IDS = [
  "about",
  "projects",
  "achievements",
  "resume",
  "research",
  "bookshelf",
];

test("opens on About me and lists the sections in order", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#tab-about")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  const ids = page
    .getByRole("tab")
    .evaluateAll((tabs) => tabs.map((tab) => tab.id.replace("tab-", "")));
  expect(await ids).toEqual(SECTION_IDS);
});

for (const id of SECTION_IDS) {
  test.describe(`${id} section`, () => {
    test("opens from its tab, under the header", async ({ page, activate }) => {
      await page.goto(id === "about" ? "/#projects" : "/");

      await activate(page.locator(`#tab-${id}`));

      await expect(page.getByRole("tabpanel")).toHaveCount(1);
      await expect(page.locator(`#panel-${id}`)).toBeVisible();
      await expect(page).toHaveURL(`/#${id}`);
      await expect(
        page.getByRole("heading", { level: 1, name: data.header.name }),
      ).toBeVisible();
    });

    test("does not scroll sideways", async ({ page, viewport }) => {
      await openSection(page, id);

      // Compared with the configured width: on phones `innerWidth` grows with
      // the content that overflows.
      const contentWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      expect(contentWidth).toBeLessThanOrEqual(viewport!.width);
    });

    test("stays selected after skipping to content", async ({ page }) => {
      await openSection(page, id);

      await page.getByRole("link", { name: "Skip to content" }).focus();
      await page.keyboard.press("Enter");

      await expect(page.locator("#section-content")).toBeFocused();
      await expect(page.locator(`#panel-${id}`)).toBeVisible();
      await expect(page).toHaveURL(`/#${id}`);
    });
  });
}

test("an unknown section address opens About me", async ({ page }) => {
  await page.goto("/#unknown");

  await expect(page.locator("#panel-about")).toBeVisible();
});

test("arrow, Home and End keys change section", async ({ page }) => {
  await openSection(page, "about");
  await page.locator("#tab-about").focus();

  for (const [key, id] of [
    ["ArrowRight", "projects"],
    ["End", "bookshelf"],
    ["ArrowLeft", "research"],
    ["Home", "about"],
  ]) {
    await page.keyboard.press(key);
    await expect(page.locator(`#tab-${id}`)).toBeFocused();
    await expect(page.locator(`#panel-${id}`)).toBeVisible();
  }
});

test("social links open in a new tab", async ({ page, expectNewTab }) => {
  await page.goto("/");

  for (const [name, url] of [
    ["LinkedIn profile", "https://www.linkedin.com/in/victorperezpiqueras/"],
    ["GitHub profile", "https://github.com/victorperezpiqueras"],
    ["ORCID record", "https://orcid.org/0000-0002-2305-5755"],
  ]) {
    await expectNewTab(page.getByRole("link", { name }), url);
  }
});

test("certification badges open on the first activation", async ({
  page,
  expectNewTab,
}) => {
  await page.goto("/");

  for (const stack of data.header.badgeStacks) {
    const badge = stack.badges[stack.badges.length - 1];
    await expectNewTab(
      page.getByRole("link", { name: badge.label, exact: true }),
      badge.url,
    );
  }
});

test("scroll to top appears after scrolling and returns to the top", async ({
  page,
  activate,
}) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Scroll back to top" });
  await expect(button).toHaveCount(0);

  await page.evaluate(() => window.scrollTo(0, 1000));
  await activate(button);

  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(button).toHaveCount(0);
});
