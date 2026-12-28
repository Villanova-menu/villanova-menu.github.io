import { useCallback, useEffect, useState } from "react";

/** Shrinks the viewport to a thin band 30% down, just below the sticky header. */
const readingBand = "-30% 0px -69% 0px";
/** Without a scroll event for this long, a jump has arrived. */
const arrivalDelay = 200;

export interface ActiveSection {
  /** The id of the section being read, for the navigation to highlight. */
  readonly activeId: string | undefined;
  /** Say that a link was followed to this section. */
  readonly jumpTo: (id: string) => void;
}

export function useActiveSection(sectionIds: readonly string[]): ActiveSection {
  const [readId, setReadId] = useState<string>();
  const [jump, setJump] = useState<{ readonly id: string }>();
  // The ids as one string, so that a new array with the same ids does not observe again.
  const joinedIds = sectionIds.join(" ");

  useEffect(() => {
    const ids = joinedIds.split(" ");
    const inBand = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inBand.add(target.id);
          else inBand.delete(target.id);
        }
        const current = ids.find((id) => inBand.has(id));
        if (current !== undefined) setReadId(current);
      },
      { rootMargin: readingBand },
    );
    for (const id of ids) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [joinedIds]);

  // The band cannot tell cards side by side apart, nor reach a card at the end of the page.
  // So the section jumped to stays the active one until the reader scrolls on.
  useEffect(() => {
    if (!jump) return;
    let hasArrived = false;
    const arrive = () => {
      hasArrived = true;
    };
    let timer = setTimeout(arrive, arrivalDelay);
    const onScroll = () => {
      clearTimeout(timer);
      if (hasArrived) {
        setJump(undefined);
        return;
      }
      timer = setTimeout(arrive, arrivalDelay);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [jump]);

  const jumpTo = useCallback((id: string) => setJump({ id }), []);
  const activeId = [jump?.id, readId].find((id) => id !== undefined && sectionIds.includes(id));
  return { activeId: activeId ?? sectionIds[0], jumpTo };
}
