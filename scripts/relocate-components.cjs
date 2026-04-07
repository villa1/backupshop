/**
 * relocate-components.cjs
 *
 * Moves components from src/components/ → src/shared/components/
 * and src/views/ → src/shared/components/views/
 * per BMJ-MIGRATION-GUIDE.md Step 3 folder mapping.
 *
 * Then fixes ALL import paths across the entire codebase.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");

// ═══════════════════════════════════════════════════
// PHASE 1: Directory Moves (per migration guide Step 3)
// ═══════════════════════════════════════════════════

const moves = [
  // Storefront domains → src/shared/components/storefront/
  ["components/storefront/layout", "shared/components/storefront/layout"],
  ["components/storefront/cart", "shared/components/storefront/cart"],
  ["components/homepage", "shared/components/storefront/homepage"],
  ["components/product", "shared/components/storefront/product"],
  ["components/pdp", "shared/components/storefront/pdp"],
  ["components/checkout", "shared/components/storefront/checkout"],
  ["components/account", "shared/components/storefront/account"],
  ["components/wishlist", "shared/components/storefront/wishlist"],
  ["components/knowledge", "shared/components/storefront/knowledge"],
  ["components/layanan", "shared/components/storefront/layanan"],
  ["components/overview", "shared/components/storefront/overview"],
  ["components/portfolio", "shared/components/storefront/portfolio"],
  ["components/loading", "shared/components/storefront/loading"],

  // Non-storefront → src/shared/components/
  ["components/seo", "shared/components/seo"],
  ["components/staff", "shared/components/admin"],
  ["components/error", "shared/components/common"],
  ["components/auth", "shared/components/auth"],

  // Views → src/shared/components/views/
  ["views", "shared/components/views"],
];

// ═══════════════════════════════════════════════════
// PHASE 2: Import Path Replacements
// ═══════════════════════════════════════════════════

const importReplacements = [
  // Storefront layout + cart (already under storefront/)
  ["@/components/storefront/layout/", "@/shared/components/storefront/layout/"],
  ["@/components/storefront/cart/", "@/shared/components/storefront/cart/"],
  // Also handle the storefront-providers and storefront-shell files
  [
    "@/components/storefront/layout/storefront-providers",
    "@/shared/components/storefront/layout/storefront-providers",
  ],
  [
    "@/components/storefront/layout/storefront-shell",
    "@/shared/components/storefront/layout/storefront-shell",
  ],

  // Storefront domains
  ["@/components/homepage/", "@/shared/components/storefront/homepage/"],
  ["@/components/product/", "@/shared/components/storefront/product/"],
  ["@/components/pdp/", "@/shared/components/storefront/pdp/"],
  ["@/components/cart/", "@/shared/components/storefront/cart/"],
  ["@/components/checkout/", "@/shared/components/storefront/checkout/"],
  ["@/components/account/", "@/shared/components/storefront/account/"],
  ["@/components/wishlist/", "@/shared/components/storefront/wishlist/"],
  ["@/components/knowledge/", "@/shared/components/storefront/knowledge/"],
  ["@/components/layanan/", "@/shared/components/storefront/layanan/"],
  ["@/components/overview/", "@/shared/components/storefront/overview/"],
  ["@/components/portfolio/", "@/shared/components/storefront/portfolio/"],
  ["@/components/loading/", "@/shared/components/storefront/loading/"],

  // Non-storefront
  ["@/components/seo/", "@/shared/components/seo/"],
  ["@/components/staff/", "@/shared/components/admin/"],
  ["@/components/error/", "@/shared/components/common/"],
  ["@/components/auth/", "@/shared/components/auth/"],

  // Views
  ["@/views/", "@/shared/components/views/"],
];

// ═══════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyDirRecursive(src, dest) {
  ensureDir(dest);
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function removeDirRecursive(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function getAllFiles(dir, exts = [".ts", ".tsx", ".mjs", ".js", ".cjs"]) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Skip node_modules, .next, .git
      if (["node_modules", ".next", ".git"].includes(entry.name)) continue;
      results.push(...getAllFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

// ═══════════════════════════════════════════════════
// EXECUTE
// ═══════════════════════════════════════════════════

console.log("╔══════════════════════════════════════════════════╗");
console.log("║  RELOCATE COMPONENTS — Per Migration Guide      ║");
console.log("╚══════════════════════════════════════════════════╝\n");

// --- PHASE 1: Move directories ---
console.log("── PHASE 1: Moving directories ──\n");

let moved = 0;
for (const [from, to] of moves) {
  const srcDir = path.join(SRC, from);
  const destDir = path.join(SRC, to);

  if (!fs.existsSync(srcDir)) {
    console.log(`  ⚪ SKIP  ${from}  (not found)`);
    continue;
  }

  if (fs.existsSync(destDir)) {
    // Merge into existing directory
    console.log(`  🔀 MERGE ${from} → ${to}`);
    copyDirRecursive(srcDir, destDir);
  } else {
    console.log(`  📦 MOVE  ${from} → ${to}`);
    ensureDir(path.dirname(destDir));
    copyDirRecursive(srcDir, destDir);
  }
  moved++;
}

console.log(`\n  ✅ ${moved} directories moved/merged.\n`);

// --- PHASE 2: Fix imports ---
console.log("── PHASE 2: Fixing imports ──\n");

const files = getAllFiles(SRC);
let filesFixed = 0;
let totalReplacements = 0;

for (const file of files) {
  let content = fs.readFileSync(file, "utf-8");
  const original = content;

  for (const [oldPath, newPath] of importReplacements) {
    // Replace both string delimiters
    const regex = new RegExp(oldPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
    content = content.replace(regex, newPath);
  }

  if (content !== original) {
    fs.writeFileSync(file, content, "utf-8");
    const rel = path.relative(SRC, file);
    const count = (content.match(/@\/shared\/components\//g) || []).length;
    console.log(`  ✏️  ${rel}`);
    filesFixed++;
    totalReplacements++;
  }
}

console.log(`\n  ✅ ${filesFixed} files updated.\n`);

// --- PHASE 3: Clean up old directories ---
console.log("── PHASE 3: Cleanup ──\n");

// Remove old src/components/ (all content moved to shared/components/)
const oldComponentsDir = path.join(SRC, "components");
if (fs.existsSync(oldComponentsDir)) {
  removeDirRecursive(oldComponentsDir);
  console.log("  🗑️  Removed src/components/");
}

// Remove old src/views/ (moved to shared/components/views/)
const oldViewsDir = path.join(SRC, "views");
if (fs.existsSync(oldViewsDir)) {
  removeDirRecursive(oldViewsDir);
  console.log("  🗑️  Removed src/views/");
}

console.log("\n══════════════════════════════════════════════════");
console.log("Done! Now update tsconfig.json to remove custom aliases.");
console.log("══════════════════════════════════════════════════\n");
