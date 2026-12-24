import type { Locator, Page } from "@playwright/test";
import {
  data,
  expect,
  expectExtraTechnologies,
  expectImagesToLoad,
  extraTechnologies,
  openSection,
  test,
} from "./fixtures";

const card = (page: Page, title: string) =>
  page
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name: title, exact: true }) });

/** Size at which a screenshot is drawn, whole, inside its image box. */
const drawnSize = (image: Locator) =>
  image.evaluate((node) => {
    const { clientWidth, clientHeight, naturalWidth, naturalHeight } =
      node as HTMLImageElement;
    const scale = Math.min(
      clientWidth / naturalWidth,
      clientHeight / naturalHeight,
    );
    return { width: naturalWidth * scale, height: naturalHeight * scale };
  });

const recordVideoRequests = (page: Page) => {
  const urls: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".mp4")) urls.push(request.url());
  });
  return urls;
};

test.beforeEach(async ({ page }) => {
  await openSection(page, "projects");
});

test("projects are listed newest first, featured or not, with their image", async ({
  page,
}) => {
  const newestFirst = [...data.projects].reverse();

  await expect(page.getByRole("heading", { level: 3 })).toHaveText(
    newestFirst.map((project) => project.title),
  );
  await expectImagesToLoad(page.getByRole("img", { name: / screenshot$/ }));
});

test("only featured projects are labelled as featured", async ({ page }) => {
  const featured = data.projects.filter((project) => project.featured);
  expect(featured).not.toEqual([]);

  for (const { title } of featured) {
    await expect(
      card(page, title).getByText("Featured", { exact: true }),
    ).toBeVisible();
  }
  await expect(page.getByText("Featured", { exact: true })).toHaveCount(
    featured.length,
  );
});

const techBadges = (page: Page) =>
  page
    .getByRole("listitem")
    .getByRole("listitem")
    .filter({ hasNot: extraTechnologies(page) });

test("every core technology has a badge with an icon", async ({ page }) => {
  const badges = techBadges(page);
  const tags = data.projects.flatMap((project) => project.tags);

  await expect(badges).toHaveCount(tags.length);
  await expect(badges.filter({ has: page.locator("img") })).toHaveCount(
    tags.length,
  );
  await expect(page.getByText("Node.js", { exact: true })).not.toHaveCount(0);
  await expectImagesToLoad(badges.locator("img"));
});

test("technologies are ordered by stack layer, whatever the order in the data", async ({
  page,
}) => {
  await expect(card(page, "ProjectION").getByRole("listitem")).toHaveText([
    "Angular",
    "Python",
    "Node.js",
    "Flask",
    "AWS",
    "MySQL",
    "+9",
  ]);
});

test("a project shows its other technologies on request", async ({
  page,
  isMobile,
  activate,
}) => {
  await expectExtraTechnologies(
    page,
    [...data.projects]
      .reverse()
      .map((project) => project.extraTags?.length ?? 0)
      .filter(Boolean),
    isMobile,
  );
  await page.mouse.move(0, 0);
  await page.keyboard.press("Escape");
  const trigger = card(page, "ProjectION").getByRole("button", {
    name: "+9 more technologies",
  });
  await trigger.focus();
  await expect(page.getByRole("tooltip").getByRole("listitem")).toHaveText([
    "TypeScript",
    "Sass",
    "Angular Material",
    "Express",
    "Pandas",
    "NumPy",
    "scikit-learn",
    "Serverless",
    "Heroku",
  ]);

  // Activating the badge doesn't open the project.
  await activate(
    card(page, "Clash Tactics").getByRole("button", { name: /^\+/ }),
  );
  expect(page.context().pages()).toHaveLength(1);
});

test("technologies have the same order in every project and role", async ({
  page,
}) => {
  const badgeLists = page
    .getByRole("tabpanel")
    .getByRole("list")
    .filter({ has: page.locator("li img[width='16']") })
    .filter({ hasNot: page.getByRole("list") });
  const readLists = () =>
    badgeLists.evaluateAll((lists) =>
      lists.map((list) =>
        [...list.children]
          .filter((badge) => !badge.querySelector("button"))
          .map((badge) => badge.textContent!.trim()),
      ),
    );

  await expect(badgeLists).toHaveCount(data.projects.length);
  const lists = await readLists();
  await openSection(page, "about");
  const roles = data.aboutMe.experience.flatMap((entry) =>
    entry.experiences.map((role) => role.position),
  );
  await expect(badgeLists).toHaveCount(roles.length);
  lists.push(...(await readLists()));

  const pairs = new Set(
    lists.flatMap((list) =>
      list.flatMap((first, index) =>
        list.slice(index + 1).map((second) => `${first} > ${second}`),
      ),
    ),
  );
  const contradictions = [...pairs].filter((pair) =>
    pairs.has(pair.split(" > ").reverse().join(" > ")),
  );
  expect(contradictions).toEqual([]);
});

