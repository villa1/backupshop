/**
 * fix-css-imports.cjs
 * Removes standalone CSS imports that are already consolidated in bmj-components.css
 */
const fs = require("fs");
const path = require("path");

const files = [
  "src/components/storefront/layout/MobileMenuGlass.tsx",
  "src/components/portfolio/PortfolioHero.tsx",
  "src/components/overview/OverviewHero.tsx",
  "src/components/knowledge/KnowledgeHero.tsx",
  "src/components/homepage/MobileHero.tsx",
  "src/components/homepage/Hero.tsx",
];

let fixed = 0;
for (const f of files) {
  const full = path.join(__dirname, "..", f);
  if (!fs.existsSync(full)) continue;
  let content = fs.readFileSync(full, "utf-8");
  const original = content;
  // Remove lines like: import "@/mobile-menu-glass.css"; or import "@/hero.css";
  content = content.replace(/import\s+["']@\/[^"']+\.css["'];\s*\n/g, "");
  if (content !== original) {
    fs.writeFileSync(full, content, "utf-8");
    console.log("✅", f);
    fixed++;
  }
}
console.log(`\n✨ Removed ${fixed} orphan CSS imports.`);
