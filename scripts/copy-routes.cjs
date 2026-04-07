/**
 * copy-routes.cjs
 * Phase 4: Copy route files from BMJ → migration-project
 * Also copies views directory
 */
const fs = require("fs");
const path = require("path");

const BMJ_APP = path.resolve(__dirname, "..", "..", "bmj-next", "src", "app");
const BMJ_SRC = path.resolve(__dirname, "..", "..", "bmj-next", "src");
const TARGET_APP = path.resolve(__dirname, "..", "src", "app");
const TARGET_SRC = path.resolve(__dirname, "..", "src");
let totalCopied = 0;

function copyFile(src, dst) {
  if (!fs.existsSync(src)) return false;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (fs.existsSync(dst)) return false;
  fs.copyFileSync(src, dst);
  totalCopied++;
  return true;
}

// ── 1. Copy views directory ──
console.log("📦 Copying views...");
const viewsSrc = path.join(BMJ_SRC, "views");
const viewsTgt = path.join(TARGET_SRC, "views");
if (fs.existsSync(viewsSrc)) {
  fs.mkdirSync(viewsTgt, { recursive: true });
  for (const f of fs.readdirSync(viewsSrc)) {
    if (copyFile(path.join(viewsSrc, f), path.join(viewsTgt, f))) {
      console.log("  ✅", f);
    }
  }
}

// ── 2. Copy storefront route files → (public) ──
console.log("\n📦 Copying public routes...");
const ROUTE_MAP = [
  // [bmj source path (under storefront), target path (under public)]
  ["product/page.tsx", "product/page.tsx"],
  ["product/loading.tsx", "product/loading.tsx"],
  ["product/[slug]/page.tsx", "product/[slug]/page.tsx"],
  ["product/[slug]/error.tsx", "product/[slug]/error.tsx"],
  ["product/[slug]/not-found.tsx", "product/[slug]/not-found.tsx"],
  ["knowledge/page.tsx", "knowledge/page.tsx"],
  ["knowledge/[slug]/page.tsx", "knowledge/[slug]/page.tsx"],
  ["knowledge/[slug]/error.tsx", "knowledge/[slug]/error.tsx"],
  ["knowledge/[slug]/not-found.tsx", "knowledge/[slug]/not-found.tsx"],
  ["layanan/page.tsx", "layanan/page.tsx"],
  ["overview/page.tsx", "overview/page.tsx"],
  ["portfolio/page.tsx", "portfolio/page.tsx"],
  ["portfolio/[slug]/page.tsx", "portfolio/[slug]/page.tsx"],
  ["portfolio/[slug]/error.tsx", "portfolio/[slug]/error.tsx"],
  ["portfolio/[slug]/not-found.tsx", "portfolio/[slug]/not-found.tsx"],
  ["staff/[id]/page.tsx", "staff/[id]/page.tsx"],
  ["staff/[id]/loading.tsx", "staff/[id]/loading.tsx"],
  // Loading & error for storefront
  ["loading.tsx", "loading.tsx"],
  ["error.tsx", "error.tsx"],
];

for (const [src, dst] of ROUTE_MAP) {
  const srcPath = path.join(BMJ_APP, "(storefront)", src);
  const dstPath = path.join(TARGET_APP, "(public)", dst);
  if (copyFile(srcPath, dstPath)) {
    console.log("  ✅", dst);
  } else if (!fs.existsSync(srcPath)) {
    console.log("  ⚠️  Not found:", src);
  }
}

// ── 3. Copy auth routes ──
console.log("\n📦 Copying auth routes...");
const AUTH_MAP = [
  ["login/page.tsx", "login/page.tsx"],
  ["register/page.tsx", "register/page.tsx"],
  ["forgot-password/page.tsx", "forgot-password/page.tsx"],
  ["reset-password/page.tsx", "reset-password/page.tsx"],
];

