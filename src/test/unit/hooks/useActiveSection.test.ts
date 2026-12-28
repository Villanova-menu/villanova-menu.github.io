import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useActiveSection } from "../../../hooks/useActiveSection";

/** happy-dom has no layout, so the tests say which sections are in the band. */
class FakeObserver {
  static live = new Set<FakeObserver>();
  static created = 0;
  readonly targets = new Set<Element>();

  constructor(readonly callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
    FakeObserver.live.add(this);
    FakeObserver.created++;
  }
  observe(element: Element) {
    this.targets.add(element);
  }
  disconnect() {
    FakeObserver.live.delete(this);
  }
}

function report(changes: Record<string, boolean>) {
  act(() => {
    for (const { targets, callback } of FakeObserver.live) {
      const entries = [...targets]
        .filter(({ id }) => id in changes)
        .map((target) => ({ target, isIntersecting: changes[target.id] === true }));
      if (entries.length > 0) callback(entries);
    }
  });
}

const renderActive = (ids: string[]) =>
  renderHook((props: { ids: string[] }) => useActiveSection(props.ids), { initialProps: { ids } });

beforeEach(() => {
  FakeObserver.live.clear();
  FakeObserver.created = 0;
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  document.body.innerHTML =
    '<section id="a"></section><section id="b"></section><section id="c"></section>';
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("useActiveSection", () => {
  it("starts with the first section", () => {
    expect(renderActive(["a", "b"]).result.current.activeId).toBe("a");
    expect(renderActive([]).result.current.activeId).toBeUndefined();
  });

  it("follows the section being read", () => {
    const { result } = renderActive(["a", "b", "c"]);
    report({ a: true, b: false, c: false });
    expect(result.current.activeId).toBe("a");
    report({ a: false, b: true });
    expect(result.current.activeId).toBe("b");
  });

  it("keeps the last one between two sections", () => {
    const { result } = renderActive(["a", "b"]);
    report({ b: true });
    report({ b: false });
    expect(result.current.activeId).toBe("b");
  });

  it("observes again only when the ids differ", () => {
    const { result, rerender } = renderActive(["a", "b"]);
    rerender({ ids: ["a", "b"] });
    expect(FakeObserver.created).toBe(1);
    rerender({ ids: ["b", "c"] });
    expect(FakeObserver.live.size).toBe(1);
    report({ c: true });
    expect(result.current.activeId).toBe("c");
  });

  it("falls back to the first section when the active one is gone", () => {
    const { result, rerender } = renderActive(["a", "b", "c"]);
    report({ c: true });
    rerender({ ids: ["b"] });
    expect(result.current.activeId).toBe("b");
  });

  it("skips ids that are not on the page", () => {
    const { result } = renderActive(["missing", "b"]);
    report({ b: true });
    expect(result.current.activeId).toBe("b");
  });

  it("marks the section jumped to until the reader scrolls on", () => {
    vi.useFakeTimers();
    const { result } = renderActive(["a", "b", "c"]);
    report({ a: true });
    act(() => result.current.jumpTo("c"));
    act(() => window.dispatchEvent(new Event("scroll")));
    report({ a: false, b: true });
    expect(result.current.activeId).toBe("c");
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.activeId).toBe("c");
    act(() => window.dispatchEvent(new Event("scroll")));
    expect(result.current.activeId).toBe("b");
    vi.useRealTimers();
  });

  it("stops observing when unmounted", () => {
    renderActive(["a"]).unmount();
    expect(FakeObserver.live.size).toBe(0);
  });
});
