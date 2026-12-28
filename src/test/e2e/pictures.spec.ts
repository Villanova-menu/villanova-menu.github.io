import { expect, openPictures, test } from "./support";

test.beforeEach(({ page }) => page.goto("/"));

test("opens at the first page, moves, and closes with Escape", async ({ page }) => {
  const viewer = await openPictures(page);
  const button = (name: string) => viewer.getByRole("button", { name, exact: true });
  await expect(button("الحلويات")).toHaveAttribute("aria-current", "true");
  await expect(viewer.getByRole("img", { name: /^الحلويات:/ })).toBeInViewport();

  await button("موهيتو وعصائر").click();
  await expect(button("موهيتو وعصائر")).toHaveAttribute("aria-current", "true");
  await expect(button("الحلويات")).not.toHaveAttribute("aria-current");
  await expect(viewer.getByRole("img", { name: /^الموهيتو والعصائر:/ })).toBeInViewport();

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(page.getByRole("button", { name: "صور القائمة", exact: true })).toBeFocused();
});

test("zooms in and out", async ({ page }) => {
  const viewer = await openPictures(page);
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

for (const [width, height] of [
  [320, 480],
  [375, 450],
  [740, 360],
] as const)
  test(`every control can be reached at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const viewer = await openPictures(page);
    for (const name of ["الحلويات", "القهوة", "موهيتو وعصائر", "تكبير"]) {
      const button = viewer.getByRole("button", { name, exact: true });
      await expect(button).toBeInViewport({ ratio: 1 });
      await button.click({ trial: true });
    }
    await viewer.getByRole("button", { name: "إغلاق" }).click();
    await expect(viewer).toBeHidden();
  });
