import { shopPhone } from "../../domain/shop";
import { onMenu } from "../onMenu";
import {
  addToOrder,
  desktopWidth,
  expect,
  openCart,
  orderBar,
  test,
  whatsAppStandIn,
} from "./support";

const kinder = onMenu("cheesecake-kinder");
const donut = onMenu("donut-lotus");
const cake = onMenu("dubai-cake-12");
const unpriced = onMenu("cake-small");
const mocha = onMenu("mocha");
const xl = onMenu("xl");
const soda = onMenu("soda");

test.beforeEach(({ page }) => page.goto("/"));

test("a customer builds an order and sends it by WhatsApp", async ({ page, context }) => {
  const total = `${2 * kinder.price + donut.price + cake.price + mocha.price + xl.price} ₪`;
  await addToOrder(page, kinder.name, donut.name, cake.name, unpriced.name, mocha.name, xl.name);
  await page.getByRole("button", { name: `زد ${kinder.name}`, exact: true }).click();
  await expect(orderBar(page)).toContainText("7");
  await expect(orderBar(page)).toContainText(total);

  const cart = await openCart(page);
  await expect(cart).toContainText(total);
  const send = cart.getByRole("button", { name: "أرسل الطلب عبر واتساب" });
  const nameError = cart.getByText("اكتب اسمك لنعرف لمن الطلب.");
  await expect(nameError).toBeHidden();
  await send.click();
  await expect(nameError).toBeVisible();
  await expect(cart.getByRole("textbox", { name: "الاسم" })).toBeFocused();

  await cart.getByRole("textbox", { name: "الاسم" }).fill("سارة");
  const handoverError = cart.getByText("اختر طريقة الاستلام: توصيل أو استلام شخصي.");
  await send.click();
  await expect(handoverError).toBeVisible();
  await expect(cart.getByRole("radio", { name: "توصيل" })).toBeFocused();
  await cart.getByRole("radio", { name: "توصيل" }).check();
  await expect(handoverError).toBeHidden();
  await cart.getByRole("textbox", { name: "ملاحظات" }).fill("بدون سكر & 50%");
  const opening = context.waitForEvent("page");
  await send.click();
  const whatsApp = await opening;
  await expect(whatsApp.getByText(whatsAppStandIn)).toBeVisible();

  const url = new URL(whatsApp.url());
  expect(url.origin + url.pathname).toBe(`https://wa.me/${shopPhone.slice(1)}`);
  const message = url.searchParams.get("text") ?? "";
  for (const part of [
    "سارة",
    "طريقة الاستلام: توصيل",
    `2 × ${kinder.name} = ${2 * kinder.price} ₪`,
    `1 × ${donut.name} = ${donut.price} ₪`,
    `1 × ${cake.name} = ${cake.price} ₪`,
    `1 × ${unpriced.name} (السعر عند الطلب)`,
    `1 × ${mocha.name} = ${mocha.price} ₪`,
    `1 × \u2068${xl.name}\u2069 = ${xl.price} ₪`,
    `المجموع: ${total}`,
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
  await expect(page.getByRole("button", { name: `أضف ${xl.name}`, exact: true })).toBeVisible();
});

test("the order can be changed and emptied", async ({ page }) => {
  await addToOrder(page, xl.name, mocha.name);
  const cart = await openCart(page);
  const quantity = cart.getByRole("group", { name: `كمية ${xl.name}` });
  await quantity.getByRole("button", { name: `زد ${xl.name}` }).click();
  await expect(quantity).toContainText("2");
  await expect(cart).toContainText(`${2 * xl.price + mocha.price} ₪`);

  await quantity.getByRole("button", { name: `أنقص ${xl.name}` }).click();
  await quantity.getByRole("button", { name: `أنقص ${xl.name}` }).click();
  await expect(quantity).toBeHidden();
  await cart.getByRole("button", { name: "إغلاق" }).click();
  await expect(orderBar(page)).toContainText(`${mocha.price} ₪`);

  await openCart(page);
  await cart.getByRole("button", { name: "إفراغ الطلب" }).click();
  await expect(orderBar(page)).toBeHidden();
});

test("the order can be corrected after WhatsApp opened, or did not", async ({ page }) => {
  await page.evaluate(() => {
    window.open = () => null;
  });
  await addToOrder(page, mocha.name);
  const cart = await openCart(page);
  await cart.getByRole("textbox", { name: "الاسم" }).fill("سارا");
  await cart.getByText("استلام شخصي").click();
  await cart.getByRole("button", { name: "أرسل الطلب عبر واتساب" }).click();
  await cart.getByRole("button", { name: "تعديل الطلب" }).click();
  await expect(cart.getByRole("textbox", { name: "الاسم" })).toHaveValue("سارا");
  await expect(cart.getByRole("radio", { name: "استلام شخصي" })).toBeChecked();
  await cart.getByRole("textbox", { name: "الاسم" }).fill("سارة");
  await cart.getByRole("button", { name: "أرسل الطلب عبر واتساب" }).click();

  // The link does not need a new tab, which the browser may have blocked.
  await cart.getByRole("link", { name: "فتح واتساب مرة أخرى" }).click();
  await expect(page.getByText(whatsAppStandIn)).toBeVisible();
  expect(new URL(page.url()).searchParams.get("text")).toContain("سارة");
});

test("closing the order gives the focus back, without moving the page", async ({
  page,
  viewport,
}) => {
  await addToOrder(page, soda.name);
  const scroll = () => page.evaluate(() => window.scrollY);
  const before = await scroll();
  const cart = await openCart(page);
  await cart.getByRole("button", { name: "إغلاق" }).click();
  await expect(orderBar(page)).toBeFocused();

  await openCart(page);
  await cart.getByRole("button", { name: "إفراغ الطلب" }).click();
  await cart.getByRole("button", { name: "تصفح القائمة" }).click();
  const inView =
    (viewport?.width ?? 0) >= desktopWidth
      ? page.getByRole("searchbox", { name: "ابحث في القائمة" })
      : page.getByRole("navigation", { name: "أقسام القائمة" });
  await expect(inView).toBeFocused();
  expect(await scroll()).toBe(before);
});

test("emptying the order during a search without results leaves the focus in the search", async ({
  page,
}) => {
  await addToOrder(page, mocha.name);
  const search = page.getByRole("searchbox", { name: "ابحث في القائمة" });
  await search.fill("بيتزا");
  const cart = await openCart(page);
  await cart.getByRole("button", { name: "إفراغ الطلب" }).click();
  await cart.getByRole("button", { name: "تصفح القائمة" }).click();
  await expect(search).toBeFocused();
});

test("the order survives a reload", async ({ page }) => {
  await addToOrder(page, kinder.name, cake.name);
  await expect(orderBar(page)).toContainText(`${kinder.price + cake.price} ₪`);
  await page.reload();
  await expect(orderBar(page)).toContainText(`${kinder.price + cake.price} ₪`);
  const cart = await openCart(page);
  await expect(cart.getByRole("group", { name: `كمية ${cake.name}` })).toBeVisible();
});
