import type { CartSummary } from "./cart";

/** The ways to get an order. To offer another one, add it here. */
export const handovers = [
  { id: "delivery", label: "توصيل" },
  { id: "pickup", label: "استلام شخصي" },
] as const;

export type HandoverId = (typeof handovers)[number]["id"];

export interface Customer {
  readonly name: string;
  readonly handover: HandoverId;
  readonly notes: string;
}

export interface Order {
  readonly customer: Customer;
  readonly summary: CartSummary;
}

/** A way to hand an order to the shop. Add another channel by implementing this. */
export interface OrderChannel {
  readonly name: string;
  /** The address that opens the channel with the order filled in. */
  orderUrl(order: Order): string;
}

export function handoverLabel(id: HandoverId): string {
  return handovers.find((handover) => handover.id === id)?.label ?? id;
}
