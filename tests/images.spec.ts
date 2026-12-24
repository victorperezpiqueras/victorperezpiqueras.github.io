import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import limits from "../scripts/imageLimits.json" with { type: "json" };
import { expect, test } from "./fixtures";

for (const [folder, { maxWidth, maxKB }] of Object.entries(limits)) {
  test(`the images in ${folder} are lightweight`, async () => {
    const path = fileURLToPath(
      new URL(`../src/assets/${folder}/`, import.meta.url),
    );
    const files = (await readdir(path)).filter(
      (file) => !file.endsWith(".mp4"),
    );
    expect(files).not.toHaveLength(0);

    for (const file of files) {
      const image = await readFile(path + file);
      const { format, width } = await sharp(image).metadata();
      const hint = `${file}: run "npm run images"`;
      expect.soft(file, hint).toMatch(/\.webp$/);
      expect.soft(format, hint).toBe("webp");
      expect.soft(width, hint).toBeLessThanOrEqual(maxWidth);
      expect
        .soft(image.length / 1024, `${file} is too heavy, in KB`)
        .toBeLessThanOrEqual(maxKB);
    }
  });
}
