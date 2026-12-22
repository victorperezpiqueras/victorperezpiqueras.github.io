import type { Locator } from "@playwright/test";
import { data, expect, test } from "./fixtures";

const { aboutMe } = data;

test("the introduction collapses and expands", async ({ page, activate }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "About me" });
  const paragraph = page.getByText(aboutMe.aboutTexts[0]);
  await expect(paragraph).toBeVisible();

  await activate(toggle);
  await expect(paragraph).toBeHidden();

  await activate(toggle);
  await expect(paragraph).toBeVisible();
});

test("the email is a mail link that can be copied", async ({
  page,
  context,
  activate,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const { email } = aboutMe.contactInfo;
  await expect(page.getByRole("link", { name: email })).toHaveAttribute(
    "href",
    `mailto:${email}`,
  );

  await activate(page.getByRole("button", { name: "Copy email address" }));

  const confirmation = page.getByText("Email copied to clipboard");
  await expect(confirmation).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
  await expect(confirmation).toBeHidden();
});

test("education and experience are listed newest first", async ({ page }) => {
  await page.goto("/");

  const courses = aboutMe.education.map((item) => item.course).reverse();
  const positions = aboutMe.experience
    .flatMap((group) => group.experiences.map((role) => role.position))
    .reverse();
  await expect(page.getByRole("heading", { level: 4 })).toHaveText([
    ...courses,
    ...positions,
  ]);
});

test("a company with several roles is named once", async ({ page }) => {
  await page.goto("/");

  const { company } = aboutMe.experience.find(
    (group) => group.experiences.length > 1,
  )!;
  const stints = aboutMe.experience.filter(
    (group) => group.company === company,
  );
  await expect(page.getByText(company, { exact: true })).toHaveCount(
    stints.length,
  );
});

test("languages show their rating", async ({ page }) => {
  await page.goto("/");

  for (const { level } of aboutMe.languages) {
    await expect(
      page.getByRole("img", { name: `${level} out of 5`, exact: true }),
    ).toBeVisible();
  }
});

test.describe("career progress bar", () => {
  test.beforeEach(async ({ page }) => {
    // Just over seven years of accumulated experience.
    await page.clock.setFixedTime(new Date("2027-08-10"));
    await page.goto("/");
  });

  const inspect = (target: Locator, isMobile: boolean) =>
    isMobile ? target.tap() : target.hover();

  test("a role shows its position and duration", async ({ page, isMobile }) => {
    await inspect(page.getByRole("button", { name: /^Researcher/ }), isMobile);

    await expect(page.getByRole("tooltip")).toHaveText(
      /^Researcher .* 9 months$/,
    );
  });

  test("a year flag shows its number of years", async ({ page, isMobile }) => {
    await inspect(page.getByRole("button", { name: "3 years" }), isMobile);

    await expect(page.getByRole("tooltip")).toHaveText("3 years");
  });

  test("has a flag for each year and one for the next", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /^\d+ years?$/ }),
    ).toHaveCount(8);
  });

  test("consecutive entries of the same role are merged", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /Internship.* 6 months$/ }),
    ).toHaveCount(1);
  });

  test("a role without an end date counts up to today", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /Present · 1 year and 7 months$/ }),
    ).toHaveCount(1);
  });
});