test("a technology whose icon can't be loaded shows only its name", async ({
  page,
  baseURL,
}) => {
  await page.route(
    (url) => url.origin !== baseURL && url.pathname.includes("nodejs"),
    (route) => route.abort(),
  );
  await page.reload();

  const failed = techBadges(page).filter({ hasText: /^Node\.js$/ });
  await expect(failed).not.toHaveCount(0);
  for (const badge of await failed.all()) {
    await badge.scrollIntoViewIfNeeded();
    await expect(badge.locator("img")).toHaveCount(0);
    await expect(badge).toBeVisible();
  }
  await expect(techBadges(page).locator("img")).not.toHaveCount(0);
});

test("the demo plays on request and stops", async ({ page, isMobile }) => {
  const project = card(page, "PictoTrainer");
  const demo = project.getByLabel("PictoTrainer demo");
  await expect(demo).toHaveCount(0);

  if (isMobile) await project.getByRole("button", { name: "Preview" }).tap();
  else await project.hover();

  await expect(demo).toHaveJSProperty("paused", false);
  await expect(demo).not.toHaveJSProperty("currentTime", 0);
  await expect(demo).toHaveJSProperty("muted", true);
  await expect(demo).toHaveJSProperty("loop", true);
  await expect(demo).toHaveJSProperty("playsInline", true);

  if (isMobile) await project.getByRole("button", { name: "Stop" }).tap();
  else await page.mouse.move(0, 0);

  await expect(demo).toHaveCount(0);
});

test("every demo in the data has a video that plays", async ({
  page,
  isMobile,
}) => {
  const withDemo = data.projects.filter(({ hasDemo }) => hasDemo);
  expect(withDemo).not.toEqual([]);

  for (const { title } of withDemo) {
    const project = card(page, title);

    if (isMobile) await project.getByRole("button", { name: "Preview" }).tap();
    else await project.hover();

    await expect(project.getByLabel(`${title} demo`)).not.toHaveJSProperty(
      "currentTime",
      0,
    );
  }
});

test("a demo is only downloaded on request", async ({ page, isMobile }) => {
  const videos = recordVideoRequests(page);
  await page.reload();
  await expectImagesToLoad(page.getByRole("img", { name: / screenshot$/ }));
  expect(videos).toEqual([]);

  const project = card(page, "PictoTrainer");
  if (isMobile) await project.getByRole("button", { name: "Preview" }).tap();
  else await project.hover();

  await expect.poll(() => videos).not.toEqual([]);
  expect(videos.every((url) => url.includes("pictotrainer"))).toBe(true);
});

test("a project without a demo has no preview and requests nothing", async ({
  page,
  isMobile,
}) => {
  const title = "Journal Paper AutoChecker";
  const project = card(page, title);
  await expectImagesToLoad(project.getByRole("img", { name: / screenshot$/ }));
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));

  if (!isMobile) await project.hover();

  await expect(project.getByRole("button", { name: "Preview" })).toHaveCount(0);
  await expect(project.getByLabel(`${title} demo`)).toHaveCount(0);
  expect(requests).toEqual([]);
});

test("the still image stays when a demo fails to load", async ({
  page,
  isMobile,
}) => {
  await page.route(/\.mp4$/, (route) => route.abort());
  const project = card(page, "PictoTrainer");
  const failure = page.waitForEvent("requestfailed", { timeout: 5000 });

  if (isMobile) await project.getByRole("button", { name: "Preview" }).tap();
  else await project.hover();
  await failure;

  await expect(project.getByLabel("PictoTrainer demo")).toHaveCount(0);
  await expect(
    project.getByRole("img", { name: "PictoTrainer screenshot" }),
  ).toBeVisible();
});

test("a project opens on the first activation", async ({
  page,
  expectNewTab,
}) => {
  const { title, link } = data.projects.find((project) => project.link)!;

  await expectNewTab(page.getByRole("link", { name: title }), link!);
});

test("a project without a link is not a link", async ({ page }) => {
  const { title } = data.projects.find((project) => !project.link)!;

  await expect(card(page, title)).toBeVisible();
  await expect(card(page, title).getByRole("link")).toHaveCount(0);
});

