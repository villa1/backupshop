/**
 * fix-component-imports.cjs
 * Fixes import paths in all copied storefront components.
 *
 * Transforms:
 *   @/lib/...           → @/shared/lib/...
 *   @/components/ui/... → @/shared/ui/...
 *   @/hooks/...         → @/shared/hooks/...
 *   @/assets/...        → @/assets/... (unchanged, already correct)
 *   @/components/cart/... → @/components/storefront/cart/...
 *   @/components/layout/... → @/components/storefront/layout/...
 */
const fs = require("fs");
const path = require("path");

const COMPONENTS_DIR = path.join(__dirname, "..", "src", "components");
let totalFixes = 0;
let filesFixed = 0;

function processDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      processDir(fullPath);
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      processFile(fullPath);
    }
  }
}

function processFile(filePath) {
  let content = fs.readFileSync(filePath, "utf-8");
  const original = content;

  // ── 1. @/lib/ → @/shared/lib/ ──
  content = content.replace(/from\s+["']@\/lib\//g, 'from "@/shared/lib/');
  content = content.replace(/import\s+["']@\/lib\//g, 'import "@/shared/lib/');

  // ── 2. @/components/ui/ → @/shared/ui/ ──
  content = content.replace(/from\s+["']@\/components\/ui\//g, 'from "@/shared/ui/');

  // ── 3. @/hooks/ → @/shared/hooks/ ──
  content = content.replace(/from\s+["']@\/hooks\//g, 'from "@/shared/hooks/');

  // ── 4. @/components/cart/ → @/components/storefront/cart/ ──
  content = content.replace(
    /from\s+["']@\/components\/cart\//g,
    'from "@/components/storefront/cart/'
  );

  // ── 5. @/components/layout/ → @/components/storefront/layout/ ──
  content = content.replace(
    /from\s+["']@\/components\/layout\//g,
    'from "@/components/storefront/layout/'
  );

  // ── 6. @/store/ → @/shared/store/ (if exists) ──
  content = content.replace(/from\s+["']@\/store\//g, 'from "@/shared/store/');

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf-8");
    const fixes = original.length - content.length !== 0 ? 1 : 0;
    const relPath = path.relative(path.join(__dirname, ".."), filePath);
    console.log(`✅ ${relPath}`);
    filesFixed++;
  }
}

console.log("🔧 Fixing component import paths...\n");
processDir(COMPONENTS_DIR);
console.log(`\n✨ Fixed ${filesFixed} files.`);
