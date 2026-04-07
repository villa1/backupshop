/**
 * fix-component-imports-v2.cjs
 * Second pass: fixes remaining import issues after Phase 3 copy.
 *
 * Categories:
 * 1. @/types/* → @/shared/lib/data/types/*
 * 2. @/components/XYZ/Abc intra-component → relative ./Abc
 * 3. Missing hooks: useCart, useWishlist, useOverlay, useScrollReveal, useSearchSuggestions
 * 4. @/components/cart → @/components/storefront/cart (barrel imports)
 * 5. roleId → role, ROLE_IDS.CUSTOMER → "user"
 * 6. @/lib/actions/* missed by first pass
 */
const fs = require("fs");
const path = require("path");

const COMPONENTS_DIR = path.join(__dirname, "..", "src", "components");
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

  // ── 1. @/types/* → @/shared/lib/data/types/* ──
  content = content.replace(/from\s+["']@\/types\//g, 'from "@/shared/lib/data/types/');

  // ── 2. @/lib/actions/* (missed by first pass, single-quoted) ──
  content = content.replace(/from\s+['"]@\/lib\/actions\//g, 'from "@/shared/lib/actions/');
  content = content.replace(/from\s+['"]@\/lib\/data\//g, 'from "@/shared/lib/data/');
  content = content.replace(/from\s+['"]@\/lib\/utils\//g, 'from "@/shared/lib/utils/');
  content = content.replace(/from\s+['"]@\/lib\/utils['"]/g, 'from "@/shared/lib/utils"');
  content = content.replace(/from\s+['"]@\/lib\/constants\//g, 'from "@/shared/lib/constants/');
  content = content.replace(/from\s+['"]@\/lib\/validations\//g, 'from "@/shared/lib/validations/');
  content = content.replace(/from\s+['"]@\/lib\/schemas\//g, 'from "@/shared/lib/schemas/');

  // ── 3. Fix hook casing: useCart → use-cart, etc ──
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useCart["']/g,
    'from "@/shared/hooks/use-cart"'
  );
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useWishlist["']/g,
    'from "@/shared/hooks/use-wishlist"'
  );
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useScrollReveal["']/g,
    'from "@/shared/hooks/use-scroll-reveal"'
  );
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useSearchSuggestions["']/g,
    'from "@/shared/hooks/use-search-suggestions"'
  );
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useOverlay["']/g,
    'from "@/shared/hooks/use-overlay"'
  );

  // ── 4. Intra-component absolute → relative imports ──
  const relDir = path
    .relative(path.join(__dirname, "..", "src"), path.dirname(filePath))
    .replace(/\\/g, "/");

  // @/components/pdp/X → relative if in pdp dir
  if (relDir.startsWith("components/pdp")) {
    content = content.replace(/from\s+["']@\/components\/pdp\/([^"']+)["']/g, 'from "./$1"');
  }

  // @/components/knowledge/article/X → relative if in knowledge/article
  if (relDir.startsWith("components/knowledge/article")) {
    content = content.replace(
      /from\s+["']@\/components\/knowledge\/article\/([^"']+)["']/g,
      'from "./$1"'
    );
  }

  // @/components/account/X → relative if in account dir
  if (relDir.startsWith("components/account")) {
    content = content.replace(/from\s+["']@\/components\/account\/([^"']+)["']/g, 'from "./$1"');
  }

  // @/components/checkout/X → relative if in checkout dir
  if (relDir.startsWith("components/checkout")) {
    content = content.replace(/from\s+["']@\/components\/checkout\/([^"']+)["']/g, 'from "./$1"');
  }

  // @/components/product/X from other dirs
  content = content.replace(
    /from\s+["']@\/components\/product\/([^"']+)["']/g,
    'from "@/components/product/$1"'
  );

  // @/components/cart (barrel) → @/components/storefront/cart
  content = content.replace(
    /from\s+["']@\/components\/cart["']/g,
    'from "@/components/storefront/cart"'
  );
  content = content.replace(
    /from\s+["']@\/components\/cart\/([^"']+)["']/g,
    'from "@/components/storefront/cart/$1"'
  );

  // @/components/storefront/cart/CartButton → relative if in storefront/layout
  if (relDir.startsWith("components/storefront/layout")) {
    content = content.replace(
      /from\s+["']@\/components\/storefront\/cart\/([^"']+)["']/g,
      'from "../cart/$1"'
    );
    content = content.replace(
      /from\s+["']@\/components\/storefront\/layout\/([^"']+)["']/g,
      'from "./$1"'
    );
    content = content.replace(
      /from\s+["']@\/components\/wishlist\/([^"']+)["']/g,
      'from "@/components/wishlist/$1"'
    );
  }

  // ── 5. RBAC v3.2: roleId → role, ROLE_IDS.CUSTOMER → "user" ──
  // session.user.roleId → session.user.role
  content = content.replace(/\.roleId\b/g, ".role");
  // ROLE_IDS.CUSTOMER → "user"
  content = content.replace(/ROLE_IDS\.CUSTOMER/g, '"user"');
  // !== ROLE_IDS.CUSTOMER → !== "user"  (already handled above)

  // ── 6. Fix any remaining mixed-quote imports ──
  content = content.replace(/from\s+"([^"]*?)'/g, (match, p1) => `from "${p1}"`);

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf-8");
    const relPath = path.relative(path.join(__dirname, ".."), filePath);
    console.log(`✅ ${relPath}`);
    filesFixed++;
  }
}

console.log("🔧 Fixing component imports (pass 2)...\n");
processDir(COMPONENTS_DIR);
console.log(`\n✨ Fixed ${filesFixed} files.`);
