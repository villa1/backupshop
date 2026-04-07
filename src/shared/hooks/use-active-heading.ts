"use client";

import { useState, useEffect, useRef } from "react";
import { STICKY_HEADER_HEIGHT_PX } from "@/shared/lib/constants/layout";

// ══════════════════════════════════════════════════════════════
// useActiveHeading — Phase 7.3 (Scroll Spy)
// ══════════════════════════════════════════════════════════════
//
// Tracks which heading is currently "active" (in viewport) using
// IntersectionObserver. Returns the ID of the active heading
// for TOC highlight synchronization.
//
// DESIGN CONSTRAINTS (per Architect):
//   1. IntersectionObserver ONLY — no manual scroll math
//   2. No querySelectorAll on every scroll
//   3. Minimal state updates (only when active heading changes)
//   4. Account for sticky header offset (rootMargin)
//   5. Cleanup observers on unmount
//
// HOW IT WORKS:
//   - Observes all heading elements by their IDs (from TocItem[])
//   - Uses rootMargin to offset the sticky header zone
//   - When a heading enters the top portion of viewport, it
//     becomes the active heading
//   - Multiple headings visible → prefer the topmost one
//     (closest to header)
//
// ══════════════════════════════════════════════════════════════

/**
 * @param headingIds — Array of heading IDs to observe (from TocItem[])
 * @param options.topOffset — Offset in px for sticky header (default: 96px = top-24)
 * @returns The ID of the currently active heading, or null if none
 */
export function useActiveHeading(
    headingIds: string[],
    options?: { topOffset?: number },
): string | null {
    const [activeId, setActiveId] = useState<string | null>(null);

    // Ref to track which headings are currently intersecting
    // Using a ref instead of state to avoid re-renders per intersection change
    const intersectingRef = useRef<Map<string, IntersectionObserverEntry>>(new Map());

    const topOffset = options?.topOffset ?? STICKY_HEADER_HEIGHT_PX;

    useEffect(() => {
        if (headingIds.length === 0) return;

        // Clear stale intersection state from previous render
        intersectingRef.current.clear();

        // rootMargin: negative top margin = ignore area under sticky header
        // Bottom margin: only consider top 40% of viewport as "active zone"
        // This prevents bottom headings from activating too early
        const rootMargin = `-${topOffset}px 0px -60% 0px`;

        const observer = new IntersectionObserver(
            (entries) => {
                // Update intersection state for each observed heading
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        intersectingRef.current.set(entry.target.id, entry);
                    } else {
                        intersectingRef.current.delete(entry.target.id);
                    }
                }

                // Determine which heading is "active":
                // Among all intersecting headings, pick the one closest
                // to the top of the viewport (smallest boundingClientRect.top)
                if (intersectingRef.current.size > 0) {
                    let topmost: string | null = null;
                    let smallestTop = Infinity;

                    for (const [id, entry] of intersectingRef.current) {
                        const top = entry.boundingClientRect.top;
                        if (top < smallestTop) {
                            smallestTop = top;
                            topmost = id;
                        }
                    }

                    if (topmost !== null) {
                        setActiveId(topmost);
                    }
                }
                // If nothing is intersecting, keep the last active heading
                // (don't clear — feels more natural during fast scroll)
            },
            {
                rootMargin,
                threshold: 0,
            },
        );

        // Observe all heading elements by ID
        // Done once — no querySelectorAll on scroll
        const elements: Element[] = [];
        for (const id of headingIds) {
            const el = document.getElementById(id);
            if (el) {
                observer.observe(el);
                elements.push(el);
            }
        }

        // Set initial active: first heading if page hasn't scrolled
        if (elements.length > 0 && window.scrollY < topOffset) {
            setActiveId(headingIds[0]);
        }

        return () => {
            observer.disconnect();
        };
    }, [headingIds, topOffset]);

    return activeId;
}
