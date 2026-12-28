import { useCallback, useEffect, useMemo, useReducer } from "react";
import {
  type Cart,
  type CartAction,
  type CartSummary,
  cartReducer,
  emptyCart,
  parseCart,
  summarizeCart,
} from "../domain/cart";
import type { Menu } from "../domain/menu";

export interface CartControls {
  readonly cart: Cart;
  readonly summary: CartSummary;
  setQuantity(variantId: string, quantity: number): void;
  clear(): void;
}

const storageKey = "villanova-cart";

interface State {
  readonly cart: Cart;
  /** False for a cart that came from storage. Writing it back could undo a newer change of another tab. */
  readonly needsSaving: boolean;
}

type Action = CartAction | { readonly type: "load"; readonly cart: Cart };

/** The cart, kept in localStorage so that leaving for WhatsApp does not lose it. */
export function useCart(menu: Menu): CartControls {
  const [{ cart, needsSaving }, dispatch] = useReducer(reducer, menu, initialState);

  useEffect(() => {
    if (needsSaving) saveCart(cart);
  }, [cart, needsSaving]);

  // Browsers send this event only to the other tabs. Its key is null when the whole storage is cleared.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey && event.key !== null) return;
      dispatch({ type: "load", cart: loadCart(menu) });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [menu]);

  const summary = useMemo(() => summarizeCart(cart, menu), [cart, menu]);
  const setQuantity = useCallback(
    (variantId: string, quantity: number) => dispatch({ type: "set", variantId, quantity }),
    [],
  );
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  return { cart, summary, setQuantity, clear };
}

function reducer(state: State, action: Action): State {
  if (action.type === "load") return { cart: action.cart, needsSaving: false };
  const cart = cartReducer(state.cart, action);
  return cart === state.cart ? state : { cart, needsSaving: true };
}

function initialState(menu: Menu): State {
  return { cart: loadCart(menu), needsSaving: false };
}

function loadCart(menu: Menu): Cart {
  try {
    return parseCart(JSON.parse(localStorage.getItem(storageKey) ?? "null"), menu);
  } catch {
    return emptyCart; // storage is blocked, or holds something else
  }
}

function saveCart(cart: Cart): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    // Storage is blocked or full. The cart still works until the page closes.
  }
}
