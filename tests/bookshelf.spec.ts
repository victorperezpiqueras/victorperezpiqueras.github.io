import type { Locator, Page } from "@playwright/test";
import { data, expect, openSection, test } from "./fixtures";

const SHELVES = [
  { label: "Product & Delivery", tag: "agilityDevops" },
  { label: "Software", tag: "software" },
  { label: "In Progress", tag: "pending" },
].filter(({ tag }) => data.library.some((book) => book.tags.includes(tag)));

const shelf = (page: Page, label: string) =>
  page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: label }) });

const bookOn = (tag: string) =>
  data.library.find((book) => book.tags.includes(tag))!;

/** How the 3D volume that holds a book's link is turned. */
const turn = (link: Locator) =>
  link.evaluate((el) => getComputedStyle(el.querySelector(".book")!).transform);

test.beforeEach(async ({ page }) => {
  await openSection(page, "bookshelf");
});

test("books are placed on the shelf of their topic", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 3 })).toHaveText(
    SHELVES.map(({ label }) => label),
  );

  for (const { label, tag } of SHELVES) {
    const spines = data.library
      .filter((book) => book.tags.includes(tag))
      .map((book) => book.spine.text);
    await expect(shelf(page, label).getByRole("link")).toHaveText(spines);
  }
});

test("the site sets how the books lean, turn and move", async ({ page }) => {
  const bookshelf = page.locator("book-shelf");

  await expect(bookshelf).toHaveAttribute("lean", "15");
  await expect(bookshelf).toHaveAttribute("open-lean", "4");
  await expect(bookshelf).toHaveAttribute("open-turn", "90");
  await expect(bookshelf).toHaveAttribute("turn-ms", "1680");
});

test("the shelves are enlarged on wide screens and still fit", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "On mobile the shelves already fill the width");
  const scene = page.locator(".shelf__scene").first();

  const { width } = (await scene.boundingBox())!;
  expect(width).toBeGreaterThan(1280 / 2);

  await page.setViewportSize({ width: 768, height: 800 });
  await expect
    .poll(async () => (await scene.boundingBox())!.width)
    .toBeLessThanOrEqual(768);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(768);
});

test("a click opens a book in a new tab", async ({
  page,
  isMobile,
  expectNewTab,
}) => {
  test.skip(isMobile, "On touch, the first tap shows the cover");
  const { title, link } = bookOn("agilityDevops");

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

test("a card under the shelves links to the repository", async ({
  page,
  expectNewTab,
}) => {
  const { title, description, url } = data.bookshelfRepo;
  const link = page.getByRole("link", { name: title });

  await expect(page.getByText(description)).toBeVisible();
  const shelves = (await page.locator("book-shelf").boundingBox())!;
  const card = (await link.boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(shelves.y + shelves.height);

  await expectNewTab(link, url);
});

test("the title of every book fits its spine", async ({ page }) => {
  for (const { title } of data.library) {
    const overflow = await page
      .getByRole("link", { name: title })
      .locator(".book__spine")
      .evaluate((spine: HTMLElement) => {
        const text = spine.querySelector<HTMLElement>(".book__spine-title")!;
        return {
          across: text.offsetWidth - spine.clientWidth,
          along: text.offsetTop + text.offsetHeight - spine.clientHeight,
        };
      });
    expect(overflow.across, title).toBeLessThanOrEqual(0);
    expect(overflow.along, title).toBeLessThanOrEqual(0);
  }
});
