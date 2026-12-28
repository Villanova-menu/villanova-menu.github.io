import { type Product, type Section, type Variant, variantName } from "./menu";
import { menu } from "./menuData";

const names = menu.flatMap((page) =>
  page.sections.flatMap((section) => section.products.map(({ name }) => name)),
);
const sharedNames = new Set(names.filter((name, index) => names.indexOf(name) !== index));

/** For screen readers, which read a button without its surroundings: tells apart products of the same name. */
export function spokenName(section: Section, product: Product, variant: Variant): string {
  const name = variantName(product, variant);
  return sharedNames.has(product.name) ? `${name}، ${section.title}` : name;
}
