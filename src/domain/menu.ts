import { formatPrice } from "./format";

/** One thing a customer can put in the order. Its id is what a saved cart refers to, so never reuse or rename one. */
export interface Variant {
  readonly id: string;
  /** What tells this variant from the others of its product, or null when its price does. */
  readonly label: string | null;
  /** In shekels, or null when the shop sets it on request. */
  readonly price: number | null;
}

export interface Product {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly variants: readonly [Variant, ...Variant[]];
}

export interface Section {
  readonly id: string;
  readonly title: string;
  readonly products: readonly Product[];
}

/** One printed page of the menu. */
export interface MenuPage {
  readonly id: string;
  readonly title: string;
  readonly sections: readonly Section[];
}

export type Menu = readonly MenuPage[];

/** The name that tells a variant from every other one of its product: "دونات لوتس", "كيكة دبي 12 ₪". */
export function variantName(product: Product, variant: Variant): string {
  if (product.variants.length === 1) return product.name;
  return `${product.name} ${variant.label ?? formatPrice(variant.price)}`;
}
