import type { Locator, Page } from "@playwright/test";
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

const bookOn = (tag: string) =>
  data.library.find((book) => book.tags.includes(tag))!;

/** How the 3D volume that holds a book's link is turned. */
const turn = (link: Locator) =>
  link.evaluate((el) => getComputedStyle(el.closest("li")!).transform);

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

test("a click opens a book in a new tab", async ({
  page,
  isMobile,
  expectNewTab,
}) => {
  test.skip(isMobile, "On touch, the first tap shows the cover");
  const { title, link } = bookOn("pending");

  await expectNewTab(page.getByRole("link", { name: title }), link);
});

test("the first tap shows the cover and the second opens the book", async ({
  page,
  isMobile,
  expectNewTab,
}) => {
  test.skip(!isMobile, "Tapping needs a touch screen");
  const { title, link } = bookOn("software");
  const book = page.getByRole("link", { name: title });
  const resting = await turn(book);

  await book.tap();

  await expect.poll(() => turn(book)).not.toBe(resting);
  expect(page.context().pages()).toHaveLength(1);

  await expectNewTab(book.locator(".book__cover"), link);
});

test("tapping elsewhere closes the open book", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Tapping needs a touch screen");
  const first = page.getByRole("link", { name: bookOn("software").title });
  const second = page.getByRole("link", { name: bookOn("pending").title });
  const firstResting = await turn(first);
  const secondResting = await turn(second);

  await first.tap();
  await expect.poll(() => turn(first)).not.toBe(firstResting);

  await second.tap();
  await expect.poll(() => turn(first)).toBe(firstResting);
  await expect.poll(() => turn(second)).not.toBe(secondResting);

  await page.getByText("Books that shaped how I work").tap();
  await expect.poll(() => turn(second)).toBe(secondResting);
  expect(page.context().pages()).toHaveLength(1);
});

test("a mouse on a touch screen turns a book and opens it with one click", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Covers a mouse attached to a touch device");
  const { title, link } = bookOn("pending");
  const book = page.getByRole("link", { name: title });
  const resting = await turn(book);

  await book.hover();
  await expect.poll(() => turn(book)).not.toBe(resting);

  const popup = page.waitForEvent("popup");
  await book.click();
  await expect(await popup).toHaveURL(new URL(link).href);
});

test("the keyboard turns a book on focus and opens it with Enter", async ({
  page,
}) => {
  const { title, link } = bookOn("agilityDevops");
  const book = page.getByRole("link", { name: title });
  const resting = await turn(book);

  await page.locator("#tab-bookshelf").focus();
  await expect(async () => {
    await page.keyboard.press("Tab");
    await expect(book).toBeFocused({ timeout: 100 });
  }).toPass();
  await expect.poll(() => turn(book)).not.toBe(resting);

  const popup = page.waitForEvent("popup");
  await page.keyboard.press("Enter");
  await expect(await popup).toHaveURL(new URL(link).href);
});

test("the instructions fit the input", async ({ page, isMobile }) => {
  const instructions = page.getByText("Books that shaped how I work");

  await expect(instructions).toContainText(
    isMobile ? /\btap\b/i : /\bhover\b/i,
  );
  await expect(instructions).not.toContainText(
    isMobile ? /\bhover\b/i : /\btap\b/i,
  );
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
