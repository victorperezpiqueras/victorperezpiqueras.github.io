import { readFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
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
      ...aboutMe.education.map((item) => item.cvTitle),
      ...achievements.flatMap((item) => item.cv?.title ?? []),
    ]) {
      expect(text).toContain(normalize(expected));
    }
  });

  test("reads from top to bottom", async () => {
    const text = await readText();
    const positions = [
      data.header.name,
      data.header.title,
      data.aboutMe.contactInfo.email,
      "About me",
      "Professional experience",
      "Hard skills",
      "Soft skills",
      "Certifications",
      "Education",
      "Additional achievements",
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
