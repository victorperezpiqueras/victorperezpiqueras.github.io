/**
 * Prints the CV page to the PDF that the website links to.
 *
 * Fails if the content doesn't fit, so a CV that is cut off is never published.
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const { resume } = JSON.parse(
  await readFile(`${root}src/assets/data.json`, "utf8"),
);

const server = await createServer({ root, logLevel: "warn" });
await server.listen();
const browser = await chromium.launch();

try {
  const page = await browser.newPage();
  await page.goto(`${server.resolvedUrls!.local[0]}cv/`);
  const cv = page.locator(".cv");
  await cv.waitFor({ timeout: 10_000 });

  await page.evaluate(async () => {
    // Rejects if an image is missing.
    await Promise.all([...document.images].map((image) => image.decode()));
    await document.fonts.ready;
  });
  const overflow = await cv.evaluate(
    (element) => element.scrollHeight - element.clientHeight,
  );
  if (overflow > 0) {
    throw new Error(
      `The CV is ${overflow}px too long for one page. Shorten its texts in src/assets/data.json, for example with "cvHighlights".`,
    );
  }

  const path = `src/assets/${resume}`;
  await page.pdf({
    path: `${root}${path}`,
    preferCSSPageSize: true,
    printBackground: true,
  });
  console.log(`CV generated in ${path}`);
} finally {
  await browser.close();
  await server.close();
}
