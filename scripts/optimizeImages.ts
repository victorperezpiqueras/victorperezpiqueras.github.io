/**
 * Converts the images of the folders in `imageLimits.json` to WebP, no wider than
 * the limit of their folder. The original is deleted. Images that are already
 * right are left alone, because converting them again would lose quality.
 *
 * Usage: npm run images
 */
import { readdir, readFile, unlink, writeFile } from "node:fs/promises";
import { parse } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import limits from "./imageLimits.json" with { type: "json" };

const QUALITY = 80;

const toKB = (image: Buffer) => `${Math.round(image.length / 1024)} KB`;

for (const [folder, { maxWidth }] of Object.entries(limits)) {
  const path = fileURLToPath(
    new URL(`../src/assets/${folder}/`, import.meta.url),
  );
  const files = await readdir(path);

  for (const file of files.filter((name) =>
    /\.(png|jpe?g|webp)$/i.test(name),
  )) {
    const original = await readFile(path + file);
    const { format, width } = await sharp(original).metadata();
    if (file.endsWith(".webp") && format === "webp" && width <= maxWidth) {
      continue;
    }

    const output = `${parse(file).name}.webp`;
    if (output !== file && files.includes(output)) {
      throw new Error(
        `${folder}/${output} already exists. Delete one of them.`,
      );
    }

    const resized = sharp(original)
      // Photos can be stored sideways, with their rotation in the metadata.
      .autoOrient()
      .resize({ width: maxWidth, withoutEnlargement: true });
    const lossy = await resized.clone().webp({ quality: QUALITY }).toBuffer();
    // Lossless is smaller for some drawings with few colours.
    const lossless = await resized.clone().webp({ lossless: true }).toBuffer();
    const optimized = lossless.length < lossy.length ? lossless : lossy;

    await writeFile(path + output, optimized);
    if (output !== file) await unlink(path + file);
    console.log(
      `${folder}/${file} → ${output}: ${toKB(original)} → ${toKB(optimized)}`,
    );
  }
}
