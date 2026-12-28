import type { MouseEvent } from "react";

/**
 * For a button that opens a dialog. Closing gives the focus back to what had it before, but Safari
 * does not focus the button that is pressed.
 */
export function opensDialog(open: () => void) {
  return (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus({ preventScroll: true });
    open();
  };
}
