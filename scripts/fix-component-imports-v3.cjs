/**
 * fix-component-imports-v3.cjs
 * Third pass: converts ALL remaining @/components/* absolute imports within
 * components to relative paths. This is the definitive fix.
 */
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "..", "src");
const COMPONENTS_DIR = path.join(SRC, "components");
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
  const fileDir = path.dirname(filePath);

  // Match from "@/components/..." or from '@/components/...'
  content = content.replace(/from\s+["']@\/components\/([^"']+)["']/g, (match, importPath) => {
    // Resolve the absolute target path
    const targetAbsolute = path.join(COMPONENTS_DIR, importPath);

    // Compute relative path from this file's dir to target
    let rel = path.relative(fileDir, targetAbsolute).replace(/\\/g, "/");

    // Ensure it starts with ./ or ../
    if (!rel.startsWith(".")) rel = "./" + rel;

    return `from "${rel}"`;
  });

  // Also fix any remaining @/lib/ paths (single-quote)
  content = content.replace(/from\s+'@\/lib\/([^']+)'/g, 'from "@/shared/lib/$1"');

  // Fix barrel import: from "@/components/storefront/cart" → needs index.ts OR named file
  // The cart barrel export file is at storefront/cart/index.ts - keep it absolute since it exists
  // Actually we need to check if the import target is a directory (barrel) or file

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf-8");
    const relPath = path.relative(path.join(__dirname, ".."), filePath);
    console.log(`✅ ${relPath}`);
    filesFixed++;
  }
}

console.log("🔧 Fixing component imports (pass 3 — all absolute → relative)...\n");
processDir(COMPONENTS_DIR);
console.log(`\n✨ Fixed ${filesFixed} files.`);
