import styles from "./Header.module.css";
import { BagIcon, PicturesIcon } from "./Icons";
import { opensDialog } from "./opensDialog";

interface HeaderProps {
  readonly count: number;
  readonly onOpenPictures: () => void;
  readonly onOpenOrder: () => void;
}

export function Header({ count, onOpenPictures, onOpenOrder }: HeaderProps) {
  return (
    <header className={styles.header}>
      <button type="button" className={styles.pictures} onClick={opensDialog(onOpenPictures)}>
        <PicturesIcon />
        صور القائمة
      </button>
      <h1>
        <img src="/logo.webp" alt="قائمة Villanova" width="72" height="72" />
      </h1>
      <button
        type="button"
        className={styles.order}
        aria-label={`طلبك، العدد ${count}`}
        onClick={opensDialog(onOpenOrder)}
      >
        <BagIcon />
        {count > 0 && <span className={styles.badge}>{count}</span>}
      </button>
    </header>
  );
}
