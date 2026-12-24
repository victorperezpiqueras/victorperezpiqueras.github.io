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

test("tapping elsewhere closes the open book", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Tapping needs a touch screen");
  const first = page.getByRole("link", { name: bookOn("software").title });
  const second = page.getByRole("link", {
    name: bookOn("agilityDevops").title,
  });
  const firstResting = await turn(first);
  const secondResting = await turn(second);

  await first.tap();
  await expect.poll(() => turn(first)).not.toBe(firstResting);

  await second.tap();
  await expect.poll(() => turn(first)).toBe(firstResting);
  await expect.poll(() => turn(second)).not.toBe(secondResting);

  await page.getByRole("heading", { level: 1 }).tap();
  await expect.poll(() => turn(second)).toBe(secondResting);
  expect(page.context().pages()).toHaveLength(1);
});

test("a mouse on a touch screen turns a book and opens it with one click", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Covers a mouse attached to a touch device");
  const { title, link } = bookOn("agilityDevops");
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

test("hovering a book turns it", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have no hover");
  const book = page.getByRole("link", { name: bookOn("software").title });
  const resting = await turn(book);

  await book.hover();

  await expect.poll(() => turn(book)).not.toBe(resting);
});

test("the title of a shelf is on its board", async ({ page }) => {
  for (const { label } of SHELVES) {
    const section = shelf(page, label);
    const title = (await section.getByRole("heading").boundingBox())!;
    const board = (await section.locator(".shelf__plank-front").boundingBox())!;
    expect(title.x).toBeGreaterThanOrEqual(board.x);
    expect(title.y).toBeGreaterThanOrEqual(board.y);
    expect(title.x + title.width).toBeLessThanOrEqual(board.x + board.width);
    expect(title.y + title.height).toBeLessThanOrEqual(board.y + board.height);
  }
});

test("nothing cuts off the glow of a board", async ({ page }) => {
  for (const { label } of SHELVES) {
    const clippedBy = await shelf(page, label)
      .locator(".shelf__plank-front")
      .evaluate((front) => {
        const clipping: string[] = [];
        for (
          let el = front.parentElement;
          el && el !== document.body;
          el = el.parentElement
        ) {
          if (getComputedStyle(el).overflow !== "visible") {
            clipping.push(el.className);
          }
        }
        return clipping;
      });
    expect(clippedBy).toEqual([]);
  }
});

test("the faces of a board meet at its edges", async ({ page }) => {
  for (const { label } of SHELVES) {
    // Measured in one go, because the section moves while it fades in.
    const [front, top, side] = await shelf(page, label).evaluate((el) =>
      ["front", "top", "side"].map((face) => {
        const { x, y, width, height } = el
          .querySelector(`.shelf__plank-${face}`)!
          .getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
    expect(top.x).toBeCloseTo(front.x, 0);
    expect(top.y + top.height).toBeCloseTo(front.y, 0);
    expect(side.x).toBeCloseTo(front.x + front.width, 0);
    expect(side.y + side.height).toBeCloseTo(front.y + front.height, 0);
    // The far corner of the board belongs to both the top and the side.
    expect(side.x + side.width).toBeCloseTo(top.x + top.width, 0);
    expect(side.y).toBeCloseTo(top.y, 0);
  }
});

test("the front edge of the board is horizontal", async ({ page }) => {
  for (const { label } of SHELVES) {
    const front = shelf(page, label).locator(".shelf__plank-front");
    // The box around a sloping edge is taller than the edge itself.
    const { drawn, flat } = await front.evaluate((el: HTMLElement) => {
      const { width, height } = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return {
        drawn: height / width,
        flat: parseFloat(style.height) / parseFloat(style.width),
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
    const links = shelf(page, label).getByRole("link");
    await links.first().scrollIntoViewIfNeeded();
    const { x, y, height } = (await links.first().boundingBox())!;
    const last = (await links.last().boundingBox())!;
    const end = last.x + last.width;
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

    expect(await sweep(x + 1, end - 1)).toEqual(titles);
    expect(await sweep(end - 1, x + 1)).toEqual([...titles].reverse());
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

/** Middle of the top and bottom edges of a spine, as drawn on screen. */
const spineEnds = (link: Locator) =>
  link.locator(".book__spine").evaluate((spine: HTMLElement) => {
    // Zero-size markers, because a leaning spine's own box is wider than it.
    const at = (top: string) => {
      const marker = document.createElement("span");
      marker.style.cssText = `position: absolute; left: 50%; top: ${top}`;
      spine.append(marker);
      const { x, y } = marker.getBoundingClientRect();
      marker.remove();
      return { x, y };
    };
    return { top: at("0%"), bottom: at("100%") };
  });

test("every book leans to the left at the same angle", async ({ page }) => {
  for (const { title } of data.library) {
    const { top, bottom } = await spineEnds(
      page.getByRole("link", { name: title }),
    );
    const lean = Math.atan2(bottom.x - top.x, bottom.y - top.y);
    expect((lean * 180) / Math.PI, title).toBeCloseTo(15, 0);
  }
});

test("the area of a book follows its leaning spine", async ({ page }) => {
  for (const { title } of data.library) {
    const link = page.getByRole("link", { name: title });
    await link.scrollIntoViewIfNeeded();
    const { top, bottom } = await spineEnds(link);
    for (const along of [0.05, 0.5, 0.95]) {
      const hit = await page.evaluate(
        ([x, y]) =>
          document
            .elementFromPoint(x, y)
            ?.closest("a")
            ?.getAttribute("aria-label"),
        [
          top.x + (bottom.x - top.x) * along,
          top.y + (bottom.y - top.y) * along,
        ],
      );
      expect(hit, `${title} at ${along}`).toBe(title);
    }
  }
});

test("a tap opens the book under the finger", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Tapping needs a touch screen");
  const openBook = page.getByRole("link").filter({
    has: page.locator(".book--open"),
  });
  const elsewhere = page.getByRole("heading", { level: 1 });

  for (const { title } of data.library) {
    const link = page.getByRole("link", { name: title });
    await link.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const { top, bottom } = await spineEnds(link);
    await page.touchscreen.tap((top.x + bottom.x) / 2, (top.y + bottom.y) / 2);
    await expect(openBook).toHaveAttribute("aria-label", title);

    await elsewhere.tap();
    await expect(openBook).toHaveCount(0);
  }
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
  for (const { size, thickness, cover } of books) {
    expect(cover.height / size.heightMm).toBeCloseTo(pxPerMm, 2);
    expect(cover.width / size.widthMm).toBeCloseTo(pxPerMm, 2);
    expect(thickness / size.thicknessMm).toBeCloseTo(pxPerMm, 2);
  }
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
