import type { Cart } from "../domain/cart";
import { formatPrice } from "../domain/format";
import type { Product, Section } from "../domain/menu";
import { spokenName } from "../domain/spokenName";
import styles from "./ProductRow.module.css";
import { QuantityStepper } from "./QuantityStepper";

interface ProductRowProps {
  readonly section: Section;
  readonly product: Product;
  readonly cart: Cart;
  readonly onQuantityChange: (variantId: string, quantity: number) => void;
}

export function ProductRow({ section, product, cart, onQuantityChange }: ProductRowProps) {
  const [first, ...others] = product.variants;
  const isOrdered = product.variants.some(({ id }) => (cart[id] ?? 0) > 0);

  if (others.length === 0) {
    return (
      <li className={styles.row} data-ordered={isOrdered}>
        <div className={styles.text}>
          <bdi className={styles.name}>{product.name}</bdi>
          <p className={styles.details}>
            <span className={styles.price}>{formatPrice(first.price)}</span>
            {product.description && (
              <span className={styles.description}>{product.description}</span>
            )}
          </p>
        </div>
        <QuantityStepper
          name={spokenName(section, product, first)}
          quantity={cart[first.id] ?? 0}
          onChange={(quantity) => onQuantityChange(first.id, quantity)}
        />
      </li>
    );
  }

  return (
    <li className={styles.product} data-ordered={isOrdered}>
      <bdi className={styles.name}>{product.name}</bdi>
      {product.description && <p className={styles.details}>{product.description}</p>}
      <ul className={styles.variants}>
        {product.variants.map((variant) => (
          <li key={variant.id} className={styles.variant}>
            <p className={styles.variantText}>
              {variant.label && <bdi>{variant.label}</bdi>}
              <span className={styles.price}>{formatPrice(variant.price)}</span>
            </p>
            <QuantityStepper
              name={spokenName(section, product, variant)}
              quantity={cart[variant.id] ?? 0}
              onChange={(quantity) => onQuantityChange(variant.id, quantity)}
            />
          </li>
        ))}
      </ul>
    </li>
  );
}
