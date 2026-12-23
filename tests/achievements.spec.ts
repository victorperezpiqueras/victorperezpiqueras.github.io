import {
  data,
  expect,
  expectImagesToLoad,
  openSection,
  test,
} from "./fixtures";

test.beforeEach(async ({ page }) => {
  await openSection(page, "achievements");
});

test("achievements are listed newest first with their image", async ({
  page,
}) => {
  const panel = page.getByRole("tabpanel");

  await expect(panel.getByRole("listitem")).toHaveText(
    data.achievements.map((achievement) => achievement.title).reverse(),
  );
  await expectImagesToLoad(panel.getByRole("img"));
});

test("an achievement opens in a new tab", async ({ page, expectNewTab }) => {
  const { title, url } = data.achievements.find((item) => item.url)!;

  await expectNewTab(page.getByRole("link", { name: title }), url!);
});

test("an achievement without a link is not a link", async ({ page }) => {
  const { title } = data.achievements.find((item) => !item.url)!;
  const item = page.getByRole("listitem").filter({ hasText: title });

  await expect(item).toBeVisible();
  await expect(item.getByRole("link")).toHaveCount(0);
});

for (const width of [375, 768, 1280]) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("every card fills its column", async ({ page }) => {
      const columns = page.getByRole("tabpanel").getByRole("listitem");
      await expect(columns).toHaveCount(data.achievements.length);

      const gaps = await columns.evaluateAll((items) =>
        items.map(
          (item) =>
            item.getBoundingClientRect().width -
            item.firstElementChild!.getBoundingClientRect().width,
        ),
      );
      expect(gaps).toEqual(data.achievements.map(() => 0));
    });
  });
}
