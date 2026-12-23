import type { Locator, Page } from "@playwright/test";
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

  /** The gap between the tooltip and the button it describes, above or below. */
  const tooltipGap = async (page: Page, trigger: Locator) => {
    const button = (await trigger.boundingBox())!;
    const bubble = (await page.getByRole("tooltip").boundingBox())!;
    return bubble.y > button.y
      ? bubble.y - (button.y + button.height)
      : button.y - (bubble.y + bubble.height);
  };

  test("a role shows its position and duration", async ({ page, isMobile }) => {
    const role = page.getByRole("button", { name: /^Researcher/ });
    await inspect(role, isMobile);

    await expect(page.getByRole("tooltip")).toHaveText(
      /^Researcher .* 9 months$/,
    );
    await expect.poll(() => tooltipGap(page, role)).toBeCloseTo(8);
  });

  test("every role can be read from its tooltip", async ({
    page,
    isMobile,
  }) => {
    const roles = page.getByRole("button", { name: / · .* · / });
    await expect(roles).toHaveCount(5);
    const descriptions = await roles.evaluateAll((buttons) =>
      buttons.map((button) => button.getAttribute("aria-label")!),
    );
    for (const position of aboutMe.experience.flatMap((group) =>
      group.experiences.map((role) => role.position),
    )) {
      expect(descriptions.join()).toContain(position);
    }

    for (const [index, description] of descriptions.entries()) {
      await inspect(roles.nth(index), isMobile);
      await expect(page.getByRole("tooltip")).toHaveText(description);
      await expect(page.getByRole("tooltip")).toBeInViewport({ ratio: 1 });
    }

    await page.mouse.move(0, 0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await roles.first().focus();
    for (const [index, description] of descriptions.entries()) {
      if (index > 0) await page.keyboard.press("Tab");
      await expect(roles.nth(index)).toBeFocused();
      await expect(page.getByRole("tooltip")).toHaveText(description);
    }
  });

  test("the details are only in the tooltips", async ({ page }) => {
    const roles = page.getByRole("button", { name: / · .* · / });
    await expect(roles).toHaveCount(5);

    // Too narrow for a label in the bar, so any other copy would be a list.
    await expect(page.getByText("Intern", { exact: true })).toHaveCount(0);
  });

  test("a year flag shows its number of years", async ({ page, isMobile }) => {
    const flag = page.getByRole("button", { name: "3 years" });
    await inspect(flag, isMobile);

    await expect(page.getByRole("tooltip")).toHaveText("3 years");
    await expect.poll(() => tooltipGap(page, flag)).toBeCloseTo(8);
  });

  test("a tooltip stays open when focusing it scrolls the page", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 300 });
    const role = page.getByRole("button", { name: /^Researcher/ });
    await expect(role).not.toBeInViewport();

    const scrolled = page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          document.addEventListener("scrollend", () => resolve(), {
            once: true,
          }),
        ),
    );
    await role.focus();
    await scrolled;

    await expect(role).toBeInViewport();
    await expect(page.getByRole("tooltip")).toBeInViewport();
    await expect.poll(() => tooltipGap(page, role)).toBeCloseTo(8);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toBeHidden();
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
