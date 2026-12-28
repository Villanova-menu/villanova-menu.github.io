/** "12 ₪", or a note that the shop sets the price. */
export function formatPrice(price: number | null): string {
  return price === null ? "السعر عند الطلب" : `${price} ₪`;
}
