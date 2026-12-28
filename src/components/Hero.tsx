import styles from "./Hero.module.css";
import type { MenuPicture } from "./menuPictures";
import { opensDialog } from "./opensDialog";

interface HeroProps {
  readonly pictures: readonly MenuPicture[];
  readonly onOpenPicture: (id: string) => void;
}

export function Hero({ pictures, onOpenPicture }: HeroProps) {
  return (
    <div className={styles.hero}>
      <div>
        <h2 className={styles.title}>اطلب من القائمة</h2>
        <p>اختر الأصناف ثم أرسل طلبك عبر واتساب.</p>
      </div>
      <ul className={styles.pictures}>
        {pictures.map(({ id, title, thumb, width, height }) => (
          <li key={id}>
            <button
              type="button"
              className={styles.picture}
              aria-label={`صورة القائمة: ${title}`}
              onClick={opensDialog(() => onOpenPicture(id))}
            >
              <img src={thumb} alt="" width={width} height={height} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
