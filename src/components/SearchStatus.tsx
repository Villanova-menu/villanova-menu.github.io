import type { Menu } from "../domain/menu";
import { Button } from "./Button";
import styles from "./SearchStatus.module.css";

interface SearchStatusProps {
  readonly query: string;
  readonly results: Menu;
  readonly onClear: () => void;
}

/** Says how many products match: aloud to a screen reader, and on the page when there are none. */
export function SearchStatus({ query, results, onClear }: SearchStatusProps) {
  const isEmpty = results.length === 0;
  const count = results
    .flatMap(({ sections }) => sections)
    .reduce((sum, { products }) => sum + products.length, 0);

  return (
    <div className={isEmpty ? styles.empty : undefined}>
      <div aria-live="polite">
        {isEmpty && <p>لا يوجد صنف بهذا الاسم.</p>}
        {!isEmpty && query.trim() !== "" && <p className="visually-hidden">عدد الأصناف: {count}</p>}
      </div>
      {isEmpty && <Button onClick={onClear}>امسح البحث</Button>}
    </div>
  );
}
