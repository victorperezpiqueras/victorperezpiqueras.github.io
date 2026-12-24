import {
  test as base,
  expect,
  type Locator,
  type Page,
} from "@playwright/test";
import rawData from "../src/assets/data.json" with { type: "json" };

export { expect };
export const data = rawData;

/** In the order of the tabs. */
export const SECTION_IDS = [
  "about",
  "projects",
  "achievements",
  "research",
  "bookshelf",
];

type Fixtures = {
  /** URLs outside the site that were requested, and answered locally. */
  externalRequests: string[];
  /** Taps on the mobile project and clicks on the desktop one. */
  activate: (target: Locator) => Promise<void>;
  /** Activates a link and checks that its address opens in a new tab. */
  expectNewTab: (link: Locator, url: string) => Promise<void>;
};

export const test = base.extend<Fixtures>({
  // Automatic, so no test can reach Google Analytics or any other site.
  externalRequests: [
    async ({ context, baseURL }, provide) => {
      const urls: string[] = [];
      await context.route(
        (url) => url.origin !== baseURL,
        (route) => {
          urls.push(route.request().url());
          if (route.request().resourceType() === "image") {
            return route.fulfill({
              contentType: "image/svg+xml",
              body: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"/>',
            });
          }
          return route.fulfill({ contentType: "text/html", body: "" });
        },
      );
      await provide(urls);
    },
    { auto: true },
  ],

  activate: async ({ isMobile }, provide) => {
    await provide((target) => (isMobile ? target.tap() : target.click()));
  },

  expectNewTab: async ({ page, activate }, provide) => {
    await provide(async (link, url) => {
      const popup = page.waitForEvent("popup");
      await activate(link);
      await expect(await popup).toHaveURL(new URL(url).href);
    });
  },
});

export async function openSection(page: Page, id: string) {
  await page.goto(`/#${id}`);
  await expect(page.locator(`#tab-${id}`)).toHaveAttribute(
    "aria-selected",
    "true",
  );
}

/** Scrolls through lazy images and checks that each one loads. */
export async function expectImagesToLoad(images: Locator) {
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    await expect(image).not.toHaveJSProperty("naturalWidth", 0);
  }
}

/** The badges that show the technologies left out of a list, like "+4". */
export const extraTechnologies = (page: Page) =>
  page.getByRole("button", { name: /^\+\d+ more technolog(y|ies)$/ });

/** Opens each "+N" badge and checks how many technologies it shows. */
export async function expectExtraTechnologies(
  page: Page,
  counts: number[],
  isMobile: boolean,
) {
  const tooltip = page.getByRole("tooltip");
  expect(counts).not.toEqual([]);
  await expect(extraTechnologies(page)).toHaveText(
    counts.map((count) => `+${count}`),
  );

  for (const [index, count] of counts.entries()) {
    const trigger = extraTechnologies(page).nth(index);
    if (isMobile) await trigger.tap();
    else await trigger.hover();

    await expect(tooltip.getByRole("listitem")).toHaveCount(count);
    await expect(tooltip.locator("img")).toHaveCount(count);
    await expect(tooltip).toBeInViewport({ ratio: 1 });
  }
}
