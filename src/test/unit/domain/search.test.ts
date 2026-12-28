import { describe, expect, it } from "vitest";
import { searchMenu } from "../../../domain/search";
import { sampleMenu } from "./sampleMenu";

const find = (query: string) =>
  searchMenu(sampleMenu, query).flatMap((page) =>
    page.sections.flatMap((section) => section.products.map((product) => product.id)),
  );

describe("searchMenu", () => {
  it.each(["", "   ", "\n\t", "ـ"])("returns the same menu for the blank query %j", (query) => {
    expect(searchMenu(sampleMenu, query)).toBe(sampleMenu);
  });

  it.each([
    ["product name", "تشيز", ["cheesecake"]],
    ["description", "مانجا", ["mojito-tropical"]],
    ["variant label", "لوتس", ["donut"]],
    ["section title", "مميز", ["cheesecake", "dubai", "donut"]],
    ["part of a word", "كيند", ["cheesecake", "donut"]],
  ])("finds by %s", (_, query, expected) => {
    expect(find(query)).toEqual(expected);
  });

  it.each([
    ["hamza on alef", "أيس", ["iced-latte"]],
    ["bare alef", "ايس", ["iced-latte"]],
    ["hamza below alef", "إستوائي", ["mojito-tropical"]],
    ["hamza on yeh", "استوايي", ["mojito-tropical"]],
    ["teh marbuta", "كيكه", ["dubai"]],
    ["alef maksura", "دبى", ["dubai"]],
    ["veh", "فيلانوفا", ["mojito-villanova"]],
    ["diacritics", "مُوهِيتُو مَانجَا", ["mojito-tropical"]],
    ["tatweel", "دونـــات", ["donut"]],
    ["Latin case", "xL", ["xl"]],
    ["extra spaces", "  كيكة   دبي ", ["dubai"]],
  ])("forgives %s", (_, query, expected) => {
    expect(find(query)).toEqual(expected);
  });

  it("needs every word, wherever each one is", () => {
    expect(find("باردة لاتيه")).toEqual(["iced-latte"]);
    expect(find("لوتس مميز")).toEqual(["donut"]);
    expect(find("كيكة موهيتو")).toEqual([]);
  });

  it("drops the sections and pages left empty", () => {
    const result = searchMenu(sampleMenu, "XL");
    expect(result.map((page) => page.id)).toEqual(["drinks"]);
    expect(result[0]?.sections.map((section) => section.id)).toEqual(["cold-drinks"]);
    expect(searchMenu(sampleMenu, "بيتزا")).toEqual([]);
  });

  it("does not change the menu", () => {
    const before = structuredClone(sampleMenu);
    searchMenu(sampleMenu, "XL");
    expect(sampleMenu).toEqual(before);
  });
});
