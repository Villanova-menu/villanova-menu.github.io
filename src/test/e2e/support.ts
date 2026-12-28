import { test as base, expect, type Page } from "@playwright/test";

/** What stands in for WhatsApp, so that no test ever reaches it. */
export const whatsAppStandIn = "WhatsApp stand-in";

export const test = base.extend<{ noWhatsApp: undefined }>({
  noWhatsApp: [
    async ({ context }, run) => {
      await context.route(/^https?:\/\/([^/]+\.)?(wa\.me|whatsapp\.com)\//, (route) =>
        route.fulfill({ contentType: "text/html", body: whatsAppStandIn }),
      );
      await run(undefined);
    },
    { auto: true },
  ],
});

export { expect };

export async function addToOrder(page: Page, ...variants: string[]): Promise<void> {
  for (const variant of variants)
    await page.getByRole("button", { name: `أضف ${variant}`, exact: true }).click();
}

export function orderBar(page: Page) {
  return page.getByRole("button", { name: /^عرض الطلب/ });
}

export async function openCart(page: Page) {
  await orderBar(page).click();
  const cart = page.getByRole("dialog", { name: "طلبك" });
  await expect(cart).toBeVisible();
  return cart;
}

/** From this width on, products are in a grid and there is no navigation. */
export const desktopWidth = 1024;

export async function openPictures(page: Page) {
  await page.getByRole("button", { name: "صور القائمة", exact: true }).click();
  const viewer = page.getByRole("dialog", { name: "صور القائمة" });
  await expect(viewer).toBeVisible();
  return viewer;
}
