import { type SubmitEvent, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type Customer, handovers } from "../domain/order";
import { Button } from "./Button";
import styles from "./OrderForm.module.css";

/** What the customer has filled in so far. How they get the order has no default, so nobody sends the wrong one. */
export interface CustomerDraft extends Omit<Customer, "handover"> {
  readonly handover: Customer["handover"] | null;
}

interface OrderFormProps {
  readonly customer: CustomerDraft;
  readonly onChange: (customer: CustomerDraft) => void;
  readonly onSubmit: (customer: Customer) => void;
}

export function OrderForm({ customer, onChange, onSubmit }: OrderFormProps) {
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const firstHandoverRef = useRef<HTMLInputElement>(null);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const { name, handover, notes } = customer;
  const isNameMissing = name.trim() === "";
  const showsNameError = wasSubmitted && isNameMissing;
  const showsHandoverError = wasSubmitted && handover === null;

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    // At once, so that the error is there for a screen reader when the focus arrives.
    flushSync(() => setWasSubmitted(true));
    if (isNameMissing) nameRef.current?.focus();
    else if (handover === null) firstHandoverRef.current?.focus();
    else onSubmit({ name, handover, notes });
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
          aria-invalid={showsNameError}
          aria-describedby={showsNameError ? `${id}-name-error` : undefined}
          value={name}
          onChange={(event) => onChange({ ...customer, name: event.target.value })}
        />
        {showsNameError && (
          <p id={`${id}-name-error`} className={styles.error}>
            اكتب اسمك لنعرف لمن الطلب.
          </p>
        )}
      </div>
      <fieldset className={styles.handover}>
        <legend>طريقة الاستلام</legend>
        <div className={styles.options}>
          {handovers.map((option, index) => (
            <label key={option.id} className={styles.option} data-invalid={showsHandoverError}>
              <input
                ref={index === 0 ? firstHandoverRef : undefined}
                type="radio"
                name={`${id}-handover`}
                required
                aria-describedby={showsHandoverError ? `${id}-handover-error` : undefined}
                checked={handover === option.id}
                onChange={() => onChange({ ...customer, handover: option.id })}
              />
              {option.label}
            </label>
          ))}
        </div>
        {showsHandoverError && (
          <p id={`${id}-handover-error`} className={styles.error}>
            اختر طريقة الاستلام: توصيل أو استلام شخصي.
          </p>
        )}
      </fieldset>
      <div className={styles.field}>
        <label htmlFor={`${id}-notes`}>ملاحظات</label>
        <textarea
          id={`${id}-notes`}
          rows={2}
          maxLength={300}
          aria-describedby={`${id}-hint`}
          value={notes}
          onChange={(event) => onChange({ ...customer, notes: event.target.value })}
        />
        <p id={`${id}-hint`} className={styles.hint}>
          {handover === "delivery" ? "عنوان التوصيل وأي طلب خاص" : "رقم الطاولة أو أي طلب خاص"}
        </p>
      </div>
      <Button type="submit">أرسل الطلب عبر واتساب</Button>
    </form>
  );
}
