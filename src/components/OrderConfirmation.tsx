import { useEffect, useRef } from "react";
import { Button } from "./Button";
import styles from "./OrderConfirmation.module.css";

interface OrderConfirmationProps {
  readonly orderUrl: string;
  readonly onEdit: () => void;
  readonly onStartNew: () => void;
}

/** The order only reaches the shop once the customer presses send in WhatsApp. */
export function OrderConfirmation({ orderUrl, onEdit, onStartNew }: OrderConfirmationProps) {
  const ref = useRef<HTMLDivElement>(null);

  // The submit button, which had the focus, is gone.
  useEffect(() => ref.current?.focus(), []);

  return (
    <div ref={ref} tabIndex={-1} className={styles.confirmation}>
      <p className={styles.message}>افتح واتساب واضغط إرسال ليصلنا طلبك.</p>
      {/* In this tab, since the browser may have blocked the new one. */}
      <a href={orderUrl} className={styles.link}>
        فتح واتساب مرة أخرى
      </a>
      <Button look="quiet" onClick={onEdit}>
        تعديل الطلب
      </Button>
      <Button look="quiet" onClick={onStartNew}>
        بدء طلب جديد
      </Button>
    </div>
  );
}
