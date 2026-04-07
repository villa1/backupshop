"use client";

import { useState, useEffect, useCallback } from "react";

// ══════════════════════════════════════════════════════════════
// ReadingProgress — Phase 7.2 (Reading Progress Indicator)
// ══════════════════════════════════════════════════════════════
//
// Displays a slim progress bar at the top of the viewport that
// fills based on scroll position relative to the article content.
//
// DESIGN:
//   - Pixel-based calculation (scroll position / scrollable height)
//   - Uses passive scroll listener for performance
//   - Accent color gradient for visual polish
//   - Smooth CSS transitions
//   - z-index above sticky headers but below modals
//   - Only visible on article pages (conditionally mounted)
//
// ARCHITECTURE:
//   - Pure client component (scroll event = browser-only)
//   - No props required (reads document scroll state)
//   - Self-contained, no external state
//   - requestAnimationFrame-gated for paint performance
//
// ══════════════════════════════════════════════════════════════

/**
 * Optional container ref: if provided, progress is calculated
 * relative to that element's position rather than full page scroll.
 */
interface ReadingProgressProps {
    /** CSS selector for the article content container (optional) */
    contentSelector?: string;
}

export function ReadingProgress({
    contentSelector = "article",
}: ReadingProgressProps) {
    const [progress, setProgress] = useState(0);
    const [isVisible, setIsVisible] = useState(false);

    const calculateProgress = useCallback(() => {
        const contentEl = contentSelector
            ? document.querySelector(contentSelector)
            : null;

        if (contentEl) {
            // Container-relative calculation (more accurate for article pages)
            const rect = contentEl.getBoundingClientRect();
            const contentTop = rect.top + window.scrollY;
            const contentHeight = contentEl.scrollHeight;
            const viewportHeight = window.innerHeight;

            // How far we've scrolled into the content
            const scrolled = window.scrollY - contentTop;
            // Total scrollable distance within the content
            const scrollable = contentHeight - viewportHeight;

            if (scrollable <= 0) {
                setProgress(100);
                setIsVisible(false);
                return;
            }

            const pct = Math.min(Math.max((scrolled / scrollable) * 100, 0), 100);
            setProgress(pct);
            setIsVisible(scrolled > 0 && pct < 100);
        } else {
            // Fallback: full-page scroll calculation
            const scrollHeight = document.documentElement.scrollHeight;
            const clientHeight = document.documentElement.clientHeight;
            const scrollTop = window.scrollY;
            const scrollable = scrollHeight - clientHeight;

            if (scrollable <= 0) {
                setProgress(100);
                setIsVisible(false);
                return;
            }

            const pct = Math.min((scrollTop / scrollable) * 100, 100);
            setProgress(pct);
            setIsVisible(scrollTop > 50); // Show after scrolling past hero area
        }
    }, [contentSelector]);

    useEffect(() => {
        // Initial calculation
        calculateProgress();

        // Passive scroll listener (performance: does not block scroll)
        let ticking = false;
        const onScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    calculateProgress();
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", calculateProgress, { passive: true });

        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", calculateProgress);
        };
    }, [calculateProgress]);

    return (
        <div
            className="fixed top-0 left-0 z-50 h-[3px] w-full"
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Reading progress"
            style={{
                opacity: isVisible ? 1 : 0,
                transition: "opacity 0.3s ease",
                pointerEvents: "none",
            }}
        >
            <div
                className="h-full bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--primary))]"
                style={{
                    width: `${progress}%`,
                    transition: "width 0.1s linear",
                }}
            />
        </div>
    );
}
