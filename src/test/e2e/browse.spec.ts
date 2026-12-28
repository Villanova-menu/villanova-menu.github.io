import type { Page } from "@playwright/test";
import { desktopWidth, expect, test } from "./support";

test.beforeEach(({ page }) => page.goto("/"));

test("shows the menu", async ({ page }) => {
  await expect(
    page.getByRole("heading", { level: 1 }).getByRole("img", { name: "قائمة Villanova" }),
  ).toBeVisible();
  await expect(page.getByRole("region", { name: "مميز" })).toBeVisible();
});

for (const [query, found] of [
  ["شوكولاته", "تشيز كيك شوكولاتة"],
  ["إسبريسو", "اسبريسو"],
  ["فيلانوفا", "موهيتو ڤيلانوڤا"],
  ["xl", "XL"],
] as const)
  test(`search for ${query} finds ${found}`, async ({ page }) => {
    await page.getByRole("searchbox", { name: "ابحث في القائمة" }).fill(query);
    await expect(page.getByRole("button", { name: `أضف ${found}`, exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "أضف تشيز كيك كيندر" })).toBeHidden();
  });

test("a search without results can be cleared", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "ابحث في القائمة" });
  await search.fill("بيتزا");
  await expect(page.getByText("لا يوجد صنف بهذا الاسم.")).toBeVisible();
  await page.getByRole("button", { name: "امسح البحث" }).click();
  await expect(search).toHaveValue("");
  await expect(page.getByRole("button", { name: "أضف تشيز كيك كيندر" })).toBeVisible();
});

test("a search far down the page shows its results from the first one", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "ابحث في القائمة" });
  await search.focus();
  await page.evaluate(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
  });
  await search.pressSequentially("مشروبات");
  await expect(search).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "أضف اسبريسو", exact: true })).toBeInViewport();
});

test.describe("the navigation", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= desktopWidth, "A desktop has none");
  // The page then jumps at once, so that no section passes by between two clicks.
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  async function jumpTo(page: Page, link: string, section = link) {
    const target = page
      .getByRole("navigation", { name: "أقسام القائمة" })
      .getByRole("link", { name: link, exact: true });
    await target.click();
    await expect(
      page.getByRole("region", { name: section, exact: true }).getByRole("heading").first(),
    ).toBeInViewport();
    await expect(target).toHaveAttribute("aria-current", "true");
  }

  test("jumps to a page of the menu and lists its sections", async ({ page }) => {
    await jumpTo(page, "القهوة", "مشروبات ساخنة");
    const nav = page.getByRole("navigation", { name: "أقسام القائمة" });
    await expect(nav.getByRole("link")).toHaveText([
      "الحلويات",
      "القهوة",
      "موهيتو وعصائر",
      "مشروبات ساخنة",
      "مشروبات باردة",
      "مشروبات كلاسيكية",
    ]);
    await expect(nav.getByRole("link", { name: "مشروبات ساخنة" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  test("jumps to a section and marks it", async ({ page }) => {
    await jumpTo(page, "ساندويشات");
    await jumpTo(page, "القهوة", "مشروبات ساخنة");
    await jumpTo(page, "مشروبات كلاسيكية");
  });

  test("keeps the page in place while tabbing through it", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari does not tab to links by default");
    await jumpTo(page, "القهوة", "مشروبات ساخنة");
    const nav = page.getByRole("navigation", { name: "أقسام القائمة" });
    await nav.getByRole("link", { name: "القهوة" }).focus();
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: "موهيتو وعصائر" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link", { name: "مشروبات ساخنة" })).toBeFocused();
    await expect(page.getByRole("heading", { name: "مشروبات ساخنة" })).toBeInViewport();
  });

  test("marks the first section again after going back to the top", async ({ page }) => {
    await jumpTo(page, "القهوة", "مشروبات ساخنة");
    await page.goBack();
    await expect(
      page.getByRole("navigation", { name: "أقسام القائمة" }).getByRole("link", { name: "مميز" }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("marks the last section too", async ({ page }) => {
    await jumpTo(page, "موهيتو وعصائر", "موهيتو");
    // The coffee has a section of this name too, but the navigation does not list it any more.
    const last = page
      .getByRole("navigation", { name: "أقسام القائمة" })
      .getByRole("link", { name: "مشروبات باردة" });
    await last.click();
    await expect(page.getByRole("button", { name: "أضف SODA" })).toBeInViewport();
    await expect(last).toHaveAttribute("aria-current", "true");
  });
});

test.describe("on a desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("products are side by side, without a navigation", async ({ page }) => {
    await expect(page.getByRole("navigation", { name: "أقسام القائمة" })).toBeHidden();
    const products = page.getByRole("region", { name: "مشروبات ساخنة" }).getByRole("listitem");
    const [first, second] = [
      await products.nth(0).boundingBox(),
      await products.nth(1).boundingBox(),
    ];
    expect(second?.y).toBe(first?.y);
    expect(second?.x).toBeLessThan(first?.x ?? 0);
  });

  test("the search and the name of the section stay in view", async ({ page }) => {
    const section = page.getByRole("region", { name: "مشروبات ساخنة" });
    await section
      .getByRole("button", { name: "أضف بستاشيو", exact: true })
      .scrollIntoViewIfNeeded();
    await section.evaluate((element) => {
      window.scrollBy({ top: element.getBoundingClientRect().top + 150, behavior: "instant" });
    });
    const search = page.getByRole("searchbox", { name: "ابحث في القائمة" });
    await expect(search).toBeInViewport({ ratio: 1 });
    const heading = section.getByRole("heading");
    await expect(heading).toBeInViewport({ ratio: 1 });
    const [bar, name] = [await search.boundingBox(), await heading.boundingBox()];
    expect(name?.y).toBeGreaterThan((bar?.y ?? 0) + (bar?.height ?? 0));
  });
});
