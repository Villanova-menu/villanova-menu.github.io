import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../../../components/App";
import { shopPhone } from "../../../domain/shop";
import { onMenu } from "../../onMenu";

const americano = onMenu("americano");
const mocha = onMenu("mocha");

const open = vi.fn<typeof window.open>(() => null);

beforeEach(() => {
  vi.stubGlobal("open", open);
});

afterEach(() => {
  vi.unstubAllGlobals();
  open.mockClear();
});

function button(name: string | RegExp) {
  return screen.getByRole("button", { name });
}

/** Renders the menu with one americano in the order, and the order open. */
async function openOrder() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(`أضف ${americano.name}`));
  await user.click(button(/^عرض الطلب/));
  return { user, dialog: within(screen.getByRole("dialog", { name: "طلبك" })) };
}

/** What a screen reader finds as the description of a field when the focus arrives there. */
function descriptionAtFocus(field: HTMLElement): () => string | undefined {
  let description: string | undefined;
  field.addEventListener("focus", () => {
    const id = field.getAttribute("aria-describedby");
    description = id ? document.getElementById(id)?.textContent : undefined;
  });
  return () => description;
}

async function sendOrder() {
  const order = await openOrder();
  await order.user.type(order.dialog.getByLabelText("الاسم"), "سارة");
  await order.user.click(order.dialog.getByRole("radio", { name: "توصيل" }));
  await order.user.click(order.dialog.getByRole("button", { name: "أرسل الطلب عبر واتساب" }));
  return order;
}

describe("the menu", () => {
  it("counts what is added and removed in the order bar", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByRole("button", { name: /^عرض الطلب/ })).not.toBeInTheDocument();

    await user.click(button(`أضف ${americano.name}`));
    await user.click(button(`زد ${americano.name}`));
    expect(button(/^عرض الطلب/)).toHaveTextContent(`${americano.price * 2} ₪`);

    await user.click(button(`أنقص ${americano.name}`));
    expect(button(/^عرض الطلب/)).toHaveTextContent(`${americano.price} ₪`);

    await user.click(button(`أنقص ${americano.name}`));
    expect(screen.queryByRole("button", { name: /^عرض الطلب/ })).not.toBeInTheDocument();
  });

  it("adds the variants of a product separately", async () => {
    const cake = onMenu("dubai-cake-12");
    const donut = onMenu("donut-lotus");
    const user = userEvent.setup();
    render(<App />);
    await user.click(button(`أضف ${cake.name}`));
    await user.click(button(`أضف ${donut.name}`));

    expect(button(/^عرض الطلب/)).toHaveTextContent(`${cake.price + donut.price} ₪`);
    expect(screen.getByRole("group", { name: `كمية ${cake.name}` })).toHaveTextContent("1");
    expect(button(`أضف ${onMenu("dubai-cake-8").name}`)).toBeInTheDocument();
    expect(button(`أضف ${onMenu("donut-kinder").name}`)).toBeInTheDocument();
  });

  it("does not show a total of 0 for an order without prices", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(button(`أضف ${onMenu("cake-large").name}`));
    expect(button(/^عرض الطلب/)).toHaveTextContent("السعر عند الطلب");
  });

  it("shows only the products that match the search", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole("searchbox", { name: "ابحث في القائمة" }), americano.name);
    expect(button(`أضف ${onMenu("iced-americano").name}`)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: `أضف ${mocha.name}` })).not.toBeInTheDocument();
    expect(screen.getByText("عدد الأصناف: 2")).toBeInTheDocument();
  });

  it("offers to clear a search without results", async () => {
    const user = userEvent.setup();
    render(<App />);
    const search = screen.getByRole("searchbox", { name: "ابحث في القائمة" });
    await user.type(search, "بيتزا");
    expect(screen.getByText("لا يوجد صنف بهذا الاسم.")).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();

    await user.click(button("امسح البحث"));
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
    expect(button(`أضف ${mocha.name}`)).toBeInTheDocument();
  });
});