for (const { width, minWidth, minHeight } of [
  { width: 375, minWidth: 230, minHeight: 145 },
  { width: 768, minWidth: 624, minHeight: 280 },
  { width: 1280, minWidth: 384, minHeight: 172 },
]) {
  test.describe(`previews at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("are large and show the whole screenshot", async ({ page }) => {
      const images = page.getByRole("img", { name: / screenshot$/ });
      await expectImagesToLoad(images);

      for (const image of await images.all()) {
        await expect(image).toHaveCSS("object-fit", "contain");
        const drawn = await drawnSize(image);
        expect(drawn.width).toBeGreaterThanOrEqual(minWidth);
        expect(drawn.height).toBeGreaterThanOrEqual(minHeight);
      }
    });
  });
}

for (const { width, zoom } of [
  { width: 768, zoom: 1 },
  { width: 1280, zoom: 1.15 },
  { width: 1440, zoom: 1.35 },
]) {
  test.describe(`hovering a card at ${width}px`, () => {
    test.skip(({ isMobile }) => isMobile, "Phones have no hover");
    test.use({ viewport: { width, height: 800 } });

    test(`scales its preview by ${zoom} within the page`, async ({ page }) => {
      const project = card(page, "PictoTrainer");
      const image = project.getByAltText(/ screenshot$/);
      await expectImagesToLoad(image);
      const atRest = (await image.boundingBox())!;

      await project.getByRole("heading").hover();

      await expect(project.getByLabel("PictoTrainer demo")).toBeVisible();
      // Below 1280px the whole card grows slightly instead.
      const growth = zoom === 1 ? 1.02 : zoom;
      await expect
        .poll(async () => (await image.boundingBox())!.width / atRest.width)
        .toBeCloseTo(growth, 2);
      expect((await image.boundingBox())!.x).toBeGreaterThanOrEqual(0);
      const contentWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      expect(contentWidth).toBeLessThanOrEqual(width);
    });
  });
}

for (const width of [1280, 1440]) {
  test.describe(`the details of a hovered card at ${width}px`, () => {
    test.skip(({ isMobile }) => isMobile, "Phones have no hover");
    test.use({ viewport: { width, height: 800 } });

    test("stays in place and uncovered", async ({ page }) => {
      const project = card(page, "PictoTrainer");
      const next = card(page, "El Bombas");
      const image = project.getByAltText(/ screenshot$/);
      const description = project.getByRole("paragraph");
      await expectImagesToLoad(page.getByRole("img", { name: / screenshot$/ }));
      await project.scrollIntoViewIfNeeded();
      const imageAtRest = (await image.boundingBox())!;
      const textAtRest = await description.boundingBox();
      const nextAtRest = await next.boundingBox();
      const cardAtRest = (await project.boundingBox())!;

      // The card's link lies over the text.
      await description.hover({ force: true });
      await expect
        .poll(async () => (await image.boundingBox())!.width)
        .toBeGreaterThan(imageAtRest.width * 1.14);

      const enlarged = (await image.boundingBox())!;
      expect(enlarged.x + enlarged.width).toBeLessThanOrEqual(textAtRest!.x);
      expect(await description.boundingBox()).toEqual(textAtRest);
      expect(await next.boundingBox()).toEqual(nextAtRest);

      // Only the preview grows: right below the details is not the card.
      await page.mouse.move(
        textAtRest!.x + 20,
        cardAtRest.y + cardAtRest.height + 5,
      );
      await expect(project.getByLabel("PictoTrainer demo")).toHaveCount(0);
    });
  });
}

for (const width of [1280, 1440]) {
  test.describe(`the first card at ${width}px`, () => {
    test.skip(({ isMobile }) => isMobile, "Phones have no hover");
    test.use({ viewport: { width, height: 800 } });

    test("grows its preview clear of the section tabs", async ({ page }) => {
      const image = page.getByAltText(/ screenshot$/).first();
      await expectImagesToLoad(image);
      const atRest = (await image.boundingBox())!;

      await page.getByRole("heading", { level: 3 }).first().hover();
      await expect
        .poll(async () => (await image.boundingBox())!.width / atRest.width)
        .toBeCloseTo(width === 1440 ? 1.35 : 1.15, 2);

      const panel = (await image.locator("..").boundingBox())!;
      const tabs = (await page.getByRole("tablist").boundingBox())!;
      expect(panel.y).toBeGreaterThan(tabs.y + tabs.height);
    });
  });
}

test("the still and the demo are never shown together", async ({
  page,
  isMobile,
}) => {
  const project = card(page, "Unfollower Finder");
  const still = project.getByAltText(/ screenshot$/);
  const demo = project.getByLabel("Unfollower Finder demo");
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\.mp4$/, async (route) => {
    await held;
    await route.continue();
  });

  if (isMobile) await project.getByRole("button", { name: "Preview" }).tap();
  else await project.hover();

  await expect(demo).toBeAttached();
  await expect(demo).toBeHidden();
  await expect(still).toBeVisible();
  release();
  await expect(demo).toBeVisible();
  await expect(still).toBeHidden();
});

test("a project opens from its enlarged preview", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Phones have no hover");
  const { title, link } = data.projects.find(
    (project) => project.hasDemo && project.link,
  )!;
  const project = card(page, title);
  const image = project.getByAltText(/ screenshot$/);
  await expectImagesToLoad(image);
  const atRest = (await image.boundingBox())!;
  await image.hover({ force: true });
  await expect
    .poll(async () => (await image.boundingBox())!.width / atRest.width)
    .toBeCloseTo(1.15, 2);

  const popup = page.waitForEvent("popup");
  // On the part of the preview that is outside the card at rest.
  const box = (await image.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + box.height / 2, { steps: 5 });
  await page.mouse.down();
  await page.mouse.up();

  await expect(await popup).toHaveURL(new URL(link!).href);
});
