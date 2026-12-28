import { describe, expect, it } from "vitest";
import { menu } from "../../../domain/menuData";

const sections = menu.flatMap((page) => page.sections);
const products = sections.flatMap((section) => section.products);
const variants = products.flatMap((product) => product.variants);

describe("menu", () => {
  it.each([
    ["page", menu],
    ["section", sections],
    ["product", products],
    ["variant", variants],
  ])("has unique %s ids", (_, items) => {
    const ids = items.map(({ id }) => id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  it("has a price for everything but what the shop prices on request", () => {
    const wrong = variants.filter(({ price }) => price !== null && !(price > 0));
    expect(wrong).toEqual([]);
  });
});