describe("the order", () => {
  it("asks for a name before sending", async () => {
    const { user, dialog } = await openOrder();
    const name = dialog.getByLabelText("الاسم");
    await user.type(name, "   ");
    const atFocus = descriptionAtFocus(name);
    await user.click(dialog.getByRole("button", { name: "أرسل الطلب عبر واتساب" }));

    expect(open).not.toHaveBeenCalled();
    expect(name).toHaveFocus();
    expect(name).toBeInvalid();
    expect(atFocus()).toBe("اكتب اسمك لنعرف لمن الطلب.");
    expect(name).toHaveAccessibleDescription("اكتب اسمك لنعرف لمن الطلب.");

    await user.type(name, "سارة");
    expect(name).toBeValid();
  });

  it("asks how the customer gets the order, without a default", async () => {
    const { user, dialog } = await openOrder();
    const group = dialog.getByRole("group", { name: "طريقة الاستلام" });
    const delivery = within(group).getByRole("radio", { name: "توصيل" });
    const pickup = within(group).getByRole("radio", { name: "استلام شخصي" });
    expect(delivery).not.toBeChecked();
    expect(pickup).not.toBeChecked();

    await user.type(dialog.getByLabelText("الاسم"), "سارة");
    const atFocus = descriptionAtFocus(delivery);
    await user.click(dialog.getByRole("button", { name: "أرسل الطلب عبر واتساب" }));
    expect(open).not.toHaveBeenCalled();
    expect(delivery).toHaveFocus();
    expect(atFocus()).toBe("اختر طريقة الاستلام: توصيل أو استلام شخصي.");

    await user.click(pickup);
    expect(delivery).not.toHaveAccessibleDescription();
    await user.click(dialog.getByRole("button", { name: "أرسل الطلب عبر واتساب" }));
    const message = new URL(String(open.mock.calls[0]?.[0])).searchParams.get("text");
    expect(message).toContain("طريقة الاستلام: استلام شخصي");
  });

  it("asks for the address with a delivery", async () => {
    const { user, dialog } = await openOrder();
    const notes = dialog.getByLabelText("ملاحظات");
    expect(notes).toHaveAccessibleDescription("رقم الطاولة أو أي طلب خاص");
    await user.click(dialog.getByRole("radio", { name: "توصيل" }));
    expect(notes).toHaveAccessibleDescription("عنوان التوصيل وأي طلب خاص");
  });

  it("opens WhatsApp with the order, and keeps the order", async () => {
    const { dialog } = await sendOrder();

    expect(open).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining(`https://wa.me/${shopPhone.slice(1)}?text=`),
      "_blank",
      "noopener",
    );
    const url = String(open.mock.calls[0]?.[0]);
    const message = new URL(url).searchParams.get("text");
    expect(message).toContain("سارة");
    expect(message).toContain("طريقة الاستلام: توصيل");
    expect(message).toContain(americano.name);

    expect(dialog.getByRole("status")).toHaveTextContent("افتح واتساب واضغط إرسال ليصلنا طلبك.");
    expect(dialog.getByRole("link", { name: "فتح واتساب مرة أخرى" })).toHaveAttribute("href", url);
    expect(dialog.getByRole("group", { name: `كمية ${americano.name}` })).toHaveTextContent("1");
  });

  it("goes back to the form when the order changes after sending", async () => {
    const { user, dialog } = await sendOrder();
    await user.click(dialog.getByRole("button", { name: `زد ${americano.name}` }));
    expect(dialog.getByLabelText("الاسم")).toHaveValue("سارة");
    expect(dialog.getByRole("status")).toBeEmptyDOMElement();
  });

  it("starts a new order with nothing in it", async () => {
    const { user, dialog } = await sendOrder();
    await user.click(dialog.getByRole("button", { name: "بدء طلب جديد" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^عرض الطلب/ })).not.toBeInTheDocument();

    await user.click(button(`أضف ${mocha.name}`));
    await user.click(button(/^عرض الطلب/));
    expect(screen.getByLabelText("الاسم")).toHaveValue("");
    expect(screen.getByRole("radio", { name: "توصيل" })).not.toBeChecked();
  });

  it("keeps what was filled in when closed", async () => {
    const { user, dialog } = await openOrder();
    await user.type(dialog.getByLabelText("الاسم"), "سارة");
    await user.click(dialog.getByRole("radio", { name: "استلام شخصي" }));
    await user.type(dialog.getByLabelText("ملاحظات"), "طاولة 4");
    await user.click(dialog.getByRole("button", { name: "إغلاق" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(button(/^عرض الطلب/));
    expect(screen.getByLabelText("الاسم")).toHaveValue("سارة");
    expect(screen.getByRole("radio", { name: "استلام شخصي" })).toBeChecked();
    expect(screen.getByLabelText("ملاحظات")).toHaveValue("طاولة 4");
  });

  it("says so when it is emptied, and keeps the focus inside", async () => {
    const { user, dialog } = await openOrder();
    await user.click(dialog.getByRole("button", { name: "إفراغ الطلب" }));
    expect(dialog.getByText("طلبك فارغ.")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);

    await user.click(dialog.getByRole("button", { name: "تصفح القائمة" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
