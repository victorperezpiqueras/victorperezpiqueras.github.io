import type { Page } from "@playwright/test";
import { data, expect, openSection, test } from "./fixtures";

/** Events queued for Google Analytics, as "action | label" in lower case. */
const reportedEvents = (page: Page) =>
  page.evaluate(() => {
    const { dataLayer = [] } = window as { dataLayer?: ArrayLike<unknown>[] };
    return dataLayer
      .map((entry) => Array.from(entry))
      .filter(([command]) => command === "event")
      .map(([, action, params]) => {
        const { event_label } = params as { event_label: string };
        return `${action} | ${event_label}`.toLowerCase();
      });
  });

test("the Google Analytics script is answered locally", async ({
  page,
  externalRequests,
}) => {
  await page.goto("/");

  await expect
    .poll(() => externalRequests)
    .toContainEqual(expect.stringContaining("googletagmanager.com"));
});

test("selecting a section is reported", async ({ page, activate }) => {
  await page.goto("/");

  await activate(page.locator("#tab-projects"));

  expect(await reportedEvents(page)).toEqual(["open from menu | projects"]);
});

test("opening a link is reported", async ({ page, isMobile, expectNewTab }) => {
  await openSection(page, "projects");
  const { title, link } = data.projects.find((project) => project.link)!;
  const { label, url } = data.header.badgeStacks[0].badges[1];

  await expectNewTab(page.getByRole("link", { name: title }), link!);
  await page.locator("#tab-about").click();
  const badge = page.getByRole("link", { name: label });
  // The first tap only expands the stack, which is not reported.
  if (isMobile) await badge.tap();
  await expectNewTab(badge, url);

  expect(await reportedEvents(page)).toEqual([
    `open ${link} | projects`.toLowerCase(),
    "open from menu | about",
    `open ${url} | header`.toLowerCase(),
  ]);
});

test("previewing a project on touch is not reported", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "The Preview button only exists on touch screens");
  await openSection(page, "projects");

  await page.getByRole("button", { name: "Preview" }).first().tap();
  await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();

  expect(await reportedEvents(page)).toEqual([]);
});

test("only the tap that opens a book is reported", async ({
  page,
  isMobile,
  expectNewTab,
}) => {
  test.skip(!isMobile, "With a mouse, one click opens the book");
  await openSection(page, "bookshelf");
  const { title, link } = data.library[0];
  const book = page.getByRole("link", { name: title });

  await book.tap();
  expect(await reportedEvents(page)).toEqual([]);

  await expectNewTab(book.locator(".book__cover"), link);
  expect(await reportedEvents(page)).toEqual([
    `open ${link} | bookshelf`.toLowerCase(),
  ]);
});

test("downloading and opening the CV are reported", async ({
  page,
  activate,
}) => {
  await page.goto("/");

  await activate(page.getByRole("link", { name: "Download CV" }));
  await activate(page.getByRole("link", { name: "View CV" }));

  expect(await reportedEvents(page)).toEqual([
    "download cv | header",
    "open cv in new tab | header",
  ]);
});
