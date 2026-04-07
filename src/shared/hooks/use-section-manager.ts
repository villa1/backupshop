import { useState, useEffect, useCallback, useRef } from "react";

// ══════════════════════════════════════════════════════
// useSectionManager — Persistent Mount + Timestamp LRU
// ══════════════════════════════════════════════════════
//
// Tracks which sections are mounted in the React tree and controls
// their CSS visibility. Sections stay in DOM after first visit so
// data and scroll position persist across tab switches.
//
// LRU eviction uses timestamps (not Set insertion order) so that
// revisited tabs are correctly promoted. When the mounted count
// exceeds maxMounted, the least-recently-accessed section is removed.
//
// Usage:
//   const { mountedSections, visibilityClass } = useSectionManager({
//     activeSection: currentTab,
//     maxMounted: 5,
//   });
//
//   {mountedSections.has("orders") && (
//     <div className={visibilityClass("orders")}>
//       <OrdersSection />
//     </div>
//   )}

type UseSectionManagerOptions<T extends string> = {
  /** Currently active section key */
  activeSection: T;
  /** Max sections to keep mounted simultaneously */
  maxMounted: number;
};

type UseSectionManagerReturn<T extends string> = {
  /** Set of section keys currently in the React tree */
  mountedSections: Set<T>;
  /** Returns true if section is the active one */
  isActive: (key: T) => boolean;
  /** Returns "block" for active section, "hidden" for mounted-but-inactive */
  visibilityClass: (key: T) => "block" | "hidden";
};

// Monotonic counter prevents timestamp collision during rapid switching
// (Date.now() can return the same value within <1ms on fast machines)
let _monotonicSeq = 0;
function monotonicNow(): number {
  return Date.now() * 1000 + _monotonicSeq++;
}

export function useSectionManager<T extends string>({
  activeSection,
  maxMounted,
}: UseSectionManagerOptions<T>): UseSectionManagerReturn<T> {
  // ── Timestamp-based LRU ──
  // Map is stored in a ref because timestamp updates should NOT trigger
  // re-renders. Only mountedSections (the Set) drives render cycles.
  const lruMapRef = useRef<Map<T, number>>(
    new Map([[activeSection, monotonicNow()]])
  );

  const [mountedSections, setMountedSections] = useState<Set<T>>(
    () => new Set([activeSection])
  );

  useEffect(() => {
    const lru = lruMapRef.current;

    // Promote recency: update timestamp on every visit (even revisits)
    lru.set(activeSection, monotonicNow());

    setMountedSections((prev) => {
      // Already mounted — no change needed (timestamp already updated above)
      if (prev.has(activeSection)) return prev;

      const next = new Set(prev);
      next.add(activeSection);

      // Eviction loop: remove least-recently-accessed sections
      while (next.size > maxMounted) {
        let oldestKey: T | null = null;
        let oldestTime = Infinity;

        for (const key of next) {
          if (key === activeSection) continue; // never evict active
          const accessed = lru.get(key) ?? 0;
          if (accessed < oldestTime) {
            oldestTime = accessed;
            oldestKey = key;
          }
        }

        if (oldestKey) {
          next.delete(oldestKey);
          lru.delete(oldestKey);
        } else {
          break; // safety: prevent infinite loop
        }
      }

      // DEV-only: log LRU state for debugging eviction behavior
      // Answers: "why did this tab reload?" / "why was this evicted?"
      if (process.env.NODE_ENV === "development") {
        const evicted = [...prev].filter((k) => !next.has(k));
        if (evicted.length > 0) {
          console.log("[Dashboard LRU] eviction", {
            active: activeSection,
            mounted: [...next],
            evicted,
          });
        } else {
          console.log("[Dashboard LRU] mount", {
            active: activeSection,
            mounted: [...next],
          });
        }
      }

      return next;
    });
  }, [activeSection, maxMounted]);

  const isActive = useCallback(
    (key: T) => key === activeSection,
    [activeSection]
  );

  const visibilityClass = useCallback(
    (key: T): "block" | "hidden" =>
      key === activeSection ? "block" : "hidden",
    [activeSection]
  );

  return { mountedSections, isActive, visibilityClass };
}
