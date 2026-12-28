import { describe, expect, it } from "vitest";
import {
  type Cart,
  cartReducer,
  emptyCart,
  maxQuantity,
  parseCart,
  summarizeCart,
} from "../../../domain/cart";
import { sampleMenu } from "./sampleMenu";

const set = (cart: Cart, variantId: string, quantity: number) =>
  cartReducer(cart, { type: "set", variantId, quantity });

describe("cartReducer", () => {
  it("adds and changes a quantity, keeping the order added", () => {
    const cart = set(set(set(emptyCart, "xl", 1), "cheesecake", 2), "xl", 3);
    expect(Object.entries(cart)).toEqual([
      ["xl", 3],
      ["cheesecake", 2],
    ]);
  });

  it("does not change the cart it is given", () => {
    const cart = Object.freeze({ xl: 1 });
    expect(set(cart, "xl", 2)).toEqual({ xl: 2 });
    expect(set(cart, "xl", 0)).toEqual({});
    expect(cart).toEqual({ xl: 1 });
  });

  it.each([
    [maxQuantity + 1, { xl: maxQuantity }],
    [2.9, { xl: 2 }],
    [0, {}],
    [0.5, {}],
    [-3, {}],
  ])("clamps %d", (quantity, expected) => {
    expect(set({ xl: 1 }, "xl", quantity)).toEqual(expected);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    "ignores %d",
    (quantity) => {
      const cart = { xl: 1 };
      expect(set(cart, "xl", quantity)).toBe(cart);
    },
  );

  it("returns the same cart when nothing changes", () => {
    const cart = { xl: maxQuantity };
    expect(set(cart, "xl", maxQuantity + 5)).toBe(cart);
    expect(set(cart, "cheesecake", 0)).toBe(cart);
    expect(set(cart, "constructor", 0)).toBe(cart);
    expect(cartReducer(emptyCart, { type: "clear" })).toBe(emptyCart);
  });

  it("clears", () => {
    expect(cartReducer({ xl: 1, cheesecake: 2 }, { type: "clear" })).toEqual({});
  });
});

describe("parseCart", () => {
  it("restores a saved cart in its order", () => {
    const saved = { xl: 1, cheesecake: maxQuantity };
    expect(Object.entries(parseCart(saved, sampleMenu))).toEqual(Object.entries(saved));
  });

  it.each([null, undefined, 5, "xl", true, [], ["xl"], [["xl", 1]]])(
    "reads %j as an empty cart",
    (saved) => {
      expect(parseCart(saved, sampleMenu)).toEqual({});
    },
  );

  it("drops bad quantities", () => {
    const saved = {
      cheesecake: 0,
      "dubai-8": -1,
      "dubai-12": 1.5,
      "donut-kinder": "2",
      "donut-lotus": null,
      "cake-small": maxQuantity + 1,
      "iced-latte": Number.NaN,
      xl: 2,
    };
    expect(parseCart(saved, sampleMenu)).toEqual({ xl: 2 });
  });

  it("drops what is not on the menu, inherited names included", () => {
    const saved: unknown = JSON.parse('{"gone":1,"__proto__":{"xl":3},"constructor":1,"dubai":1}');
    const cart = parseCart(saved, sampleMenu);
    expect(Object.keys(cart)).toEqual([]);
    expect(cart.xl).toBeUndefined();
  });

  it("ignores inherited quantities", () => {
    expect(parseCart(Object.create({ xl: 3 }), sampleMenu)).toEqual({});
  });
});

describe("summarizeCart", () => {
  it("lists the lines in menu order and adds them up", () => {
    const summary = summarizeCart({ xl: 2, "dubai-12": 1, cheesecake: 3 }, sampleMenu);
    expect(
      summary.lines.map(({ section, product, variant, quantity }) => [
        section.id,
        product.id,
        variant.id,
        quantity,
      ]),
    ).toEqual([
      ["featured", "cheesecake", "cheesecake", 3],
      ["featured", "dubai", "dubai-12", 1],
      ["cold-drinks", "xl", "xl", 2],
    ]);
    expect(summary).toMatchObject({ count: 6, total: 40, hasUnpriced: false });
  });

  it("counts unpriced lines but leaves them out of the total", () => {
    expect(summarizeCart({ "cake-small": 2, xl: 1 }, sampleMenu)).toMatchObject({
      count: 3,
      total: 5,
      hasUnpriced: true,
    });
  });

  it("is empty for an empty cart", () => {
    expect(summarizeCart(emptyCart, sampleMenu)).toEqual({
      lines: [],
      count: 0,
      total: 0,
      hasUnpriced: false,
    });
  });
});
