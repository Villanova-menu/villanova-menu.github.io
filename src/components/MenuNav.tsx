import { type Ref, useEffect, useRef } from "react";
import type { Menu } from "../domain/menu";
import styles from "./MenuNav.module.css";

interface MenuNavProps {
  readonly navRef: Ref<HTMLElement>;
  readonly menu: Menu;
  readonly activeSectionId: string | undefined;
  readonly onJump: (sectionId: string) => void;
}

export function MenuNav({ navRef, menu, activeSectionId, onJump }: MenuNavProps) {
  const chipsRef = useRef<HTMLUListElement>(null);
  const activePage =
    menu.find((page) => page.sections.some(({ id }) => id === activeSectionId)) ?? menu[0];

  useEffect(() => {
    const chips = chipsRef.current;
    const active = chips?.querySelector(`[href="#${activeSectionId}"]`);
    if (!chips || !active) return;
    // scrollIntoView would also scroll the page, and fight the reader over it.
    const box = chips.getBoundingClientRect();
    const chip = active.getBoundingClientRect();
    chips.scrollBy({ left: chip.left + chip.width / 2 - (box.left + box.width / 2) });
  }, [activeSectionId]);

  return (
    <nav ref={navRef} tabIndex={-1} className={styles.nav} aria-label="أقسام القائمة">
      <ul className={styles.pages}>
        {menu.map((page) => (
          <li key={page.id}>
            <a
              href={`#${page.sections[0]?.id}`}
              onClick={() => page.sections[0] && onJump(page.sections[0].id)}
              className={styles.page}
              aria-current={page === activePage ? "true" : undefined}
            >
              {page.title}
            </a>
          </li>
        ))}
      </ul>
      <ul key={activePage?.id} ref={chipsRef} className={styles.chips}>
        {activePage?.sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              onClick={() => onJump(section.id)}
              className={styles.chip}
              aria-current={section.id === activeSectionId ? "true" : undefined}
            >
              <bdi className={styles.pill}>{section.title}</bdi>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
