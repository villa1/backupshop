// ══════════════════════════════════════════════════════════════
// Layout Constants — Shared across components
// ══════════════════════════════════════════════════════════════
//
// Centralized layout measurements that affect multiple components.
// Change here → all dependents update automatically.
//
// CONSUMERS:
//   - ArticleSidebar (sticky top offset)
//   - useActiveHeading (IntersectionObserver rootMargin)
//   - ReadingProgress (scroll threshold, if needed)
//
// ══════════════════════════════════════════════════════════════

/**
 * Height of the sticky site header in pixels.
 * Corresponds to Tailwind class `top-24` on sticky sidebars.
 *
 * Used for:
 *   - IntersectionObserver rootMargin (scroll spy)
 *   - Sticky sidebar positioning calculations
 *   - Scroll-to-heading offset
 */
export const STICKY_HEADER_HEIGHT_PX = 96;
