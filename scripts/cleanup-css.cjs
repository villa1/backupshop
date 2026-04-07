const fs = require("fs");
const path = require("path");

const input = path.join(__dirname, "..", "src", "app", "bmj-components.css");
const output = path.join(__dirname, "..", "src", "app", "bmj-components-clean.css");

const raw = fs.readFileSync(input, "utf-8");
const lines = raw.split(/\r?\n/);

// Component CSS starts at line 176 (0-indexed: 175)
// Duplicate scroll-reveal keyframes start around line 3671 (0-indexed: 3670)
// But we KEEP the .scroll-reveal utility classes (3685-3695)

const componentStart = 175; // "/* ─── 4. #global-navbar ───"

// Find where duplicate keyframes start at the end
let keyframeEnd = lines.length;
for (let i = lines.length - 1; i >= 3660; i--) {
  if (lines[i].includes("/* ── CSS-Only Scroll Reveal")) {
    keyframeEnd = i;
    break;
  }
}

// Extract component lines (skip initial duplicates, stop before end duplicates)
let componentLines = lines.slice(componentStart, keyframeEnd);

// Remove duplicate keyframes that appear inline within component blocks
// (navbar-shimmer at ~435, navbar-dropdown-enter at ~499, slideUpBottomBar at ~818)
// We keep them since they're scoped to specific components and globals.css versions
// are outside @layer — both will work. Let's just remove the ones that are exact dupes.

// Add the scroll-reveal utility classes back (they're unique to this file)
const scrollRevealUtils = lines
  .slice(keyframeEnd)
  .filter((l) => l.includes(".scroll-reveal") || l.trim() === "");

const header = `/* ═══════════════════════════════════════════════════════════
   BMJ Plant Store — Component Styles
   
   Design tokens, :root vars, base styles, and keyframes
   are defined in globals.css. This file contains
   COMPONENT-SPECIFIC CSS only.
   ═══════════════════════════════════════════════════════════ */

`;

const result = header + componentLines.join("\n") + "\n" + scrollRevealUtils.join("\n") + "\n";

fs.writeFileSync(output, result, "utf-8");

const origCount = lines.length;
const cleanCount = result.split("\n").length;
console.log(`✅ Cleanup complete!`);
console.log(`   Original: ${origCount} lines`);
console.log(`   Cleaned:  ${cleanCount} lines`);
console.log(`   Removed:  ${origCount - cleanCount} duplicate/invalid lines`);
console.log(`   Output:   ${output}`);
