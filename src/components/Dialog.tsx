import { type ReactNode, type RefObject, useEffect, useId, useLayoutEffect, useRef } from "react";
import styles from "./Dialog.module.css";
import { CloseIcon } from "./Icons";

/** In order of preference. One may be absent, or hidden at some screen sizes. */
export type FocusFallbacks = readonly RefObject<HTMLElement | null>[];

interface DialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly className: string | undefined;
  /** What takes the focus after closing if the button that opened the dialog is gone. It should be in view. */
  readonly fallbackFocusRefs: FocusFallbacks;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

export function Dialog({
  open,
  title,
  className,
  fallbackFocusRefs,
  onClose,
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Before the effects of the children, which may need to measure themselves.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open === open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    return closeOnBackdropPress(dialog);
  }, [open]);

  function handleClose() {
    onClose();
    // The browser gives the focus back to the opener, unless that is gone.
    const focused = document.activeElement;
    if (focused === document.body || dialogRef.current?.contains(focused)) {
      for (const { current } of fallbackFocusRefs) {
        current?.focus({ preventScroll: true });
        if (current && current === document.activeElement) break;
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.dialog} ${className ?? ""}`}
      aria-labelledby={titleId}
      onClose={handleClose}
    >
      {open && (
        <div className={styles.panel}>
          <header className={styles.header}>
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
            <button
              type="button"
              className={styles.close}
              aria-label="إغلاق"
              onClick={() => dialogRef.current?.close()}
            >
              <CloseIcon />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}

/**
 * The panel covers the whole dialog, so only the backdrop has the dialog itself as its target.
 * The press must start there too: selecting text can end outside.
 */
function closeOnBackdropPress(dialog: HTMLDialogElement): () => void {
  let startedOutside = false;
  const onPointerDown = (event: PointerEvent) => {
    startedOutside = event.target === dialog;
  };
  const onClick = (event: MouseEvent) => {
    if (startedOutside && event.target === dialog) dialog.close();
  };
  dialog.addEventListener("pointerdown", onPointerDown);
  dialog.addEventListener("click", onClick);
  return () => {
    dialog.removeEventListener("pointerdown", onPointerDown);
    dialog.removeEventListener("click", onClick);
  };
}
