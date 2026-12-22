import type { Page } from "@playwright/test";
import { data, expect, openSection, test } from "./fixtures";

const SHELVES = [
  { label: "Agility & DevOps", tag: "agilityDevops" },
  { label: "Software", tag: "software" },
  { label: "In Progress", tag: "pending" },
];

const shelf = (page: Page, label: string) =>
  page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: label }) });

test.beforeEach(async ({ page }) => {
  await openSection(page, "bookshelf");
});

test("books are placed on the shelf of their topic", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 3 })).toContainText(
    SHELVES.map(({ label }) => label),
  );

  for (const { label, tag } of SHELVES) {
    const spines = data.library
      .filter((book) => book.tags.includes(tag))
      .map((book) => book.spine.text);
    await expect(shelf(page, label).getByRole("link")).toHaveText(spines);
  }
});

test("a book opens in a new tab", async ({ page, expectNewTab }) => {
  const { title, link } = data.library.find((book) =>
    book.tags.includes("pending"),
  )!;

  await expectNewTab(page.getByRole("link", { name: title }), link);
});

test("hovering a book turns it", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have no hover");
  const book = shelf(page, "In Progress").getByRole("listitem");
  const resting = await book.evaluate((el) => getComputedStyle(el).transform);

  await book.hover();

  await expect(book).not.toHaveCSS("transform", resting);
});

test("hovering a label enlarges it and its shelf", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Phones have no hover");
  const label = page.getByRole("heading", { name: "Software" });
  const plank = shelf(page, "Software").locator(".shelf__plank");
  const width = async (target: typeof label) =>
    (await target.boundingBox())!.width;
  const labelWidth = await width(label);
  const plankWidth = await width(plank);

  await label.hover();

  await expect.poll(() => width(label)).toBeGreaterThan(labelWidth);
  await expect.poll(() => width(plank)).toBeGreaterThan(plankWidth);
});
