import { useEffect, useRef } from "react";
import { Button } from "./Button";
import styles from "./OrderConfirmation.module.css";

interface OrderConfirmationProps {
  readonly orderUrl: string;
  readonly onStartNew: () => void;
}

/** The order only reaches the shop once the customer presses send in WhatsApp. */
export function OrderConfirmation({ orderUrl, onStartNew }: OrderConfirmationProps) {
  const ref = useRef<HTMLDivElement>(null);

  // The submit button, which had the focus, is gone.
  useEffect(() => ref.current?.focus(), []);

  return (
    <div ref={ref} tabIndex={-1} className={styles.confirmation}>
      <p className={styles.message}>افتح واتساب واضغط إرسال ليصلنا طلبك.</p>
      <a href={orderUrl} target="_blank" rel="noopener" className={styles.link}>
        فتح واتساب مرة أخرى
      </a>
      <Button look="quiet" onClick={onStartNew}>
        بدء طلب جديد
      </Button>
    </div>
  );
}
