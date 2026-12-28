import { useRef } from "react";
import { maxQuantity } from "../domain/cart";
import { MinusIcon, PlusIcon } from "./Icons";
import styles from "./QuantityStepper.module.css";

interface QuantityStepperProps {
  readonly name: string;
  readonly quantity: number;
  readonly onChange: (quantity: number) => void;
}

/** A single + button until there is something to count. */
export function QuantityStepper({ name, quantity, onChange }: QuantityStepperProps) {
  const decreaseRef = useRef<HTMLButtonElement>(null);
  const increaseRef = useRef<HTMLButtonElement>(null);
  const isEmpty = quantity === 0;

  // The button that was pressed may be about to go, so the focus moves to the other one first.
  function decrease() {
    if (quantity === 1) increaseRef.current?.focus();
    onChange(quantity - 1);
  }

  function increase() {
    if (quantity + 1 === maxQuantity) decreaseRef.current?.focus();
    onChange(quantity + 1);
  }

  const increaseButton = (
    <button
      key="increase"
      ref={increaseRef}
      type="button"
      className={styles.increase}
      aria-label={`${isEmpty ? "أضف" : "زد"} ${name}`}
      disabled={quantity >= maxQuantity}
      onClick={increase}
    >
      <span className={styles.face}>
        <PlusIcon />
      </span>
    </button>
  );

  return (
    <div
      className={styles.stepper}
      {...(isEmpty ? {} : { role: "group", "aria-label": `كمية ${name}` })}
    >
      {!isEmpty && (
        <>
          <button
            ref={decreaseRef}
            type="button"
            className={styles.decrease}
            aria-label={`أنقص ${name}`}
            onClick={decrease}
          >
            <span className={styles.face}>
              <MinusIcon />
            </span>
          </button>
          <span className={styles.quantity} aria-live="polite">
            {quantity}
          </span>
        </>
      )}
      {increaseButton}
    </div>
  );
}
