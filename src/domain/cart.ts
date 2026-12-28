import type { Menu, Product, Section, Variant } from "./menu";

/** How many of each variant, by variant id, in the order they were added. */
export type Cart = Readonly<Record<string, number>>;

export type CartAction =
  | { readonly type: "set"; readonly variantId: string; readonly quantity: number }
  | { readonly type: "clear" };

export interface CartLine {
  readonly section: Section;
  readonly product: Product;
  readonly variant: Variant;
  readonly quantity: number;
}

export interface CartSummary {
  /** In menu order. */
  readonly lines: readonly CartLine[];
  readonly count: number;
  /** In shekels, without the lines whose price the shop sets on request. */
  readonly total: number;
  readonly hasUnpriced: boolean;
}

export const emptyCart: Cart = {};
export const maxQuantity = 99;

export function cartReducer(cart: Cart, action: CartAction): Cart {
  switch (action.type) {
    case "set":
      return setQuantity(cart, action.variantId, action.quantity);
    case "clear":
      return Object.keys(cart).length === 0 ? cart : emptyCart;
  }
}

/** Reads a saved cart, dropping whatever is not on the menu any more. */
export function parseCart(saved: unknown, menu: Menu): Cart {
  if (typeof saved !== "object" || saved === null) return emptyCart;
  const variantIds = new Set(menuItems(menu).map(({ variant }) => variant.id));
  return Object.fromEntries(
    Object.entries(saved).filter(([id, quantity]) => variantIds.has(id) && isQuantity(quantity)),
  );
}

export function summarizeCart(cart: Cart, menu: Menu): CartSummary {
  const lines = menuItems(menu)
    .map((item) => ({ ...item, quantity: quantityOf(cart, item.variant.id) }))
    .filter(({ quantity }) => quantity > 0);
  return {
    lines,
    count: lines.reduce((sum, { quantity }) => sum + quantity, 0),
    total: lines.reduce((sum, { variant, quantity }) => sum + (variant.price ?? 0) * quantity, 0),
    hasUnpriced: lines.some(({ variant }) => variant.price === null),
  };
}

function setQuantity(cart: Cart, variantId: string, requested: number): Cart {
  if (!Number.isFinite(requested)) return cart;
  const quantity = Math.min(Math.max(Math.trunc(requested), 0), maxQuantity);
  if (quantity === quantityOf(cart, variantId)) return cart;
  if (quantity > 0) return { ...cart, [variantId]: quantity };
  return Object.fromEntries(Object.entries(cart).filter(([id]) => id !== variantId));
}

/** Own entries only, so that an id such as "constructor" finds nothing. */
function quantityOf(cart: Cart, variantId: string): number {
  return Object.hasOwn(cart, variantId) ? (cart[variantId] ?? 0) : 0;
}

function isQuantity(value: unknown): boolean {
  return Number.isInteger(value) && Number(value) >= 1 && Number(value) <= maxQuantity;
}

/** Every variant with its product and section, in menu order. */
function menuItems(menu: Menu): Omit<CartLine, "quantity">[] {
  return menu.flatMap((page) =>
    page.sections.flatMap((section) =>
      section.products.flatMap((product) =>
        product.variants.map((variant) => ({ section, product, variant })),
      ),
    ),
  );
}
