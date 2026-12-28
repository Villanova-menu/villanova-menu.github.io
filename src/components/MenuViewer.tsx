import { lazy, Suspense } from "react";
import { Button } from "./Button";
import { Dialog, type FocusFallbacks } from "./Dialog";
import styles from "./MenuViewer.module.css";
import type { MenuPicture } from "./menuPictures";

interface MenuViewerProps {
  readonly pictures: readonly MenuPicture[];
  readonly open: boolean;
  readonly fallbackFocusRefs: FocusFallbacks;
  readonly onClose: () => void;
}

const MenuSlider = lazy(() => import("./MenuSlider").catch(() => ({ default: LoadError })));

export function MenuViewer({ pictures, open, fallbackFocusRefs, onClose }: MenuViewerProps) {
  return (
    <Dialog
      open={open}
      title="صور القائمة"
      className={styles.dialog}
      fallbackFocusRefs={fallbackFocusRefs}
      onClose={onClose}
    >
      <Suspense fallback={<p className={styles.message}>جارٍ فتح الصور…</p>}>
        <MenuSlider pictures={pictures} />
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
