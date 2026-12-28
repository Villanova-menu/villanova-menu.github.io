import { addToOrder, expect, openCart, orderBar, test, whatsAppStandIn } from "./support";

test.beforeEach(({ page }) => page.goto("/"));

test("a customer builds an order and sends it by WhatsApp", async ({ page, context }) => {
  await addToOrder(page, "تشيز كيك كيندر", "دونات لوتس", "كيكة دبي 12 ₪", "حجم صغير", "موكا", "XL");
  await page.getByRole("button", { name: "زد تشيز كيك كيندر", exact: true }).click();
  await expect(orderBar(page)).toContainText("7");
  await expect(orderBar(page)).toContainText("44 ₪");

  const cart = await openCart(page);
  await expect(cart).toContainText("44 ₪");
  const send = cart.getByRole("button", { name: "أرسل الطلب عبر واتساب" });
  const nameError = cart.getByText("اكتب اسمك لنعرف لمن الطلب.");
  await expect(nameError).toBeHidden();
  await send.click();
  await expect(nameError).toBeVisible();
  await expect(cart.getByRole("textbox", { name: "الاسم" })).toBeFocused();

  await cart.getByRole("textbox", { name: "الاسم" }).fill("سارة");
  await cart.getByRole("textbox", { name: "ملاحظات" }).fill("بدون سكر & 50%");
  const opening = context.waitForEvent("page");
  await send.click();
  const whatsApp = await opening;
  await expect(whatsApp.getByText(whatsAppStandIn)).toBeVisible();

  const url = new URL(whatsApp.url());
  expect(url.origin + url.pathname).toBe("https://wa.me/970598349071");
  const message = url.searchParams.get("text") ?? "";
  for (const part of [
    "سارة",
    "2 × تشيز كيك كيندر = 12 ₪",
    "1 × دونات لوتس = 5 ₪",
    "1 × كيكة دبي 12 ₪ = 12 ₪",
    "1 × حجم صغير (السعر عند الطلب)",
    "1 × موكا = 10 ₪",
    "1 × XL = 5 ₪",
    "المجموع: 44 ₪",
    "بدون سكر & 50%",
  ])
    expect(message).toContain(part);

  await expect(cart.getByRole("status")).toContainText("افتح واتساب واضغط إرسال ليصلنا طلبك.");
  await expect(cart.getByRole("link", { name: "فتح واتساب مرة أخرى" })).toHaveAttribute(
    "href",
    whatsApp.url(),
  );

  await cart.getByRole("button", { name: "بدء طلب جديد" }).click();
  await expect(orderBar(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "أضف XL", exact: true })).toBeVisible();
});

test("the order can be changed and emptied", async ({ page }) => {
  await addToOrder(page, "XL", "موكا");
  const cart = await openCart(page);
  const quantity = cart.getByRole("group", { name: "كمية XL" });
  await quantity.getByRole("button", { name: "زد XL" }).click();
  await expect(quantity).toContainText("2");
  await expect(cart).toContainText("20 ₪");

  await quantity.getByRole("button", { name: "أنقص XL" }).click();
  await quantity.getByRole("button", { name: "أنقص XL" }).click();
  await expect(quantity).toBeHidden();
  await cart.getByRole("button", { name: "إغلاق" }).click();
  await expect(orderBar(page)).toContainText("10 ₪");

  await openCart(page);
  await cart.getByRole("button", { name: "إفراغ الطلب" }).click();
  await expect(orderBar(page)).toBeHidden();
});

test("the order survives a reload", async ({ page }) => {
  await addToOrder(page, "تشيز كيك كيندر", "كيكة دبي 12 ₪");
  await expect(orderBar(page)).toContainText("18 ₪");
  await page.reload();
  await expect(orderBar(page)).toContainText("18 ₪");
  const cart = await openCart(page);
  await expect(cart.getByRole("group", { name: "كمية كيكة دبي 12 ₪" })).toBeVisible();
});
