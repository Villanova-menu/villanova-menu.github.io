import type { CartLine } from "../domain/cart";
import { formatPrice } from "../domain/format";
import { variantName } from "../domain/menu";
import { spokenName } from "../domain/spokenName";
import styles from "./OrderLines.module.css";
import { QuantityStepper } from "./QuantityStepper";

interface OrderLinesProps {
  readonly lines: readonly CartLine[];
  readonly onQuantityChange: (variantId: string, quantity: number) => void;
}

export function OrderLines({ lines, onQuantityChange }: OrderLinesProps) {
  return (
    <ul>
      {lines.map(({ section, product, variant, quantity }) => (
        <li key={variant.id} className={styles.line}>
          <div className={styles.text}>
            <bdi className={styles.name}>{variantName(product, variant)}</bdi>
            <p className={styles.details}>
              <span className={styles.price}>
                {formatPrice(variant.price === null ? null : variant.price * quantity)}
              </span>
              <bdi>{section.title}</bdi>
            </p>
          </div>
          <QuantityStepper
            name={spokenName(section, product, variant)}
            quantity={quantity}
            onChange={(next) => onQuantityChange(variant.id, next)}
          />
        </li>
      ))}
    </ul>
  );
}
