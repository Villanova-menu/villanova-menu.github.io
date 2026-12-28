import type { Cart } from "../domain/cart";
import type { MenuPage } from "../domain/menu";
import styles from "./MenuPageView.module.css";
import { Ornament } from "./Ornament";
import { SectionCard } from "./SectionCard";

interface MenuPageViewProps {
  readonly page: MenuPage;
  readonly cart: Cart;
  readonly onQuantityChange: (variantId: string, quantity: number) => void;
}

export function MenuPageView({ page, cart, onQuantityChange }: MenuPageViewProps) {
  return (
    <div className={styles.page}>
      <h2 className={styles.title}>{page.title}</h2>
      <Ornament />
      <div className={styles.sections}>
        {page.sections.map((section) => (
          <SectionCard
            key={section.id}
            section={section}
            cart={cart}
            onQuantityChange={onQuantityChange}
          />
        ))}
      </div>
    </div>
  );
}
