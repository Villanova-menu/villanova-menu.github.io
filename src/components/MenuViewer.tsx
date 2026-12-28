import { lazy, type RefObject, Suspense } from "react";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import styles from "./MenuViewer.module.css";
import type { MenuPicture } from "./menuPictures";

interface MenuViewerProps {
  readonly pictures: readonly MenuPicture[];
  /** The id of the picture to open at, or null while closed. */
  readonly openId: string | null;
  readonly fallbackFocusRef: RefObject<HTMLElement | null>;
  readonly onClose: () => void;
}

const MenuSlider = lazy(() => import("./MenuSlider").catch(() => ({ default: LoadError })));

export function MenuViewer({ pictures, openId, fallbackFocusRef, onClose }: MenuViewerProps) {
  const startIndex = pictures.findIndex(({ id }) => id === openId);

  return (
    <Dialog
      open={openId !== null}
      title="صور القائمة"
      className={styles.dialog}
      fallbackFocusRef={fallbackFocusRef}
      onClose={onClose}
    >
      <Suspense fallback={<p className={styles.message}>جارٍ فتح الصور…</p>}>
        <MenuSlider pictures={pictures} startIndex={Math.max(startIndex, 0)} />
      </Suspense>
    </Dialog>
  );
}

function LoadError() {
  return (
    <div className={styles.message} role="alert">
      <p>تعذر فتح الصور. تحقق من اتصالك بالإنترنت.</p>
      <Button onClick={() => window.location.reload()}>أعد تحميل الصفحة</Button>
    </div>
  );
}
