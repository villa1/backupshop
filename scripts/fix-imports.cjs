const fs = require("fs");
const path = require("path");

// Directories to scan
const dirs = [
  "src/shared/lib/actions",
  "src/shared/lib/data",
  "src/shared/lib/data/types",
  "src/shared/lib/validations",
  "src/shared/lib/schemas",
  "src/shared/lib/email",
  "src/shared/lib/email/templates",
  "src/shared/lib/storage",
  "src/shared/lib/constants",
  "src/shared/hooks",
];

// Additional replacements (round 2)
const replacements = [
  // Auth helpers — map to boilerplate auth location
  ["@/lib/auth-helpers", "@/shared/lib/auth/auth-helpers"],
  ["@/lib/auth", "@/shared/lib/auth"],
  // Catch any remaining @/lib/ patterns
  ["@/lib/data/", "@/shared/lib/data/"],
  ["@/lib/actions/", "@/shared/lib/actions/"],
  ["@/lib/validations/", "@/shared/lib/validations/"],
  ["@/lib/schemas/", "@/shared/lib/schemas/"],
  ["@/lib/email/", "@/shared/lib/email/"],
  ["@/lib/storage/", "@/shared/lib/storage/"],
  ["@/lib/constants/", "@/shared/lib/constants/"],
  ["@/lib/prisma", "@/shared/lib/prisma"],
  ["@/lib/rate-limit", "@/shared/lib/rate-limit"],
  ["@/lib/utils", "@/shared/lib/utils"],
  ["@/types/", "@/shared/lib/data/types/"],
  ["@/hooks/", "@/shared/hooks/"],
  ["@/components/ui/", "@/shared/ui/"],
];

const rootDir = path.resolve(__dirname, "..");
let totalFixed = 0;
let totalFiles = 0;

for (const dir of dirs) {
  const absDir = path.join(rootDir, dir);
  if (!fs.existsSync(absDir)) continue;

  const files = fs.readdirSync(absDir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));

  for (const file of files) {
    const filePath = path.join(absDir, file);
    let content = fs.readFileSync(filePath, "utf-8");
    let changed = false;

    for (const [from, to] of replacements) {
      if (content.includes(from)) {
        content = content.replaceAll(from, to);
        changed = true;
      }
    }

    if (changed) {
      fs.writeFileSync(filePath, content, "utf-8");
      totalFixed++;
      console.log(`  Fixed: ${dir}/${file}`);
    }
    totalFiles++;
  }
}

console.log(`\n✅ Import fix round 2 complete!`);
console.log(`   Scanned: ${totalFiles} files`);
console.log(`   Fixed:   ${totalFixed} files`);
