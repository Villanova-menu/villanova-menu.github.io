import { act, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type CartControls, useCart } from "../../../hooks/useCart";
import { sampleMenu } from "../domain/sampleMenu";

const key = "villanova-cart";
const renderCart = () => renderHook(() => useCart(sampleMenu), { wrapper: StrictMode }).result;
const saved = (): unknown => JSON.parse(localStorage.getItem(key) ?? "null");

const callbacks = (controls: CartControls) =>
  Object.values<unknown>({ ...controls }).filter((value) => typeof value === "function");

/** What the browser does here when another tab changes the storage. */
function changeInOtherTab(change: () => void, eventKey: string | null = key) {
  change();
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: eventKey }));
  });
}

afterEach(() => vi.restoreAllMocks());

describe("useCart", () => {
  it("starts empty", () => {
    const cart = renderCart();
    expect(cart.current.cart).toEqual({});
    expect(cart.current.summary.count).toBe(0);
  });

  it("changes quantities, sums them up and saves them", () => {
    const cart = renderCart();
    act(() => cart.current.setQuantity("cheesecake", 2));
    act(() => cart.current.setQuantity("xl", 1));
    expect(cart.current.cart).toEqual({ cheesecake: 2, xl: 1 });
    expect(cart.current.summary).toMatchObject({ count: 3, total: 17 });
    expect(saved()).toEqual({ cheesecake: 2, xl: 1 });
  });

  it("clears the saved cart too", () => {
    const cart = renderCart();
    act(() => cart.current.setQuantity("xl", 1));
    act(() => cart.current.clear());
    expect(cart.current.cart).toEqual({});
    expect(renderCart().current.cart).toEqual({});
  });

  it("restores the saved cart, without what is off the menu", () => {
    localStorage.setItem(key, '{"xl":2,"gone":1}');
    expect(renderCart().current.cart).toEqual({ xl: 2 });
  });

  it("starts empty when the saved cart is broken", () => {
    localStorage.setItem(key, "{oops");
    expect(renderCart().current.cart).toEqual({});
  });

  it("keeps its callbacks and summary between renders", () => {
    const { result, rerender } = renderHook(() => useCart(sampleMenu));
    const before = result.current;
    rerender();
    expect(result.current.summary).toBe(before.summary);
    act(() => result.current.setQuantity("xl", 1));
    expect(callbacks(result.current)).toHaveLength(2);
    expect(callbacks(result.current)).toEqual(callbacks(before));
  });

  it("works in memory when storage is blocked", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    try {
      const cart = renderCart();
      act(() => cart.current.setQuantity("xl", 2));
      expect(cart.current.cart).toEqual({ xl: 2 });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("follows other tabs without writing back", () => {
    const cart = renderCart();
    act(() => cart.current.setQuantity("xl", 1));
    const fromOtherTab = '{"cheesecake":4,"gone":1}';
    changeInOtherTab(() => localStorage.setItem(key, fromOtherTab));
    expect(cart.current.cart).toEqual({ cheesecake: 4 });
    expect(localStorage.getItem(key)).toBe(fromOtherTab);
  });

  it("empties when another tab clears the storage", () => {
    const cart = renderCart();
    act(() => cart.current.setQuantity("xl", 1));
    changeInOtherTab(() => localStorage.clear(), null);
    expect(cart.current.cart).toEqual({});
  });

  it("ignores changes to other keys", () => {
    const cart = renderCart();
    changeInOtherTab(() => localStorage.setItem(key, '{"xl":1}'), "theme");
    expect(cart.current.cart).toEqual({});
  });
});
