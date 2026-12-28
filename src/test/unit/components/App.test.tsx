import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../../../components/App";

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

/** Renders the menu with one americano (9 ₪) in the order, and the order open. */
async function openOrder() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button("أضف امريكانو"));
  await user.click(button(/^عرض الطلب/));
  return { user, dialog: within(screen.getByRole("dialog", { name: "طلبك" })) };
}

async function sendOrder() {
  const order = await openOrder();
  await order.user.type(order.dialog.getByLabelText("الاسم"), "سارة");
  await order.user.click(order.dialog.getByRole("button", { name: "أرسل الطلب عبر واتساب" }));
  return order;
}

describe("the menu", () => {
  it("counts what is added and removed in the order bar", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByRole("button", { name: /^عرض الطلب/ })).not.toBeInTheDocument();

    await user.click(button("أضف امريكانو"));
    await user.click(button("زد امريكانو"));
    expect(button(/^عرض الطلب/)).toHaveTextContent("18 ₪");

    await user.click(button("أنقص امريكانو"));
    expect(button(/^عرض الطلب/)).toHaveTextContent("9 ₪");

    await user.click(button("أنقص امريكانو"));
    expect(screen.queryByRole("button", { name: /^عرض الطلب/ })).not.toBeInTheDocument();
  });

  it("adds the variants of a product separately", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(button("أضف كيكة دبي 12 ₪"));
    await user.click(button("أضف دونات لوتس"));

    expect(button(/^عرض الطلب/)).toHaveTextContent("17 ₪");
    expect(screen.getByRole("group", { name: "كمية كيكة دبي 12 ₪" })).toHaveTextContent("1");
    expect(button("أضف كيكة دبي 8 ₪")).toBeInTheDocument();
    expect(button("أضف دونات كيندر")).toBeInTheDocument();
  });

  it("does not show a total of 0 for an order without prices", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(button("أضف حجم كبير"));
    expect(button(/^عرض الطلب/)).toHaveTextContent("السعر عند الطلب");
  });

  it("shows only the products that match the search", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole("searchbox", { name: "ابحث في القائمة" }), "امريكانو");
    expect(button("أضف ايس امريكانو")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "أضف موكا" })).not.toBeInTheDocument();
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
    expect(button("أضف موكا")).toBeInTheDocument();
  });
});

describe("the order", () => {
  it("asks for a name before sending", async () => {
    const { user, dialog } = await openOrder();
    const name = dialog.getByLabelText("الاسم");
    await user.type(name, "   ");
    await user.click(dialog.getByRole("button", { name: "أرسل الطلب عبر واتساب" }));

    expect(open).not.toHaveBeenCalled();
    expect(name).toHaveFocus();
    expect(name).toBeInvalid();
    expect(name).toHaveAccessibleDescription("اكتب اسمك لنعرف لمن الطلب.");

    await user.type(name, "سارة");
    expect(name).toBeValid();
  });

  it("opens WhatsApp with the order, and keeps the order", async () => {
    const { dialog } = await sendOrder();

    expect(open).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/^https:\/\/wa\.me\/970598349071\?text=/),
      "_blank",
      "noopener",
    );
    const url = String(open.mock.calls[0]?.[0]);
    const message = new URL(url).searchParams.get("text");
    expect(message).toContain("سارة");
    expect(message).toContain("امريكانو");

    expect(dialog.getByRole("status")).toHaveTextContent("افتح واتساب واضغط إرسال ليصلنا طلبك.");
    expect(dialog.getByRole("link", { name: "فتح واتساب مرة أخرى" })).toHaveAttribute("href", url);
    expect(dialog.getByRole("group", { name: "كمية امريكانو" })).toHaveTextContent("1");
  });

  it("goes back to the form when the order changes after sending", async () => {
    const { user, dialog } = await sendOrder();
    await user.click(dialog.getByRole("button", { name: "زد امريكانو" }));
    expect(dialog.getByLabelText("الاسم")).toHaveValue("سارة");
    expect(dialog.getByRole("status")).toBeEmptyDOMElement();
  });

  it("starts a new order with nothing in it", async () => {
    const { user, dialog } = await sendOrder();
    await user.click(dialog.getByRole("button", { name: "بدء طلب جديد" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^عرض الطلب/ })).not.toBeInTheDocument();

    await user.click(button("أضف موكا"));
    await user.click(button(/^عرض الطلب/));
    expect(screen.getByLabelText("الاسم")).toHaveValue("");
  });

  it("keeps the name and notes when closed", async () => {
    const { user, dialog } = await openOrder();
    await user.type(dialog.getByLabelText("الاسم"), "سارة");
    await user.type(dialog.getByLabelText("ملاحظات"), "طاولة 4");
    await user.click(dialog.getByRole("button", { name: "إغلاق" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(button(/^عرض الطلب/));
    expect(screen.getByLabelText("الاسم")).toHaveValue("سارة");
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
