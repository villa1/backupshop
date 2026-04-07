/**
 * copy-components.cjs
 * Phase 3: Copy all storefront components from bmj-next → migration-project
 * Also copies assets (images) as per migration guide Step 9
 *
 * Mapping follows 06-layout-routes.md:
 *   bmj-next/src/components/layout/     → src/components/storefront/layout/
 *   bmj-next/src/components/cart/        → src/components/storefront/cart/
 *   bmj-next/src/components/seo/         → src/components/seo/
 *   bmj-next/src/components/homepage/    → src/components/homepage/
 *   bmj-next/src/components/product/     → src/components/product/
 *   bmj-next/src/components/pdp/         → src/components/pdp/
 *   bmj-next/src/components/knowledge/   → src/components/knowledge/
 *   bmj-next/src/components/account/     → src/components/account/
 *   bmj-next/src/components/checkout/    → src/components/checkout/
 *   bmj-next/src/components/overview/    → src/components/overview/
 *   bmj-next/src/components/layanan/     → src/components/layanan/
 *   bmj-next/src/components/portfolio/   → src/components/portfolio/
 *   bmj-next/src/components/staff/       → src/components/staff/
 *   bmj-next/src/components/auth/        → src/components/auth/
 *   bmj-next/src/components/wishlist/    → src/components/wishlist/
 *   bmj-next/src/components/error/       → src/components/error/
 *   bmj-next/src/components/loading/     → src/components/loading/
 */
const fs = require("fs");
const path = require("path");

const BMJ_SRC = path.resolve(__dirname, "..", "..", "bmj-next", "src", "components");
const TARGET = path.resolve(__dirname, "..", "src", "components");

// Directory mappings: [source_subdir, target_subdir]
const MAPPINGS = [
  ["layout", "storefront/layout"],
  ["cart", "storefront/cart"],
  ["seo", "seo"],
  ["homepage", "homepage"],
  ["product", "product"],
  ["pdp", "pdp"],
  ["knowledge", "knowledge"],
  ["knowledge/article", "knowledge/article"],
  ["account", "account"],
  ["checkout", "checkout"],
  ["overview", "overview"],
  ["layanan", "layanan"],
  ["portfolio", "portfolio"],
  ["portfolio/detail", "portfolio/detail"],
  ["staff", "staff"],
  ["staff/PagesEditor", "staff/PagesEditor"],
  ["auth", "auth"],
  ["wishlist", "wishlist"],
  ["error", "error"],
  ["loading", "loading"],
];

let totalCopied = 0;
let totalSkipped = 0;

for (const [srcSub, tgtSub] of MAPPINGS) {
  const srcDir = path.join(BMJ_SRC, srcSub);
  const tgtDir = path.join(TARGET, tgtSub);

  if (!fs.existsSync(srcDir)) {
    console.log(`⚠️  Source not found: ${srcSub}`);
    continue;
  }

  // Create target directory
  fs.mkdirSync(tgtDir, { recursive: true });

  // Copy only files (not subdirs — those are handled by separate mapping entries)
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    // Skip .gitkeep, README.md
    if (entry.name === ".gitkeep" || entry.name === "README.md") continue;

    const srcFile = path.join(srcDir, entry.name);
    const tgtFile = path.join(tgtDir, entry.name);

    if (fs.existsSync(tgtFile)) {
      totalSkipped++;
      continue;
    }

    fs.copyFileSync(srcFile, tgtFile);
    totalCopied++;
  }

  console.log(`✅ ${srcSub} → ${tgtSub}`);
}

console.log(`\n📦 Copied: ${totalCopied} files, Skipped: ${totalSkipped} (already exist)`);

// ── Step 2: Copy assets ──
console.log("\n🎨 Copying assets...");

// Copy src/assets/images/
const assetsSrc = path.resolve(__dirname, "..", "..", "bmj-next", "src", "assets");
const assetsTgt = path.resolve(__dirname, "..", "src", "assets");

function copyDirRecursive(src, tgt) {
  if (!fs.existsSync(src)) return 0;
  fs.mkdirSync(tgt, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const tgtPath = path.join(tgt, entry.name);
    if (entry.isDirectory()) {
      count += copyDirRecursive(srcPath, tgtPath);
    } else {
      if (!fs.existsSync(tgtPath)) {
        fs.copyFileSync(srcPath, tgtPath);
        count++;
      }
    }
  }
  return count;
}

const assetCount = copyDirRecursive(assetsSrc, assetsTgt);
console.log(`✅ Assets: ${assetCount} files copied`);

// Copy public/images/
const pubImgSrc = path.resolve(__dirname, "..", "..", "bmj-next", "public", "images");
const pubImgTgt = path.resolve(__dirname, "..", "public", "images");
const pubImgCount = copyDirRecursive(pubImgSrc, pubImgTgt);
console.log(`✅ Public images: ${pubImgCount} files copied`);

// Copy public/uploads/
const pubUpSrc = path.resolve(__dirname, "..", "..", "bmj-next", "public", "uploads");
const pubUpTgt = path.resolve(__dirname, "..", "public", "uploads");
const pubUpCount = copyDirRecursive(pubUpSrc, pubUpTgt);
console.log(`✅ Public uploads: ${pubUpCount} files copied`);

console.log("\n✨ Phase 3 copy complete!");