for (const [src, dst] of AUTH_MAP) {
  const srcPath = path.join(BMJ_APP, "(storefront)", src);
  const dstPath = path.join(TARGET_APP, "auth", dst);
  if (copyFile(srcPath, dstPath)) {
    console.log("  ✅", dst);
  } else if (!fs.existsSync(srcPath)) {
    console.log("  ⚠️  Not found:", src);
  }
}

// ── 4. Copy protected user routes ──
console.log("\n📦 Copying protected user routes...");
const USER_MAP = [
  ["account/page.tsx", "account/page.tsx"],
  ["account/layout.tsx", "account/layout.tsx"],
  ["checkout/page.tsx", "checkout/page.tsx"],
  ["checkout/layout.tsx", "checkout/layout.tsx"],
  ["checkout/loading.tsx", "checkout/loading.tsx"],
  ["checkout/error.tsx", "checkout/error.tsx"],
  ["dashboard/page.tsx", "dashboard/page.tsx"],
  ["wishlist/page.tsx", "wishlist/page.tsx"],
];

for (const [src, dst] of USER_MAP) {
  const srcPath = path.join(BMJ_APP, "(storefront)", src);
  const dstPath = path.join(TARGET_APP, "(protected)", "@user", dst);
  if (copyFile(srcPath, dstPath)) {
    console.log("  ✅ @user/", dst);
  } else if (!fs.existsSync(srcPath)) {
    console.log("  ⚠️  Not found:", src);
  }
}

// ── 5. Copy admin/staff routes (manage/) ──
console.log("\n📦 Copying admin routes...");
const MANAGE_MAP = [
  ["manage/page.tsx", "dashboard/page.tsx"],
  ["manage/products/page.tsx", "dashboard/products/page.tsx"],
  ["manage/orders/page.tsx", "dashboard/orders/page.tsx"],
  ["manage/customers/page.tsx", "dashboard/customers/page.tsx"],
  ["manage/reviews/page.tsx", "dashboard/reviews/page.tsx"],
  ["manage/coupons/page.tsx", "dashboard/coupons/page.tsx"],
  ["manage/content/page.tsx", "dashboard/content/page.tsx"],
  ["manage/pages/page.tsx", "pages/page.tsx"],
  ["manage/pages/[pageKey]/page.tsx", "pages/[pageKey]/page.tsx"],
];

for (const [src, dst] of MANAGE_MAP) {
  const srcPath = path.join(BMJ_APP, src);
  const dstPath = path.join(TARGET_APP, "(protected)", "@admin", dst);
  if (copyFile(srcPath, dstPath)) {
    console.log("  ✅ @admin/", dst);
  } else if (!fs.existsSync(srcPath)) {
    console.log("  ⚠️  Not found:", src);
  }
}

// ── 6. Copy API routes ──
console.log("\n📦 Copying API routes...");
const API_MAP = [
  ["api/upload/route.ts", "api/upload/route.ts"],
  ["api/revalidate/route.ts", "api/revalidate/route.ts"],
];

for (const [src, dst] of API_MAP) {
  const srcPath = path.join(BMJ_APP, src);
  const dstPath = path.join(TARGET_APP, dst);
  if (copyFile(srcPath, dstPath)) {
    console.log("  ✅", dst);
  } else if (!fs.existsSync(srcPath)) {
    console.log("  ⚠️  Not found:", src);
  }
}

// ── 7. Copy global-error.tsx ──
console.log("\n📦 Copying global error boundary...");
const globalErr = path.join(BMJ_APP, "global-error.tsx");
if (copyFile(globalErr, path.join(TARGET_APP, "global-error.tsx"))) {
  console.log("  ✅ global-error.tsx");
}

// ── 8. Copy providers.tsx ──
const providers = path.join(BMJ_APP, "providers.tsx");
if (copyFile(providers, path.join(TARGET_APP, "providers.tsx"))) {
  console.log("  ✅ providers.tsx");
}

console.log(`\n✨ Phase 4 copy complete! Total: ${totalCopied} files copied.`);
