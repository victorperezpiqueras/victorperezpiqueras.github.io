import { expect, openSection, SECTION_IDS, test } from "./fixtures";

for (const id of SECTION_IDS) {
  test.describe(`from the ${id} section`, () => {
    test.beforeEach(async ({ page }) => {
      await openSection(page, id);
    });

    test("the CV downloads as a PDF", async ({ page, request }) => {
      const link = page.getByRole("link", { name: "Download CV" });

      // Checked on the link: headless Chromium downloads every PDF it opens, so
      // a download event would not prove that the link asks for one.
      await expect(link).toHaveAttribute("download");
      const file = await request.get((await link.getAttribute("href"))!);
      expect(file.headers()["content-type"]).toBe("application/pdf");
    });

    test("the CV opens in a new tab", async ({ page, activate }) => {
      const popup = page.waitForEvent("popup");
      await activate(page.getByRole("link", { name: "View CV" }));

      await popup;
    });
  });
}
