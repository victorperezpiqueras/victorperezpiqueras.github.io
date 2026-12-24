import type { Locator, Page } from "@playwright/test";
import { data, expect, openSection, SECTION_IDS, test } from "./fixtures";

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

for (const id of ["unknown", "resume"]) {
  test(`the address #${id} opens About me`, async ({ page }) => {
    await page.goto(`/#${id}`);

    await expect(page.locator("#panel-about")).toBeVisible();
  });
}

test("the header is compact outside About me", async ({ page, viewport }) => {
  const profiles = page.getByRole("navigation", { name: "Profiles" });
  const badges = page.getByRole("list", {
    name: data.header.badgeStacks[0].label,
  });
  await openSection(page, "about");
  await expect(profiles).toBeVisible();
  await expect(badges).toBeVisible();

  for (const id of SECTION_IDS.filter((section) => section !== "about")) {
    await openSection(page, id);

    await expect(profiles).toHaveCount(0);
    await expect(badges).toHaveCount(0);
    const content = (await page.locator(`#panel-${id}`).boundingBox())!;
    expect(content.y).toBeLessThan(viewport!.height / 3);
  }
});

test("the contact button writes to the email in every section", async ({
  page,
}) => {
  for (const id of SECTION_IDS) {
    await openSection(page, id);

    await expect(
      page.getByRole("link", { name: "Contact", exact: true }),
    ).toHaveAttribute("href", `mailto:${data.aboutMe.contactInfo.email}`);
  }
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

test.describe("switching section after scrolling down", () => {
  const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

  test.beforeEach(async ({ page }) => {
    await openSection(page, "about");
    await page.evaluate(() =>
      window.scrollTo({ top: 1000, behavior: "instant" }),
    );
    expect(await scrollY(page)).toBeGreaterThan(500);
  });

  // The position is read once, without waiting: an animated scroll would still
  // be on its way to the top.
  test("jumps to the top from a tab", async ({ page, activate }) => {
    await activate(page.locator("#tab-projects"));

    expect(await scrollY(page)).toBe(0);
    await expect(page.locator("#panel-projects")).toBeVisible();
    await expect(page.locator("#tab-projects")).toBeFocused();
  });

  test("jumps to the top with the keyboard", async ({ page }) => {
    await page.locator("#tab-about").focus();
    await page.keyboard.press("ArrowRight");

    expect(await scrollY(page)).toBe(0);
    await expect(page.locator("#panel-projects")).toBeVisible();
    await expect(page.locator("#tab-projects")).toBeFocused();
  });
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

/** Where each badge of a stack is drawn. */
async function badgeBoxes(stack: Locator) {
  const badges = await stack.getByRole("listitem").all();
  return Promise.all(badges.map(async (badge) => (await badge.boundingBox())!));
}

async function expectExpanded(stack: Locator, restingWidth: number) {
  await expect(async () => {
    const boxes = await badgeBoxes(stack);
    for (const [index, box] of boxes.entries()) {
      expect(box.width).toBeGreaterThan(restingWidth * 1.15);
      if (index > 0) {
        const previous = boxes[index - 1];
        const distance =
          box.x + box.width / 2 - (previous.x + previous.width / 2);
        expect(distance).toBeGreaterThan(restingWidth);
      }
    }
  }).toPass({ timeout: 5000 });
}

async function expectAtRest(stack: Locator, restingWidth: number) {
  await expect(async () => {
    const boxes = await badgeBoxes(stack);
    for (const [index, box] of boxes.entries()) {
      expect(box.width).toBeCloseTo(restingWidth, 0);
      if (index > 0) {
        const previous = boxes[index - 1];
        expect(box.x).toBeLessThan(previous.x + previous.width);
      }
    }
  }).toPass({ timeout: 5000 });
}

test("certification badges overlap, each higher than the last", async ({
  page,
}) => {
  await page.goto("/");

  for (const { label } of data.header.badgeStacks) {
    const stack = page.getByRole("list", { name: label });
    const boxes = await badgeBoxes(stack);
    await expectAtRest(stack, boxes[0].width);
    for (const [index, box] of boxes.entries()) {
      expect(box.y + box.height).toBeCloseTo(
        boxes[0].y + boxes[0].height - index * 3,
        1,
      );
    }
  }
});

test("hovering a badge stack expands it, and a click opens the badge", async ({
  page,
}) => {
  // Also runs on the mobile project, which then acts as a laptop with a touch
  // screen: it has a mouse, but `(hover: hover)` is false.
  await page.goto("/");

  for (const { label, badges } of data.header.badgeStacks) {
    const stack = page.getByRole("list", { name: label });
    const [{ width }] = await badgeBoxes(stack);

    const badge = page.getByRole("link", {
      name: badges[0].label,
      exact: true,
    });

    await badge.hover();
    await expectExpanded(stack, width);
    await expect
      .poll(async () => (await badgeBoxes(stack))[0].width)
      .toBeGreaterThan(width * 1.35);

    const popup = page.waitForEvent("popup");
    await badge.click();
    await expect(await popup).toHaveURL(badges[0].url);

    await page.mouse.move(0, 0);
    await expectAtRest(stack, width);
  }
});

test("the first tap expands a badge stack and the second opens the badge", async ({
  page,
  isMobile,
  expectNewTab,
}) => {
  test.skip(!isMobile, "With a mouse, hovering expands the stack");
  await page.goto("/");
  const popups: Page[] = [];
  page.on("popup", (popup) => popups.push(popup));

  for (const [index, { label, badges }] of data.header.badgeStacks.entries()) {
    const stack = page.getByRole("list", { name: label });
    const [{ width }] = await badgeBoxes(stack);
    const badge = page.getByRole("link", {
      name: badges[badges.length - 1].label,
      exact: true,
    });

    await badge.tap();
    await expectExpanded(stack, width);
    expect(popups).toHaveLength(index);

    await expectNewTab(badge, badges[badges.length - 1].url);

    await page.getByRole("heading", { level: 1 }).tap();
    await expectAtRest(stack, width);
  }
});

test("tapping another badge stack closes the open one", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Touch only");
  await page.goto("/");
  const [first, second] = data.header.badgeStacks.map(({ label }) =>
    page.getByRole("list", { name: label }),
  );
  const [{ width }] = await badgeBoxes(first);

  await first.getByRole("link").first().tap();
  await expectExpanded(first, width);
  await second.getByRole("link").last().tap();

  await expectExpanded(second, width);
  await expectAtRest(first, width);
});

test("the keyboard expands a badge stack and opens a badge", async ({
  page,
}) => {
  await page.goto("/");
  const { label, badges } = data.header.badgeStacks[0];
  const stack = page.getByRole("list", { name: label });
  const [{ width }] = await badgeBoxes(stack);

  await page.getByRole("link", { name: "ORCID record" }).focus();
  await page.keyboard.press("Tab");
  await expectExpanded(stack, width);

  const popup = page.waitForEvent("popup");
  await page.keyboard.press("Enter");
  await expect(await popup).toHaveURL(badges[0].url);
});

test("expanding a badge stack does not move the page", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  // Relative to the page, because Playwright can scroll it before a tap.
  const panelTop = () =>
    page
      .locator("#panel-about")
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const top = await panelTop();

  for (const { label } of data.header.badgeStacks) {
    const stack = page.getByRole("list", { name: label });
    const [{ width }] = await badgeBoxes(stack);
    if (isMobile) await stack.getByRole("link").first().tap();
    else await stack.hover();
    await expectExpanded(stack, width);
    expect(await panelTop()).toBeCloseTo(top, 0);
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

for (const { width, textSize } of [
  { width: 320, textSize: "100%" },
  { width: 375, textSize: "100%" },
  { width: 320, textSize: "200%" },
  { width: 375, textSize: "200%" },
]) {
  test.describe(`bottom bar at ${width}px with ${textSize} text`, () => {
    test.skip(({ isMobile }) => !isMobile, "phones only");
    test.use({ viewport: { width, height: 812 } });

    test.beforeEach(async ({ page }) => {
      await openSection(page, "about");
      await page.addStyleTag({ content: `html { font-size: ${textSize} }` });
    });

    test("shows every tab in every section", async ({ page }) => {
      for (const id of SECTION_IDS) {
        await page.locator(`#tab-${id}`).tap();
        await expect(page.locator(`#panel-${id}`)).toBeVisible();

        const bar = (await page.getByRole("tablist").boundingBox())!;
        expect(bar.y).toBeGreaterThan(812 / 2);
        expect(bar.y + bar.height).toBeLessThanOrEqual(812);

        for (const tab of await page.getByRole("tab").all()) {
          const box = (await tab.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
          // A label wider than its tab would run into the next one.
          const overflow = await tab.evaluate(
            (node) => node.scrollWidth - node.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);
        }
      }
    });

    test("covers neither the content nor the buttons", async ({
      page,
      context,
    }) => {
      await context.grantPermissions(["clipboard-write"]);
      const top = async () =>
        (await page.getByRole("tablist").boundingBox())!.y;
      const bottomOf = async (target: Locator) => {
        const box = (await target.boundingBox())!;
        return box.y + box.height;
      };

      await page.evaluate(() =>
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "instant",
        }),
      );
      const scrollToTop = page.getByRole("button", {
        name: "Scroll back to top",
      });
      await expect(scrollToTop).toBeVisible();
      expect(await bottomOf(page.locator("#panel-about"))).toBeLessThanOrEqual(
        await top(),
      );
      expect(await bottomOf(scrollToTop)).toBeLessThanOrEqual(await top());

      await page.getByRole("button", { name: "Copy email address" }).tap();
      const toast = page.getByText("Email copied to clipboard");
      await expect(toast).toBeVisible();
      expect(await bottomOf(toast)).toBeLessThanOrEqual(await top());
    });
  });
}

test.describe("header at 320px", () => {
  test.use({ viewport: { width: 320, height: 812 } });

  test("keeps the CV and contact buttons in one row", async ({ page }) => {
    for (const id of ["about", "projects"]) {
      await openSection(page, id);

      const cv = page.getByRole("link", { name: "View CV" });
      const contact = page.getByRole("link", { name: "Contact", exact: true });
      expect((await contact.boundingBox())!.y).toBe(
        (await cv.boundingBox())!.y,
      );
    }
  });
});

test("the tabs stay at the top on wide screens", async ({ page, isMobile }) => {
  test.skip(isMobile, "wide screens only");
  await openSection(page, "about");

  await page.evaluate(() => window.scrollTo(0, 1000));

  await expect
    .poll(async () => (await page.getByRole("tablist").boundingBox())!.y)
    .toBeLessThan(20);
});
