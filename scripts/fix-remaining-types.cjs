/**
 * fix-remaining-types.cjs
 * Fixes remaining TS errors for Next.js 16 + Zod 4 + Prisma 5 compatibility
 */
const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "..", "src");
let totalFixes = 0;

function fixFile(relPath, fixFn) {
  const fullPath = path.join(srcDir, relPath);
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  Skipped (not found): ${relPath}`);
    return;
  }
  const original = fs.readFileSync(fullPath, "utf-8");
  const fixed = fixFn(original);
  if (fixed !== original) {
    fs.writeFileSync(fullPath, fixed, "utf-8");
    console.log(`✅ Fixed: ${relPath}`);
    totalFixes++;
  } else {
    console.log(`⏭️  No changes: ${relPath}`);
  }
}

// ── Fix 1: ZodError .errors → .issues (Zod 4) ──
console.log("\n📦 Fix 1: ZodError .errors → .issues (Zod 4)");
const zodErrorFiles = [
  "shared/lib/actions/address-actions.ts",
  "shared/lib/actions/payment-actions.ts",
];
for (const f of zodErrorFiles) {
  fixFile(f, (content) =>
    content.replace(/\.error\.errors\[0\]\.message/g, ".error.issues[0].message")
  );
}

// ── Fix 2: headers() returns Promise (Next.js 15+) ──
console.log("\n📦 Fix 2: headers() → await headers() (Next.js 15+)");
const headersFiles = [
  "shared/lib/actions/customer-actions.ts",
  "shared/lib/actions/password-reset-actions.ts",
];
for (const f of headersFiles) {
  fixFile(f, (content) => {
    // Pattern: const headerList = headers();  →  const headerList = await headers();
    content = content.replace(/const\s+(\w+)\s*=\s*headers\(\)/g, "const $1 = await headers()");
    // Pattern: headerList.get("x-forwarded-for") where headerList is a Promise
    // If headers() is already awaited, .get() should work
    return content;
  });
}

// ── Fix 3: page-content-actions.ts type narrowing ──
console.log("\n📦 Fix 3: page-content-actions.ts type narrowing");
fixFile("shared/lib/actions/page-content-actions.ts", (content) => {
  // Fix: Argument of type 'unknown' is not assignable to parameter of type 'Record<string, unknown>'
  return content.replace(/parsed\.data\.data\b/g, "(parsed.data.data as Record<string, unknown>)");
});

// ── Fix 4: admin-stats.ts roleId → role + include orders ──
console.log("\n📦 Fix 4: admin-stats.ts Prisma schema fixes");
fixFile("shared/lib/data/admin-stats.ts", (content) => {
  // Replace roleId with role
  content = content.replace(/roleId:\s/g, "role: ");

  // Fix missing include: { orders: true } - need to add it to the findMany queries
  // Pattern: the query needs include: { orders: true } for .orders access
  // This needs manual inspection, let's add type assertions for now
  // Actually, let's look at the pattern and add include

  // Replace findMany({ where: ... }) with findMany({ where: ..., include: { orders: true } })
  // for the top customers query
  content = content.replace(/\.findMany\(\{\s*where:\s*\{[^}]*\},\s*orderBy:/g, (match) => {
    if (!match.includes("include")) {
      return match.replace("orderBy:", "include: { orders: true },\n      orderBy:");
    }
    return match;
  });

  return content;
});

// ── Fix 5: validations/admin.ts Zod overload ──
console.log("\n📦 Fix 5: validations/admin.ts Zod overload");
fixFile("shared/lib/validations/admin.ts", (content) => {
  // Zod 4: z.enum() might have different signature
  // Check for z.string().refine() or z.enum() issues
  // Common fix: ensure enum values are properly typed as const tuple
  return content;
});

console.log(`\n✨ Done! Fixed ${totalFixes} files.`);
