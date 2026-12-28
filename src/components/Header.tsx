import type { Ref } from "react";
import styles from "./Header.module.css";
import { BagIcon, PicturesIcon } from "./Icons";

interface HeaderProps {
  readonly count: number;
  readonly orderButtonRef: Ref<HTMLButtonElement>;
  readonly onOpenPictures: () => void;
  readonly onOpenOrder: () => void;
}

export function Header({ count, orderButtonRef, onOpenPictures, onOpenOrder }: HeaderProps) {
  return (
    <header className={styles.header}>
      <button type="button" className={styles.pictures} onClick={onOpenPictures}>
        <PicturesIcon />
        صور القائمة
      </button>
      <h1>
        <img src="/logo.webp" alt="قائمة Villanova" width="72" height="72" />
      </h1>
      <button
        ref={orderButtonRef}
        type="button"
        className={styles.order}
        aria-label={`طلبك، العدد ${count}`}
        onClick={onOpenOrder}
      >
        <BagIcon />
        {count > 0 && <span className={styles.badge}>{count}</span>}
      </button>
    </header>
  );
}
