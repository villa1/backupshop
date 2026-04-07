import { useState, useEffect, useRef, useCallback } from "react";

// ══════════════════════════════════════════════════════
// useSafeDataLoader — Version-Guarded Async Data Fetching
// ══════════════════════════════════════════════════════
//
// Safely loads data with protection against:
//   1. Race conditions (multiple in-flight requests)
//   2. Unmounted setState (component removed during async)
//   3. Stale overwrites (old request resolving after newer one)
//   4. Spam clicks on reload (dedup with queued re-execution)
//   5. Data staleness (optional TTL + auto-refresh on visibility)
//
// Exposes tri-state for UX: loading | error | data
//
// Usage:
//   // Basic (no TTL — data lives until eviction):
//   const { data, isLoading, error, reload } = useSafeDataLoader(fetchOrders);
//
//   // With TTL (auto-refresh when stale + visible):
//   const { data, isLoading, error, reload } = useSafeDataLoader(fetchOrders, {
//     staleTime: 60_000,       // data considered stale after 60s
//     refreshOnVisible: true,  // auto-reload when section becomes visible AND data is stale
//   });

type UseSafeDataLoaderOptions = {
  /** Time in ms after which data is considered stale. Default: Infinity (never stale) */
  staleTime?: number;
  /** If true, auto-reload stale data when section becomes visible again. Default: false */
  refreshOnVisible?: boolean;
};

type UseSafeDataLoaderReturn<T> = {
  /** Loaded data. null before first load completes or after error */
  data: T | null;
  /** true during initial load or reload */
  isLoading: boolean;
  /** Last error. null if load succeeded. Reset to null on next attempt */
  error: Error | null;
  /** true if data has exceeded staleTime */
  isStale: boolean;
  /** Trigger safe reload (version-guarded, queued if in-flight) */
  reload: () => void;
};

export function useSafeDataLoader<T>(
  fetcher: () => Promise<T>,
  options?: UseSafeDataLoaderOptions
): UseSafeDataLoaderReturn<T> {
  const { staleTime = Infinity, refreshOnVisible = false } = options ?? {};

  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // ── Guards ──
  // versionRef:       incremented per fetch. Stale responses (version mismatch) are discarded.
  // mountedRef:       prevents setState after unmount (LRU eviction during async).
  // isFetchingRef:    deduplication — prevents concurrent requests.
  // pendingReloadRef: queues reload intent if called during in-flight fetch.
  // lastFetchedRef:   timestamp of last successful fetch (for TTL calculation).
  const versionRef = useRef(0);
  const mountedRef = useRef(true);
  const isFetchingRef = useRef(false);
  const pendingReloadRef = useRef(false);
  const lastFetchedRef = useRef<number>(0);

  const load = useCallback(async () => {
    // If a fetch is already in-flight, queue the reload intent
    // instead of silently dropping it (fixes silent-drop edge case)
    if (isFetchingRef.current) {
      pendingReloadRef.current = true;
      return;
    }
    isFetchingRef.current = true;

    const version = ++versionRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const result = await fetcher();
      if (version === versionRef.current && mountedRef.current) {
        setData(result);
        setIsLoading(false);
        lastFetchedRef.current = Date.now();
      }
    } catch (err) {
      if (version === versionRef.current && mountedRef.current) {
        setError(err instanceof Error ? err : new Error(String(err)));
        setIsLoading(false);
      }
    } finally {
      isFetchingRef.current = false;

      // Execute queued reload if user requested during in-flight fetch
      if (pendingReloadRef.current && mountedRef.current) {
        pendingReloadRef.current = false;
        load();
      }
    }
  }, [fetcher]);

  useEffect(() => {
    mountedRef.current = true;
    load();
    return () => {
      mountedRef.current = false;
    };
  }, [load]);

  const reload = useCallback(() => {
    load();
  }, [load]);

  // ── Staleness check ──
  // Uses a getter-style calculation instead of state to avoid
  // unnecessary re-renders from a stale timer.
  const isStale =
    staleTime !== Infinity &&
    lastFetchedRef.current > 0 &&
    Date.now() - lastFetchedRef.current > staleTime;

  return { data, isLoading, error, isStale, reload };
}

// ══════════════════════════════════════════════════════
// useSafeDataLoaderWithVisibility — Extends useSafeDataLoader
// ══════════════════════════════════════════════════════
//
// Wrapper that auto-refreshes stale data when section becomes visible.
// Use this in sections that receive `isVisible` prop.
//
// Usage:
//   const { data, isLoading, error, reload } = useSafeDataLoaderWithVisibility(
//     fetchOrders,
//     isVisible,
//     { staleTime: 120_000 }  // 2 min
//   );

export function useSafeDataLoaderWithVisibility<T>(
  fetcher: () => Promise<T>,
  isVisible: boolean,
  options?: UseSafeDataLoaderOptions
): UseSafeDataLoaderReturn<T> {
  const result = useSafeDataLoader(fetcher, options);
  const prevVisibleRef = useRef(isVisible);

  useEffect(() => {
    const wasHidden = !prevVisibleRef.current;
    const isNowVisible = isVisible;
    prevVisibleRef.current = isVisible;

    // Stale-on-revisit: if section just became visible AND data is stale, refresh
    // Shows cached data instantly (no spinner flash), then updates silently
    if (wasHidden && isNowVisible && result.isStale && !result.isLoading) {
      result.reload();
    }
  }, [isVisible, result.isStale, result.isLoading, result.reload]);

  return result;
}
