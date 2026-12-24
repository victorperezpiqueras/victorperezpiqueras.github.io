import { expect, openSection, SECTION_IDS, test } from "./fixtures";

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
