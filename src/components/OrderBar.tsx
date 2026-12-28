import type { CartSummary } from "../domain/cart";
import { formatPrice } from "../domain/format";
import styles from "./OrderBar.module.css";
import { opensDialog } from "./opensDialog";

interface OrderBarProps {
  readonly summary: CartSummary;
  readonly onOpen: () => void;
}

export function OrderBar({ summary, onOpen }: OrderBarProps) {
  // A total of 0 means that the shop sets every price in the order.
  const total = formatPrice(summary.total || null);

  return (
    <button type="button" className={styles.bar} onClick={opensDialog(onOpen)}>
      <span>عرض الطلب</span>
      <span className={styles.count}>
        <span className="visually-hidden">العدد </span>
        {summary.count}
      </span>
      <span className={styles.total}>{total}</span>
    </button>
  );
}
