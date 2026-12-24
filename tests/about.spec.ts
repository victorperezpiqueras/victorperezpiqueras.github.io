import type { Locator, Page } from "@playwright/test";
import {
  data,
  expect,
  expectExtraTechnologies,
  expectImagesToLoad,
  extraTechnologies,
  test,
} from "./fixtures";
import { yearMarkers, yearStep } from "../src/pages/AboutMe/experience";
import { MS_PER_YEAR } from "../src/shared/lib/dates";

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

test("a degree shows its honours", async ({ page }) => {
  await page.goto("/");

  for (const { description, honours } of aboutMe.education) {
    if (!honours) continue;
    await expect(
      page.getByText(`${description} ${honours} distinctions with honours.`),
    ).toBeVisible();
  }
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

test("every role lists its highlights", async ({ page }) => {
  await page.goto("/");

  const highlights = aboutMe.experience
    .flatMap((group) => group.experiences.map((role) => role.highlights))
    .reverse()
    .flat();
  const experience = page.getByRole("list", { name: "Highlights" });
  await expect(experience.getByRole("listitem")).toHaveText(highlights);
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
    const flag = page.getByRole("button", { name: "4 years" });
    await inspect(flag, isMobile);

    await expect(page.getByRole("tooltip")).toHaveText("4 years");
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

  // Shorter than the career in `data.json`, so the page can't show it.
  test("a short career has a flag for each year and one for the next", () => {
    const experience = 4.5 * MS_PER_YEAR;
    expect(yearMarkers(experience, yearStep(experience))).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });

  for (const { date, years } of [
    { date: "2028-08-01", years: [2, 4, 6, 8] },
    { date: "2028-08-10", years: [2, 4, 6, 8, 10] },
    { date: "2030-08-10", years: [5, 10, 15] },
    { date: "2036-08-10", years: [5, 10, 15, 20] },
  ]) {
    test(`in ${date} the flags mark years ${years.join(", ")}`, async ({
      page,
    }) => {
      await page.clock.setFixedTime(new Date(date));
      await page.reload();

      const flags = page.getByRole("button", { name: /^\d+ years?$/ });
      await expect(flags).toHaveCount(years.length);
      const labels = await flags.evaluateAll((buttons) =>
        buttons.map((button) => parseInt(button.getAttribute("aria-label")!)),
      );
      expect(labels).toEqual(years);
    });
  }

  test("each flag's pole and line are at its year", async ({ page }) => {
    const roles = page.getByRole("button", { name: / · .* · / });
    const first = (await roles.first().boundingBox())!;
    const last = (await roles.last().boundingBox())!;
    const flags = page.getByRole("button", { name: /^\d+ years?$/ });
    await expect(flags).toHaveCount(4);

    // 2,561 days of accumulated experience on the fixed date.
    const yearWidth = (last.x + last.width - first.x) / (2561 / 365.25);
    for (const [index, flag] of (await flags.all()).entries()) {
      const { pole, line } = await flag.evaluate((button) => {
        const path = button.querySelector("path")!;
        const pole = new DOMPoint(path.getBBox().x + 0.5, 0);
        const line = button.nextElementSibling!.getBoundingClientRect();
        return {
          pole: pole.matrixTransform(path.getScreenCTM()!).x,
          line: line.x + line.width / 2,
        };
      });
      const year = first.x + yearWidth * (index + 1) * 2;
      expect(Math.abs(pole - year)).toBeLessThan(0.5);
      expect(Math.abs(line - year)).toBeLessThan(0.5);
    }
  });

  test("every block shows its whole icon and keeps its proportion", async ({
    page,
  }) => {
    const roles = page.getByRole("button", { name: / · .* · / });
    await expect(roles).toHaveCount(5);
    // Accumulated days of each block on the fixed date.
    const days = [182, 272, 790, 731, 586];
    const blocks = await roles.evaluateAll((buttons) =>
      buttons.map((button) => {
        const block = button.getBoundingClientRect();
        const icon = button.querySelector("svg")?.getBoundingClientRect();
        return {
          left: block.left,
          right: block.right,
          width: block.width,
          icon: icon && { left: icon.left, right: icon.right, w: icon.width },
        };
      }),
    );

    const pixelsPerDay =
      (blocks.at(-1)!.right - blocks[0].left) / days.reduce((a, b) => a + b);
    for (const [index, { left, right, width, icon }] of blocks.entries()) {
      expect(Math.abs(width - days[index] * pixelsPerDay)).toBeLessThan(0.5);
      expect(icon).toBeDefined();
      expect(icon!.w).toBeGreaterThanOrEqual(12);
      expect(icon!.left).toBeGreaterThanOrEqual(left);
      expect(icon!.right).toBeLessThanOrEqual(right);
    }
  });

  test("the inspected role stands out from the others", async ({
    page,
    isMobile,
  }) => {
    const roles = page.getByRole("button", { name: / · .* · / });
    await expect(roles).toHaveCount(5);
    /** Indexes of the blocks that are dimmed. */
    const dimmed = () =>
      roles.evaluateAll((buttons) =>
        buttons.flatMap((button, index) =>
          getComputedStyle(button.parentElement!).backgroundColor ===
          "rgba(0, 0, 0, 0)"
            ? []
            : [index],
        ),
      );
    expect(await dimmed()).toEqual([]);

    await inspect(roles.nth(1), isMobile);
    await expect.poll(dimmed).toEqual([0, 2, 3, 4]);
    if (isMobile) await roles.nth(1).tap();
    else await page.mouse.move(0, 0);
    await expect.poll(dimmed).toEqual([]);

    await page.keyboard.press("Tab");
    await roles.nth(2).focus();
    await expect.poll(dimmed).toEqual([0, 1, 3, 4]);
    await roles.nth(2).blur();
    await expect.poll(dimmed).toEqual([]);
  });

  test("the colours fade over the same width at every seam", async ({
    page,
    isMobile,
  }) => {
    // Leaves only the colours: no sheen, icons, labels or flags.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addStyleTag({
      content: `button * , button + span { visibility: hidden !important }`,
    });
    const roles = page.getByRole("button", { name: / · .* · / });
    await expect(roles).toHaveCount(5);
    await roles.first().scrollIntoViewIfNeeded();
    const boxes = await roles.evaluateAll((buttons) =>
      buttons.map((button) => button.getBoundingClientRect().toJSON()),
    );
    const [first, last] = [boxes[0], boxes.at(-1)!];
    const screenshot = await page.screenshot({
      clip: {
        x: first.x,
        y: first.y + first.height / 2,
        width: last.right - first.x,
        height: 1,
      },
    });

    /** Whether the colour changes between each pixel and the next. */
    const changes = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      const context = canvas.getContext("2d")!;
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, image.width, 1);
      return Array.from({ length: image.width - 1 }, (_, x) =>
        [0, 1, 2].some((c) => data[x * 4 + c] !== data[(x + 1) * 4 + c]),
      );
    }, screenshot.toString("base64"));

    // On a phone the first block is narrower than the fade.
    for (const block of boxes.slice(isMobile ? 2 : 1)) {
      const seam = Math.round(block.x - first.x);
      const fade = changes.slice(seam - 14, seam + 14).filter(Boolean).length;
      expect(Math.abs(fade - 24)).toBeLessThanOrEqual(2);
    }
  });

  test("a single sheen crosses the whole bar", async ({ page }) => {
    const roles = page.getByRole("button", { name: / · .* · / });
    await expect(roles).toHaveCount(5);

    const sheens = await roles.first().evaluate((button) => {
      const bar = button.parentElement!.parentElement!;
      return bar
        .getAnimations({ subtree: true })
        .map(({ effect }) => (effect as KeyframeEffect).target === bar);
    });
    expect(sheens).toEqual([true]);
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

test("every core technology of a role has a badge with an icon", async ({
  page,
}) => {
  await page.goto("/");
  const labels = aboutMe.experience.flatMap((entry) =>
    entry.experiences.flatMap((role) => role.labels),
  );
  const icons = page
    .getByRole("tabpanel")
    .getByRole("listitem")
    .locator("img[width='16']");

  await expect(icons).toHaveCount(labels.length);
  await expectImagesToLoad(icons);
});

test("a role shows its other technologies on request", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const experience: {
    experiences: { startDate: string; extraLabels?: string[] }[];
  }[] = aboutMe.experience;
  const newestFirst = experience
    .flatMap((entry) =>
      entry.experiences.map((role) => ({
        startDate: role.startDate,
        extras: role.extraLabels?.length ?? 0,
      })),
    )
    .sort((a, b) => b.startDate.localeCompare(a.startDate));

  await expectExtraTechnologies(
    page,
    newestFirst.map(({ extras }) => extras).filter(Boolean),
    isMobile,
  );
});

test("the other technologies of a role are ordered by stack layer", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const current = extraTechnologies(page).first();
  if (isMobile) await current.tap();
  else await current.hover();

  await expect(page.getByRole("tooltip").getByRole("listitem")).toHaveText([
    "TypeScript",
    "Zustand",
    "Ant Design",
    "Vite",
    "Playwright",
    "SQLAlchemy",
    "OpenAPI",
    "pytest",
    "Docker",
    "Terraform",
    "Redis",
    "GitHub Actions",
    "GitHub Copilot",
    "Claude Code",
    "Linear",
  ]);
});
