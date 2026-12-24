import { readFile } from "node:fs/promises";
import { getDocument, OPS } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { PortfolioData } from "../src/models/PortfolioData";
import {
  data as rawData,
  expect,
  openSection,
  SECTION_IDS,
  test,
} from "./fixtures";

const data = rawData as PortfolioData;

for (const id of SECTION_IDS) {
  test.describe(`from the ${id} section`, () => {
    test.beforeEach(async ({ page }) => {
      await openSection(page, id);
    });

    test("the CV opens in a new tab as a PDF", async ({
      page,
      request,
      activate,
    }) => {
      const link = page.getByRole("link", { name: "View CV" });
      const popup = page.waitForEvent("popup");
      await activate(link);

      await popup;
      const file = await request.get((await link.getAttribute("href"))!);
      expect(file.headers()["content-type"]).toBe("application/pdf");
    });
  });
}

test.describe("the CV", () => {
  /** Titles are printed in capitals, and lines break at spaces and hyphens. */
  const normalize = (text: string) =>
    text.replace(/\s+/g, " ").replaceAll("- ", "-").toLowerCase();

  const openCv = async () => {
    const file = await readFile(`src/assets/${data.resume}`);
    return getDocument({ data: new Uint8Array(file) }).promise;
  };

  const readText = async () => {
    const page = await (await openCv()).getPage(1);
    const { items } = await page.getTextContent();
    return normalize(
      items
        .map((item) =>
          "str" in item ? item.str + (item.hasEOL ? " " : "") : "",
        )
        .join(""),
    );
  };

  const readLinks = async () => {
    const page = await (await openCv()).getPage(1);
    const annotations = await page.getAnnotations();
    return annotations.map((annotation) => annotation.url as string);
  };

  test("is a single A4 page", async () => {
    const cv = await openCv();
    expect(cv.numPages).toBe(1);

    const [, , width, height] = (await cv.getPage(1)).view;
    expect(Math.abs(width - 595.28)).toBeLessThan(1);
    expect(Math.abs(height - 841.89)).toBeLessThan(1);
  });

  test("draws the photo without a mask, which some viewers can't show", async () => {
    const page = await (await openCv()).getPage(1);
    const { fnArray } = await page.getOperatorList();
    // The photo is the first image of the page. A mask would put it in a group.
    const photo = fnArray.indexOf(OPS.paintImageXObject);
    expect(photo).not.toBe(-1);
    expect(fnArray.slice(0, photo)).not.toContain(OPS.beginGroup);
  });

  test("names every job except internships", async () => {
    const text = await readText();
    for (const { company, experiences } of data.aboutMe.experience) {
      for (const role of experiences) {
        if (role.category === "internship") {
          expect(text).not.toContain(normalize(role.position));
          continue;
        }
        expect(text).toContain(normalize(company));
        expect(text).toContain(normalize(role.position));
      }
    }
  });

  test("shows the CV highlights of a job, or else the shared ones", async () => {
    const text = await readText();
    for (const { experiences } of data.aboutMe.experience) {
      for (const role of experiences) {
        if (role.category === "internship") continue;
        for (const highlight of role.cvHighlights ?? role.highlights) {
          expect(text).toContain(normalize(highlight));
        }
      }
    }
  });

  test("shows the skills, education and awards", async () => {
    const text = await readText();
    const { aboutMe, achievements, cv } = data;
    for (const expected of [
      ...cv.hardSkills.map((skill) => skill.items),
      ...cv.softSkills,
      ...aboutMe.education.map((item) => item.course),
      ...achievements.flatMap((item) => item.cv?.title ?? []),
    ]) {
      expect(text).toContain(normalize(expected));
    }
  });

  test("has no text of its own", async () => {
    const allTexts = (value: unknown): string[] => {
      if (typeof value === "string") return [value];
      if (value === null || typeof value !== "object") return [];
      return Object.values(value).flatMap(allTexts);
    };
    const { github, linkedin } = data.header.profiles;
    const texts = [
      ...allTexts([data.header, data.aboutMe, data.achievements, data.cv]),
      ...[github, linkedin].map((url) =>
        url.split("/").filter(Boolean).at(-1)!,
      ),
    ]
      // The CV leaves out the emoji of the introduction.
      .map((text) =>
        normalize(text)
          .replace(/^[^\p{L}\p{N}]+/u, "")
          .trim(),
      )
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);

    // Short labels, like "SE", are also part of other words.
    const isShort = (text: string) => text.length <= 3;
    const rest = texts
      .filter((text) => !isShort(text))
      .reduce((text, known) => text.replaceAll(known, " "), await readText());
    const words = rest.match(/\p{L}+/gu) ?? [];
    const months = /^(jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec)$/;
    expect(
      words.filter(
        (word) =>
          !["present", "honours", ...texts.filter(isShort)].includes(word) &&
          !months.test(word),
      ),
    ).toEqual([]);
  });

  test("reads from top to bottom", async () => {
    const text = await readText();
    const positions = [
      data.header.name,
      data.header.title,
      data.aboutMe.contactInfo.email,
      data.aboutMe.sectionTitles.introduction,
      data.aboutMe.sectionTitles.experience,
      data.cv.sectionTitles.hardSkills,
      data.cv.sectionTitles.softSkills,
      data.cv.sectionTitles.certifications,
      data.aboutMe.sectionTitles.education,
      data.cv.sectionTitles.achievements,
    ].map((title) => text.indexOf(normalize(title)));

    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  test("links to the email and profiles", async () => {
    expect(await readLinks()).toEqual([
      `mailto:${data.aboutMe.contactInfo.email}`,
      data.header.profiles.github,
      data.header.profiles.linkedin,
    ]);
  });
});
