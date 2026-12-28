import { useMemo, useRef, useState } from "react";
import { menu } from "../domain/menuData";
import { searchMenu } from "../domain/search";
import { useActiveSection } from "../hooks/useActiveSection";
import { useCart } from "../hooks/useCart";
import styles from "./App.module.css";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { MenuNav } from "./MenuNav";
import { MenuPageView } from "./MenuPageView";
import { MenuViewer } from "./MenuViewer";
import { menuPictures } from "./menuPictures";
import { OrderBar } from "./OrderBar";
import { OrderDialog } from "./OrderDialog";
import { Ornament } from "./Ornament";
import { SearchField } from "./SearchField";
import { SearchStatus } from "./SearchStatus";

export function App() {
  const controls = useCart(menu);
  const { cart, summary } = controls;
  const navRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [arePicturesOpen, setArePicturesOpen] = useState(false);
  const [query, setQuery] = useState("");
  const visibleMenu = useMemo(() => searchMenu(menu, query), [query]);
  const { activeId, jumpTo } = useActiveSection(
    visibleMenu.flatMap((page) => page.sections.map(({ id }) => id)),
  );

  function search(newQuery: string) {
    setQuery(newQuery);
    // The search can be used from far down the page, but its results start at the top.
    const content = contentRef.current;
    if (content && content.getBoundingClientRect().top < 0) {
      content.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  function clearSearch() {
    setQuery("");
    searchRef.current?.focus();
  }

  return (
    <>
      <Header
        count={summary.count}
        onOpenPictures={() => setArePicturesOpen(true)}
        onOpenOrder={() => setIsOrderOpen(true)}
      />
      <main className={styles.main}>
        <Hero />
        <SearchField inputRef={searchRef} query={query} onChange={search} />
        {visibleMenu.length > 0 && (
          <MenuNav navRef={navRef} menu={visibleMenu} activeSectionId={activeId} onJump={jumpTo} />
        )}
        <div ref={contentRef} className={styles.content}>
          <SearchStatus query={query} results={visibleMenu} onClear={clearSearch} />
          {visibleMenu.map((page) => (
            <MenuPageView
              key={page.id}
              page={page}
              cart={cart}
              onQuantityChange={(id, quantity) => controls.setQuantity(id, quantity)}
            />
          ))}
          <Ornament />
        </div>
      </main>
      {summary.count > 0 && <OrderBar summary={summary} onOpen={() => setIsOrderOpen(true)} />}
      <OrderDialog
        open={isOrderOpen}
        controls={controls}
        fallbackFocusRefs={[navRef, searchRef]}
        onClose={() => setIsOrderOpen(false)}
      />
      <MenuViewer
        pictures={menuPictures}
        open={arePicturesOpen}
        fallbackFocusRefs={[navRef, searchRef]}
        onClose={() => setArePicturesOpen(false)}
      />
    </>
  );
}
