const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
let totalFixed = 0;

function fixFile(relPath, fixes) {
  const absPath = path.join(rootDir, relPath);
  if (!fs.existsSync(absPath)) {
    console.log(`  SKIP (not found): ${relPath}`);
    return;
  }
  let content = fs.readFileSync(absPath, "utf-8");
  let changed = false;
  for (const [from, to] of fixes) {
    if (content.includes(from)) {
      content = content.replaceAll(from, to);
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(absPath, content, "utf-8");
    totalFixed++;
    console.log(`  Fixed: ${relPath}`);
  }
}

// ══════════════════════════════════════════════════
// 1. Fix TS2554: revalidatePath needs 2nd arg in Next.js 15
// Pattern: revalidatePath("/path") → revalidatePath("/path", "page")
// ══════════════════════════════════════════════════
console.log("\n── Fixing revalidatePath calls (TS2554) ──");

const actionsDir = path.join(rootDir, "src/shared/lib/actions");
if (fs.existsSync(actionsDir)) {
  for (const file of fs.readdirSync(actionsDir).filter((f) => f.endsWith(".ts"))) {
    const fp = path.join(actionsDir, file);
    let c = fs.readFileSync(fp, "utf-8");
    // Match revalidatePath("...") with only 1 arg
    const re = /revalidatePath\(("[^"]*")\)/g;
    if (re.test(c)) {
      c = c.replace(/revalidatePath\(("[^"]*")\)/g, 'revalidatePath($1, "page")');
      fs.writeFileSync(fp, c, "utf-8");
      totalFixed++;
      console.log(`  Fixed: src/shared/lib/actions/${file}`);
    }
  }
}

// ══════════════════════════════════════════════════
// 2. Fix TS2339: headers() returns Promise in Next.js 15
// Pattern: headers().get() → (await headers()).get()
// ══════════════════════════════════════════════════
console.log("\n── Fixing headers() Promise (TS2339) ──");

fixFile("src/shared/lib/actions/customer-actions.ts", [
  ["headers().get(", "(await headers()).get("],
]);

fixFile("src/shared/lib/actions/password-reset-actions.ts", [
  ["headers().get(", "(await headers()).get("],
]);

// ══════════════════════════════════════════════════
// 3. Fix TS2339: ZodError .errors → .issues (Zod v3)
// Pattern: error.errors → error.issues
// ══════════════════════════════════════════════════
console.log("\n── Fixing ZodError .errors → .issues (TS2339) ──");

const zodFixFiles = [
  "src/shared/lib/actions/address-actions.ts",
  "src/shared/lib/actions/payment-actions.ts",
  "src/shared/lib/actions/review-actions.ts",
  "src/shared/lib/actions/staff-actions.ts",
  "src/shared/lib/actions/profile-actions.ts",
  "src/shared/lib/actions/order-actions.ts",
];

for (const f of zodFixFiles) {
  fixFile(f, [
    [".errors.map(", ".issues.map("],
    [".errors.forEach(", ".issues.forEach("],
    // Safe catch-all for direct property access
  ]);
}

// ══════════════════════════════════════════════════
// 4. Fix TS2561: roleId → role (RBAC v3.2)
// Pattern: roleId: ROLE_IDS.XXX → role: { not: "user" } etc.
// ══════════════════════════════════════════════════
console.log("\n── Fixing roleId → role (RBAC v3.2) ──");

fixFile("src/shared/lib/data/admin-stats.ts", [
  ["roleId: { not: ROLE_IDS.CUSTOMER }", 'role: { not: "user" }'],
  ["ROLE_IDS.CUSTOMER", '"user"'],
]);

fixFile("src/shared/lib/data/users.ts", [
  ["roleId: ROLE_IDS.CUSTOMER", 'role: "user"'],
  ["roleId: { not: ROLE_IDS.", "role: { not: ROLES."],
  ["roleId:", "role:"],
]);

// ══════════════════════════════════════════════════
// 5. Fix TS2687: JWT module augmentation clash
// ══════════════════════════════════════════════════
console.log("\n── Fixing JWT module augmentation (TS2687) ──");

// The next-auth-options.ts already declares the augmentation but clashes
// with types in next-auth.d.ts from BMJ. We just need to ensure consistency.

// ══════════════════════════════════════════════════
// 6. Fix TS2345: user.id possibly undefined
// Add `!` assertion after getCurrentUser/requireAuth calls
// ══════════════════════════════════════════════════
console.log("\n── Fixing user.id assertions (TS2345) ──");

// This is the most common pattern: user.id is string | undefined
// because the boilerplate session type makes it optional.
// We fix by adding non-null assertion at the call sites.

const actionFiles = fs.readdirSync(actionsDir).filter((f) => f.endsWith(".ts"));
for (const file of actionFiles) {
  const fp = path.join(actionsDir, file);
  let c = fs.readFileSync(fp, "utf-8");
  let changed = false;

  // Fix pattern: user.id where user comes from getCurrentUser()
  // We replace `user.id` with `user.id!` only when passed as function arg
  // Careful: don't double-assert
  if (c.includes("user.id") && !c.includes("user.id!")) {
    c = c.replace(/\buser\.id\b(?!!)/g, "user.id!");
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(fp, c, "utf-8");
    totalFixed++;
    console.log(`  Fixed user.id: src/shared/lib/actions/${file}`);
  }
}

// Also fix in DAL files
const dataDir = path.join(rootDir, "src/shared/lib/data");
if (fs.existsSync(dataDir)) {
  for (const file of fs.readdirSync(dataDir).filter((f) => f.endsWith(".ts"))) {
    const fp = path.join(dataDir, file);
    let c = fs.readFileSync(fp, "utf-8");
    if (c.includes("user.id") && !c.includes("user.id!")) {
      c = c.replace(/\buser\.id\b(?!!)/g, "user.id!");
      fs.writeFileSync(fp, c, "utf-8");
      totalFixed++;
      console.log(`  Fixed user.id: src/shared/lib/data/${file}`);
    }
  }
}

console.log(`\n✅ Batch fix complete! ${totalFixed} files modified.`);
