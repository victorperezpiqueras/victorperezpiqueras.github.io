/**
 * Takes two pictures of a book on the Bookshelf, closed and open, to review its
 * spine and cover.
 *
 * Usage: npm run preview:book -- "<title in data.json>" <output folder>
 */
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createServer } from "vite";

/** Around the closed book, in px, so its neighbours and open cover fit. */
const MARGIN = 160;

const [title, folder] = process.argv.slice(2);
if (!title || !folder) {
  throw new Error('Usage: npm run preview:book -- "<title>" <output folder>');
}
await mkdir(folder, { recursive: true });

const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ root, logLevel: "warn" });
await server.listen();
const browser = await chromium.launch();

try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1000 },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  const url = server.resolvedUrls!.local[0];
  // Nothing outside the site is needed, and visits must not be tracked.
  await page.route(
    (requested) => requested.origin !== new URL(url).origin,
    (route) => route.abort(),
  );
  await page.goto(`${url}#bookshelf`);

  const book = page.getByRole("link", { name: title, exact: true });
  await book.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const box = (await book.boundingBox())!;
  const x = Math.max(0, box.x - MARGIN);
  const y = Math.max(0, box.y - MARGIN / 2);
  const clip = {
    x,
    y,
    width: Math.min(1280 - x, box.width + MARGIN * 2),
    height: Math.min(1000 - y, box.height + MARGIN),
  };

  await page.screenshot({ path: `${folder}/closed.png`, clip });
  await book.hover();
  await page.screenshot({ path: `${folder}/open.png`, clip });
  console.log(`Preview saved in ${folder}`);
} finally {
  await browser.close();
  await server.close();
}
