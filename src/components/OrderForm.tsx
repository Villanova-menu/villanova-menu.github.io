import { type SubmitEvent, useId, useRef, useState } from "react";
import type { Customer } from "../domain/order";
import { Button } from "./Button";
import styles from "./OrderForm.module.css";

interface OrderFormProps {
  readonly customer: Customer;
  readonly onChange: (customer: Customer) => void;
  readonly onSubmit: () => void;
}

export function OrderForm({ customer, onChange, onSubmit }: OrderFormProps) {
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const isNameMissing = customer.name.trim() === "";
  const showsError = wasSubmitted && isNameMissing;

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    setWasSubmitted(true);
    if (isNameMissing) nameRef.current?.focus();
    else onSubmit();
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor={`${id}-name`}>الاسم</label>
        <input
          ref={nameRef}
          id={`${id}-name`}
          type="text"
          autoComplete="name"
          maxLength={60}
          required
          aria-invalid={showsError}
          aria-describedby={showsError ? `${id}-error` : undefined}
          value={customer.name}
          onChange={(event) => onChange({ ...customer, name: event.target.value })}
        />
        {showsError && (
          <p id={`${id}-error`} className={styles.error}>
            اكتب اسمك لنعرف لمن الطلب.
          </p>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-notes`}>ملاحظات</label>
        <textarea
          id={`${id}-notes`}
          rows={2}
          maxLength={300}
          aria-describedby={`${id}-hint`}
          value={customer.notes}
          onChange={(event) => onChange({ ...customer, notes: event.target.value })}
        />
        <p id={`${id}-hint`} className={styles.hint}>
          رقم الطاولة أو أي طلب خاص
        </p>
      </div>
      <Button type="submit">أرسل الطلب عبر واتساب</Button>
    </form>
  );
}
