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
  link.evaluate((el) => getComputedStyle(el.querySelector(".book")!).transform);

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
  const book = shelf(page, "In Progress").getByRole("link");
  const resting = await turn(book);

  await book.hover();

  await expect.poll(() => turn(book)).not.toBe(resting);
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

test("the front edge of the board is horizontal", async ({ page }) => {
  for (const { label } of SHELVES) {
    const front = shelf(page, label).locator(".shelf__plank-front");
    // The box around a sloping edge is taller than the edge itself.
    const { drawn, flat } = await front.evaluate((el: HTMLElement) => {
      const { width, height } = el.getBoundingClientRect();
      return {
        drawn: height / width,
        flat: el.offsetHeight / el.offsetWidth,
      };
    });
    expect(drawn).toBeCloseTo(flat, 3);
  }
});

for (const { label, tag } of SHELVES) {
  test(`moving the mouse along the ${label} shelf opens every book in turn`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Phones have no hover");

    const titles = data.library
      .filter((book) => book.tags.includes(tag))
      .map((book) => book.title);
    const row = shelf(page, label).getByRole("list");
    await row.scrollIntoViewIfNeeded();
    const { x, y, width, height } = (await row.boundingBox())!;
    const openBook = page.getByRole("link").filter({
      has: page.locator(".book--open"),
    });

    const sweep = async (from: number, to: number) => {
      const opened: string[] = [];
      // Small enough to land in the area of the thinnest book.
      const step = Math.sign(to - from) * 4;
      for (let at = from; (to - at) * step > 0; at += step) {
        await page.mouse.move(at, y + height / 2);
        await expect(openBook).toHaveCount(1);
        const title = (await openBook.getAttribute("aria-label"))!;
        if (opened.at(-1) !== title) opened.push(title);
      }
      return opened;
    };

    expect(await sweep(x + 1, x + width - 1)).toEqual(titles);
    expect(await sweep(x + width - 1, x + 1)).toEqual([...titles].reverse());
  });
}

test("a click opens the page of the open book, even under another cover", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Phones have no hover");
  const [first, second] = data.library.filter((book) =>
    book.tags.includes("software"),
  );
  const firstLink = page.getByRole("link", { name: first.title });
  const secondLink = page.getByRole("link", { name: second.title });
  const resting = await turn(firstLink);

  await firstLink.hover();
  await expect.poll(() => turn(firstLink)).not.toBe(resting);
  await secondLink.hover();

  const popup = page.waitForEvent("popup");
  await page.mouse.down();
  await page.mouse.up();
  await expect(await popup).toHaveURL(new URL(second.link).href);
});

test("books keep their real relative sizes", async ({ page }) => {
  const books = await Promise.all(
    data.library.map(async ({ title, size }) => {
      const link = page.getByRole("link", { name: title });
      const drawn = (face: string) =>
        link.locator(face).evaluate((el) => {
          const { width, height } = getComputedStyle(el);
          return { width: parseFloat(width), height: parseFloat(height) };
        });
      const spine = await drawn(".book__spine");
      const cover = await drawn(".book__cover");
      return { size, thickness: spine.width, cover };
    }),
  );

  const pxPerMm = books[0].cover.height / books[0].size.heightMm;
  for (const { size, cover } of books) {
    expect(cover.height / size.heightMm).toBeCloseTo(pxPerMm, 2);
    expect(cover.width / size.widthMm).toBeCloseTo(pxPerMm, 2);
  }

  const byPages = [...books].sort((a, b) => a.size.pages - b.size.pages);
  byPages.slice(1).forEach((book, index) => {
    const thinner = byPages[index];
    if (book.size.pages > thinner.size.pages) {
      expect(book.thickness).toBeGreaterThan(thinner.thickness);
    }
  });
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
