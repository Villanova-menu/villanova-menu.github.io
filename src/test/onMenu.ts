import { menu } from "../domain/menuData";
import { spokenName } from "../domain/spokenName";

/** What the menu says now, so that a new name or price does not break the tests. */
export function onMenu(variantId: string): { readonly name: string; readonly price: number } {
  for (const page of menu)
    for (const section of page.sections)
      for (const product of section.products)
        for (const variant of product.variants)
          if (variant.id === variantId)
            return { name: spokenName(section, product, variant), price: variant.price ?? 0 };
  throw new Error(`"${variantId}" is not on the menu any more. Use another product in this test.`);
}
