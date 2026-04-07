/**
 * fix-route-imports.cjs
 * Fixes import paths in route files and views that were copied from BMJ
 */
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "..", "src");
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

  // @/lib/ → @/shared/lib/
  content = content.replace(/from\s+["']@\/lib\//g, 'from "@/shared/lib/');
  // import("@/lib/...") → dynamic imports
  content = content.replace(/import\(["']@\/lib\//g, 'import("@/shared/lib/');

  // @/components/ui/ → @/shared/ui/
  content = content.replace(/from\s+["']@\/components\/ui\//g, 'from "@/shared/ui/');

  // @/hooks/ → @/shared/hooks/
  content = content.replace(/from\s+["']@\/hooks\//g, 'from "@/shared/hooks/');

  // @/types/ → @/shared/lib/data/types/
  content = content.replace(/from\s+["']@\/types\//g, 'from "@/shared/lib/data/types/');

  // @/components/layout/ → @/components/storefront/layout/
  content = content.replace(
    /from\s+["']@\/components\/layout\//g,
    'from "@/components/storefront/layout/'
  );

  // @/components/cart/ → @/components/storefront/cart/
  content = content.replace(
    /from\s+["']@\/components\/cart\//g,
    'from "@/components/storefront/cart/'
  );

  // Hook casing
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useCart["']/g,
    'from "@/shared/hooks/use-cart"'
  );
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useWishlist["']/g,
    'from "@/shared/hooks/use-wishlist"'
  );
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useOverlay["']/g,
    'from "@/shared/hooks/use-overlay"'
  );
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useScrollReveal["']/g,
    'from "@/shared/hooks/use-scroll-reveal"'
  );
  content = content.replace(
    /from\s+["']@\/shared\/hooks\/useSearchSuggestions["']/g,
    'from "@/shared/hooks/use-search-suggestions"'
  );

  // RBAC v3.2: roleId → role, ROLE_IDS.CUSTOMER → "user"
  content = content.replace(/\.roleId\b/g, ".role");
  content = content.replace(/ROLE_IDS\.CUSTOMER/g, '"user"');

  // Auth import: @/lib/auth → @/shared/lib/auth/next-auth-options
  content = content.replace(
    /from\s+["']@\/shared\/lib\/auth["']/g,
    'from "@/shared/lib/auth/next-auth-options"'
  );
  content = content.replace(/\bauthOptions\b/g, "nextAuthOptions");

  // Fix mixed quotes
  content = content.replace(/from\s+"([^"]*?)'/g, (m, p1) => `from "${p1}"`);

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf-8");
    const relPath = path.relative(path.join(__dirname, ".."), filePath);
    console.log("✅", relPath);
    filesFixed++;
  }
}

console.log("🔧 Fixing route & view imports...\n");

// Fix route files
processDir(path.join(SRC, "app", "(public)"));
processDir(path.join(SRC, "app", "auth"));
processDir(path.join(SRC, "app", "(protected)"));
processDir(path.join(SRC, "app", "api"));

// Fix views
processDir(path.join(SRC, "views"));

// Fix global-error.tsx and providers.tsx
processFile(path.join(SRC, "app", "global-error.tsx"));
processFile(path.join(SRC, "app", "providers.tsx"));

console.log(`\n✨ Fixed ${filesFixed} files.`);
