import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import { addToOrder, expect, openCart, openPictures, test } from "./support";

test.beforeEach(async ({ page }) => {
  // Without the animations, which axe could otherwise catch halfway.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await addToOrder(page, "تشيز كيك كيندر", "حجم صغير");
});

const overflow = (element: Locator) => element.evaluate((el) => el.scrollWidth - el.clientWidth);

for (const width of [320, 360, 768, 1440])
  test(`nothing sticks out sideways at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    // Less than 0 when room is kept for a scrollbar.
    await expect.poll(() => overflow(page.locator("html"))).toBeLessThanOrEqual(0);
    const cart = await openCart(page);
    await expect.poll(() => overflow(cart)).toBeLessThanOrEqual(0);
  });

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const serious = violations.filter(({ impact }) => impact === "serious" || impact === "critical");
  const report = serious.flatMap(({ id, help, nodes }) =>
    nodes.map((node) => `${id}: ${help} (${node.target.join(" ")})`),
  );
  expect(report).toEqual([]);
}

test("the page is accessible", async ({ page }) => {
  await expectAccessible(page);
});

test("the order dialog is accessible", async ({ page }) => {
  const cart = await openCart(page);
  await cart.getByRole("button", { name: "أرسل الطلب عبر واتساب" }).click();
  await expectAccessible(page);
});

test("the pictures are accessible", async ({ page }) => {
  await openPictures(page, "الحلويات");
  await expectAccessible(page);
});
