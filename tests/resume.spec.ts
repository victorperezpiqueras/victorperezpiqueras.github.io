import { expect, openSection, test } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await openSection(page, "resume");
});

test("the CV downloads as a PDF", async ({ page, request }) => {
  const link = page.getByRole("link", { name: "Download PDF" });

  // Checked on the link: headless Chromium downloads every PDF it opens, so a
  // download event would not prove that the link asks for one.
  await expect(link).toHaveAttribute("download");
  const file = await request.get((await link.getAttribute("href"))!);
  expect(file.headers()["content-type"]).toBe("application/pdf");
});

test("the CV opens in a new tab", async ({ page, activate }) => {
  const popup = page.waitForEvent("popup");
  await activate(page.getByRole("link", { name: "Open in new tab" }));

  await popup;
});

test("the CV is embedded on wide screens only", async ({ page, isMobile }) => {
  await expect(page.getByTitle("Curriculum vitae preview")).toHaveCount(
    isMobile ? 0 : 1,
  );
});
