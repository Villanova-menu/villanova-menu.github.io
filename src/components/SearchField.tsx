import { type Ref, useId } from "react";
import { SearchIcon } from "./Icons";
import styles from "./SearchField.module.css";

interface SearchFieldProps {
  readonly inputRef: Ref<HTMLInputElement>;
  readonly query: string;
  readonly onChange: (query: string) => void;
}

export function SearchField({ inputRef, query, onChange }: SearchFieldProps) {
  const inputId = useId();

  return (
    <search className={styles.search}>
      <div className={styles.field}>
        <label htmlFor={inputId} className="visually-hidden">
          ابحث في القائمة
        </label>
        <SearchIcon />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          className={styles.input}
          placeholder="ابحث في القائمة"
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </search>
  );
}
