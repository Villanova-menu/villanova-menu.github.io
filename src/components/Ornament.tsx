import styles from "./Ornament.module.css";

/** The line of the printed menu: it tapers to both ends and has a dot in the middle. */
export function Ornament() {
  return (
    <div className={styles.ornament} aria-hidden="true">
      <span className={styles.dot} />
    </div>
  );
}
