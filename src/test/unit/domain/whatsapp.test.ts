import { describe, expect, it } from "vitest";
import { type Cart, summarizeCart } from "../../../domain/cart";
import type { Customer } from "../../../domain/order";
import { orderChannel, shopPhone } from "../../../domain/shop";
import { createWhatsAppChannel } from "../../../domain/whatsapp";
import { sampleMenu } from "./sampleMenu";

const channel = createWhatsAppChannel("+970 59-834-9071");

function orderUrl(cart: Cart, customer: Partial<Customer> = {}): string {
  return channel.orderUrl({
    customer: { name: "سارة", handover: "pickup", notes: "", ...customer },
    summary: summarizeCart(cart, sampleMenu),
  });
}

function message(cart: Cart, customer?: Partial<Customer>): string {
  return new URL(orderUrl(cart, customer)).searchParams.get("text") ?? "";
}

/** Shows the invisible right-to-left mark as ">", and an isolated name as "[name]". */
const visible = (text: string) =>
  text.replaceAll("\u200F", ">").replaceAll("\u2068", "[").replaceAll("\u2069", "]");

describe("createWhatsAppChannel", () => {
  it("has a name", () => {
    expect(channel.name).toBe("واتساب");
  });

  it("opens a chat with only the digits of the phone", () => {
    expect(orderUrl({ xl: 1 })).toMatch(/^https:\/\/wa\.me\/970598349071\?text=[^&#\s]+$/);
  });

  it("writes the whole order, in menu order", () => {
    const cart = { xl: 2, "iced-latte": 1, "cake-small": 1, "donut-lotus": 3, "dubai-12": 1 };
    const customer = {
      name: "  سارة \n  أحمد ",
      handover: "delivery",
      notes: " بدون سكر\r\n\r\n2 ملاعق & شوكة\n",
    } as const;
    expect(visible(message({ ...cart, cheesecake: 2 }, customer))).toBe(
      `*>طلب جديد من Villanova*
>الاسم: سارة أحمد
>طريقة الاستلام: توصيل

*>مميز*
>2 × تشيز كيك كيندر = 12 ₪
>1 × كيكة دبي 12 ₪ = 12 ₪
>3 × دونات لوتس = 15 ₪

*>قوالب الكيك*
>1 × حجم صغير (السعر عند الطلب)

*>مشروبات باردة*
>1 × آيس لاتيه = 12 ₪

*>مشروبات باردة*
>2 × [XL] = 10 ₪

*>المجموع: 61 ₪ + أصناف السعر عند الطلب*

>ملاحظات: بدون سكر

>2 ملاعق & شوكة`,
    );
  });

  it("ends with the total when there are no notes", () => {
    expect(visible(message({ xl: 1 }, { notes: " \n " }))).toBe(
      `*>طلب جديد من Villanova*
>الاسم: سارة
>طريقة الاستلام: استلام شخصي

*>مشروبات باردة*
>1 × [XL] = 5 ₪

*>المجموع: 5 ₪*`,
    );
  });

  it("has no sum when every price is on request", () => {
    expect(visible(message({ "cake-small": 2 }))).toMatch(/\n\*>المجموع: السعر عند الطلب\*$/);
  });

  it("survives half an emoji and keeps whole ones", () => {
    const text = message({ xl: 1 }, { name: "سارة \uD83D", notes: "شكرا 🌸\uDE00" });
    expect(text).toContain("سارة \uFFFD\n");
    expect(text).toContain("شكرا 🌸\uFFFD");
  });
});

describe("orderChannel", () => {
  it("reaches the shop", () => {
    expect(shopPhone).toMatch(/^\+\d{11,15}$/);
    const url = orderChannel.orderUrl({
      customer: { name: "سارة", handover: "pickup", notes: "" },
      summary: summarizeCart({ xl: 1 }, sampleMenu),
    });
    expect(new URL(url).pathname).toBe(`/${shopPhone.slice(1)}`);
  });
});
