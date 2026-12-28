import type { CartSummary } from "./cart";

export interface Customer {
  readonly name: string;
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
