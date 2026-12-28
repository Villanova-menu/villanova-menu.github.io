import { expect, it } from "vitest";
import { menu } from "../../../domain/menuData";
import { spokenName } from "../../../domain/spokenName";

const spoken = menu.flatMap((page) =>
  page.sections.flatMap((section) =>
    section.products.flatMap((product) =>
      product.variants.map((variant) => spokenName(section, product, variant)),
    ),
  ),
);

it("gives everything on the menu its own name", () => {
  expect(new Set(spoken).size).toBe(spoken.length);
});

it("adds the section only where a name repeats", () => {
  expect(spoken.filter((name) => name.includes("،"))).toEqual([
    "كيكة النسكافيه، مميز",
    "كيكة النسكافيه، الأصناف الرئيسية",
    "سبانيش لاتيه، مشروبات ساخنة",
    "سبانيش لاتيه، مشروبات باردة",
  ]);
});
