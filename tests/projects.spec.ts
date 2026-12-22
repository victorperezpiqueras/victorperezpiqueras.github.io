import type { Page } from "@playwright/test";
import {
  data,
  expect,
  expectImagesToLoad,
  openSection,
  test,
} from "./fixtures";

const card = (page: Page, title: string) =>
  page
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name: title, exact: true }) });

test.beforeEach(async ({ page }) => {
  await openSection(page, "projects");
});

test("projects are listed featured first, then newest first, with their image", async ({
  page,
}) => {
  const newestFirst = [...data.projects].reverse();
  const ordered = [
    ...newestFirst.filter((project) => project.featured),
    ...newestFirst.filter((project) => !project.featured),
  ];

  await expect(page.getByRole("heading", { level: 3 })).toHaveText(
    ordered.map((project) => project.title),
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

test("every technology has a badge with an icon", async ({ page }) => {
  const badges = page.getByRole("listitem").getByRole("listitem");
  const tags = data.projects.flatMap((project) => project.tags);

  await expect(badges).toHaveCount(tags.length);
  await expect(badges.filter({ has: page.locator("img") })).toHaveCount(
    tags.length,
  );
  await expect(page.getByText("Node.js", { exact: true })).not.toHaveCount(0);
});

test("the demo plays on request and stops", async ({ page, isMobile }) => {
  const project = card(page, "PictoTrainer");
  const demo = project.getByRole("img", { name: "PictoTrainer demo" });
  await expect(demo).toHaveCount(0);

  if (isMobile) {
    await project.getByRole("button", { name: "Preview" }).tap();
    await expect(demo).toHaveAttribute("src", /\.gif$/);
    await project.getByRole("button", { name: "Stop" }).tap();
  } else {
    await project.hover();
    await expect(demo).toHaveAttribute("src", /\.gif$/);
    await page.mouse.move(0, 0);
  }

  await expect(demo).toHaveCount(0);
});

test("a project without a demo keeps its still image", async ({
  page,
  isMobile,
}) => {
  const title = "Journal Paper AutoChecker";
  const project = card(page, title);

  if (isMobile) await project.getByRole("button", { name: "Preview" }).tap();
  else await project.hover();

  await expect(
    project.getByRole("img", { name: `${title} demo` }),
  ).toHaveAttribute("src", /\.png$/);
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
