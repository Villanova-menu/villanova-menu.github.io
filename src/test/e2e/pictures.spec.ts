import { expect, openPictures, test } from "./support";

test.beforeEach(({ page }) => page.goto("/"));

test("opens at the chosen page, moves, and closes with Escape", async ({ page }) => {
  const viewer = await openPictures(page, "القهوة");
  const button = (name: string) => viewer.getByRole("button", { name, exact: true });
  await expect(button("القهوة")).toHaveAttribute("aria-current", "true");
  await expect(viewer.getByRole("img", { name: /^القهوة:/ })).toBeInViewport();

  await button("موهيتو وعصائر").click();
  await expect(button("موهيتو وعصائر")).toHaveAttribute("aria-current", "true");
  await expect(button("القهوة")).not.toHaveAttribute("aria-current");
  await expect(viewer.getByRole("img", { name: /^الموهيتو والعصائر:/ })).toBeInViewport();

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(page.getByRole("button", { name: "صورة القائمة: القهوة" })).toBeFocused();
});

test("zooms in and out", async ({ page }) => {
  const viewer = await openPictures(page, "الحلويات");
  const picture = viewer.getByRole("img", { name: /^الحلويات:/ });
  const width = async () => (await picture.boundingBox())?.width ?? 0;
  await expect(picture).toBeInViewport();
  const before = await width();

  await viewer.getByRole("button", { name: "تكبير" }).click();
  await expect.poll(width).toBeGreaterThan(before * 1.2);
  await viewer.getByRole("button", { name: "تصغير" }).click();
  await expect.poll(width).toBeCloseTo(before, 0);

  await viewer.getByRole("button", { name: "إغلاق" }).click();
  await expect(viewer).toBeHidden();
});

test("opens from the header", async ({ page }) => {
  await page.getByRole("button", { name: "صور القائمة", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "صور القائمة" })).toBeVisible();
});
