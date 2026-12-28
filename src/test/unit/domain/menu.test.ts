import { describe, expect, it } from "vitest";
import { formatPrice } from "../../../domain/format";
import { type Product, variantName } from "../../../domain/menu";

describe("formatPrice", () => {
  it("writes shekels in Latin digits", () => {
    expect(formatPrice(12)).toBe("12 ₪");
  });

  it("says when the shop sets the price", () => {
    expect(formatPrice(null)).toBe("السعر عند الطلب");
  });
});

describe("variantName", () => {
  const single = { id: "a", label: null, price: 8 };
  const names = (product: Product) =>
    product.variants.map((variant) => variantName(product, variant));

  it("is the product name for a single variant", () => {
    expect(names({ id: "a", name: "كيمو كيك", variants: [single] })).toEqual(["كيمو كيك"]);
  });

  it("adds the label, or else the price", () => {
    const labelled = { id: "b", label: "لوتس", price: 5 };
    expect(names({ id: "p", name: "دونات", variants: [single, labelled] })).toEqual([
      "دونات 8 ₪",
      "دونات لوتس",
    ]);
  });
});
