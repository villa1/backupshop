/**
 * fix-relative-imports.cjs
 *
 * Fixes relative imports that broke during the relocation.
 * These were relative paths like ../storefront/layout/ which
 * were correct when components lived in src/components/ but
 * are now wrong since everything is under src/shared/components/storefront/.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SHARED_COMPONENTS = path.join(ROOT, "src", "shared", "components");

// Map of broken relative → correct relative patterns
const fixes = [
  // Homepage components reference layout via ../storefront/layout/ → ../layout/
  {
    dir: "storefront/homepage",
    from: "../storefront/layout/",
    to: "../layout/",
  },
  // PDP MobileBottomBar references layout context via ../storefront/layout/ → ../layout/
  {
    dir: "storefront/pdp",
    from: "../storefront/layout/",
    to: "../layout/",
  },
  // PDP ProductCTA references cart via ../storefront/cart → ../cart
  {
    dir: "storefront/pdp",
    from: "../storefront/cart",
    to: "../cart",
  },
  // Product components reference cart via ../storefront/cart/ → ../cart/
  {
    dir: "storefront/product",
    from: "../storefront/cart/",
    to: "../cart/",
  },
  // Navbar references wishlist via ../../wishlist/ → ../wishlist/ (now inside storefront/)
  {
    dir: "storefront/layout",
    from: "../../wishlist/",
    to: "../wishlist/",
  },
];

let totalFixed = 0;

for (const fix of fixes) {
  const dir = path.join(SHARED_COMPONENTS, fix.dir);
  if (!fs.existsSync(dir)) continue;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) continue;
    if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;

    const filePath = path.join(dir, entry.name);
    let content = fs.readFileSync(filePath, "utf-8");
    const original = content;

    const escaped = fix.from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    content = content.replace(new RegExp(escaped, "g"), fix.to);

    if (content !== original) {
      fs.writeFileSync(filePath, content, "utf-8");
      console.log(`✅ ${fix.dir}/${entry.name}: "${fix.from}" → "${fix.to}"`);
      totalFixed++;
    }
  }
}

console.log(`\n✨ Fixed ${totalFixed} relative imports.`);
