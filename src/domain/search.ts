import type { Menu, Product, Section } from "./menu";

/** Keeps only the products that match, and the sections and pages that still have one. A blank query keeps everything. */
export function searchMenu(menu: Menu, query: string): Menu {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return menu;

  return menu
    .map((page) => ({
      ...page,
      sections: page.sections
        .map((section) => ({
          ...section,
          products: section.products.filter((product) => matches(section, product, words)),
        }))
        .filter((section) => section.products.length > 0),
    }))
    .filter((page) => page.sections.length > 0);
}

function matches(section: Section, product: Product, words: readonly string[]): boolean {
  const labels = product.variants.map((variant) => variant.label ?? "");
  const text = normalize(
    [product.name, product.description ?? "", ...labels, section.title].join(" "),
  );
  return words.every((word) => text.includes(word));
}

/** Makes the spellings people mix up equal. */
function normalize(text: string): string {
  return (
    text
      // Splits أ إ آ ؤ ئ into their bare letter and a mark, which then goes with the diacritics.
      .normalize("NFKD")
      .replace(/[\p{M}\u0640]/gu, "") // \u0640 is the tatweel
      .replaceAll("ة", "ه")
      .replaceAll("ى", "ي")
      .replaceAll("ڤ", "ف")
      .toLowerCase()
  );
}
