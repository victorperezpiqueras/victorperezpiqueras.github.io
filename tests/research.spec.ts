import { data, expect, openSection, test } from "./fixtures";

const published = data.researches.filter((item) => item.published).reverse();

test.beforeEach(async ({ page }) => {
  await openSection(page, "research");
});

test("published research is listed newest first", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 3 })).toHaveText(
    published.map((item) => item.title),
  );
});

test("a publication shows its details", async ({ page }) => {
  const [latest] = published;
  const item = page
    .getByRole("tabpanel")
    .getByRole("listitem")
    .filter({ hasText: latest.title });

  for (const text of [
    latest.authors,
    latest.conferenceJournalTitle,
    latest.year,
    latest.type,
  ]) {
    await expect(item).toContainText(text, { ignoreCase: true });
  }
});

test("a publication opens in a new tab", async ({ page, expectNewTab }) => {
  const { title, url } = published.find((item) => item.url)!;

  await expectNewTab(page.getByRole("link", { name: title }), url);
});
