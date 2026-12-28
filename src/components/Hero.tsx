import styles from "./Hero.module.css";

export function Hero() {
  return (
    <div className={styles.hero}>
      <h2 className={styles.title}>اطلب من القائمة</h2>
      <p>اختر الأصناف ثم أرسل طلبك عبر واتساب.</p>
    </div>
  );
}
