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

for (const width of [320, 360, 768, 1023, 1024, 1440])
  test(`nothing sticks out sideways at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    // Less than 0 when room is kept for a scrollbar.
    await expect.poll(() => overflow(page.locator("html"))).toBeLessThanOrEqual(0);
    const cart = await openCart(page);
    await expect.poll(() => overflow(cart)).toBeLessThanOrEqual(0);
  });

test("the page and the checkout fit a small phone with large text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  await expect.poll(() => overflow(page.locator("html"))).toBeLessThanOrEqual(0);
  const cart = await openCart(page);
  await expect(cart.getByRole("radio", { name: "استلام شخصي" })).toBeVisible();
  expect(await cart.locator("form").evaluate((form) => form.scrollWidth - form.clientWidth)).toBe(
    0,
  );
});

for (const [width, textSize] of [
  [1024, 100],
  [1100, 100],
  [1280, 100],
  [1366, 100],
  [1440, 100],
  [1920, 100],
  [1024, 200],
  [1112, 200],
  [1440, 200],
  [1440, 150],
] as const)
  test(`every product fits its tile at ${width} px with text at ${textSize}%`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.addStyleTag({ content: `html { font-size: ${textSize}% }` });
    // Counting makes the buttons of a tile wider, so once with none and once with all of them.
    const tooWide = () =>
      page
        .locator("main li")
        .evaluateAll((items) =>
          items
            .filter((item) => item.checkVisibility() && item.scrollWidth > item.clientWidth)
            .map((item) => item.textContent),
        );
    expect(await tooWide()).toEqual([]);
    await page.getByRole("button", { name: /^أضف / }).evaluateAll((buttons: HTMLElement[]) => {
      for (const button of buttons) button.click();
    });
    await expect(page.getByRole("button", { name: /^أضف / })).toHaveCount(0);
    expect(await tooWide()).toEqual([]);
    expect(await overflow(page.locator("html"))).toBeLessThanOrEqual(0);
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
  await openPictures(page);
  await expectAccessible(page);
});
