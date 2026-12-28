import type { ReactNode } from "react";
import styles from "./Button.module.css";

interface ButtonProps {
  readonly look?: "primary" | "quiet";
  readonly type?: "button" | "submit";
  readonly onClick?: () => void;
  readonly children: ReactNode;
}

export function Button({ look = "primary", type = "button", onClick, children }: ButtonProps) {
  return (
    <button type={type} className={styles[look]} onClick={onClick}>
      {children}
    </button>
  );
}
