import type { Cart } from "../domain/cart";
import type { Section } from "../domain/menu";
import { ProductRow } from "./ProductRow";
import styles from "./SectionCard.module.css";

interface SectionCardProps {
  readonly section: Section;
  readonly cart: Cart;
  readonly onQuantityChange: (variantId: string, quantity: number) => void;
}

export function SectionCard({ section, cart, onQuantityChange }: SectionCardProps) {
  const titleId = `${section.id}-title`;

  return (
    <section id={section.id} className={styles.card} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.title}>
        <bdi>{section.title}</bdi>
      </h3>
      <ul className={styles.products}>
        {section.products.map((product) => (
          <ProductRow
            key={product.id}
            section={section}
            product={product}
            cart={cart}
            onQuantityChange={onQuantityChange}
          />
        ))}
      </ul>
    </section>
  );
}
