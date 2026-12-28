import { useRef, useState } from "react";
import type { Cart } from "../domain/cart";
import { formatPrice } from "../domain/format";
import type { Customer } from "../domain/order";
import { orderChannel } from "../domain/shop";
import type { CartControls } from "../hooks/useCart";
import { Button } from "./Button";
import { Dialog, type FocusFallbacks } from "./Dialog";
import { OrderConfirmation } from "./OrderConfirmation";
import styles from "./OrderDialog.module.css";
import { type CustomerDraft, OrderForm } from "./OrderForm";
import { OrderLines } from "./OrderLines";

interface OrderDialogProps {
  readonly open: boolean;
  readonly controls: CartControls;
  readonly fallbackFocusRefs: FocusFallbacks;
  readonly onClose: () => void;
}

interface SentOrder {
  readonly cart: Cart;
  readonly url: string;
}

const noCustomer: CustomerDraft = { name: "", handover: null, notes: "" };

export function OrderDialog({ open, controls, fallbackFocusRefs, onClose }: OrderDialogProps) {
  const { cart, summary } = controls;
  const contentRef = useRef<HTMLDivElement>(null);
  const [customer, setCustomer] = useState(noCustomer);
  const [lastSent, setLastSent] = useState<SentOrder>();
  const isEmpty = summary.count === 0;
  // Any change makes another cart, and so an order that has not been sent.
  const sent = !isEmpty && lastSent?.cart === cart ? lastSent : undefined;

  function changeQuantity(variantId: string, quantity: number) {
    if (quantity === 0) keepFocus();
    controls.setQuantity(variantId, quantity);
  }

  function empty() {
    keepFocus();
    controls.clear();
  }

  /** For when the pressed button is about to go. */
  function keepFocus() {
    contentRef.current?.focus({ preventScroll: true });
  }

  function send(completed: Customer) {
    const url = orderChannel.orderUrl({ customer: completed, summary });
    window.open(url, "_blank", "noopener");
    setLastSent({ cart, url });
  }

  function edit() {
    keepFocus();
    setLastSent(undefined);
  }

  function startNew() {
    controls.clear();
    setCustomer(noCustomer);
    onClose();
  }

  return (
    <Dialog
      open={open}
      title="طلبك"
      className={styles.dialog}
      fallbackFocusRefs={fallbackFocusRefs}
      onClose={onClose}
    >
      <div ref={contentRef} tabIndex={-1} className={styles.content}>
        {isEmpty ? (
          <div className={styles.empty}>
            <p>طلبك فارغ.</p>
            <Button onClick={onClose}>تصفح القائمة</Button>
          </div>
        ) : (
          <>
            <OrderLines lines={summary.lines} onQuantityChange={changeQuantity} />
            <div className={styles.summary}>
              <button type="button" className={styles.clear} onClick={empty}>
                إفراغ الطلب
              </button>
              <p className={styles.total}>
                المجموع: <span>{formatPrice(summary.total || null)}</span>
              </p>
            </div>
            {summary.hasUnpriced && (
              <p className={styles.note}>المجموع لا يشمل الأصناف التي سعرها عند الطلب.</p>
            )}
            {!sent && <OrderForm customer={customer} onChange={setCustomer} onSubmit={send} />}
          </>
        )}
        {/* Always there, because screen readers only announce what changes inside it. */}
        <div role="status">
          {sent && <OrderConfirmation orderUrl={sent.url} onEdit={edit} onStartNew={startNew} />}
        </div>
      </div>
    </Dialog>
  );
}
