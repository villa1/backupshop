/**
 * fix-revalidate.cjs
 * Next.js 16 breaking change: revalidateTag(tag) now requires 2 args: revalidateTag(tag, "max")
 * The single-argument form is deprecated.
 * Also handles revalidatePath(path) -> already valid in Next.js 16 (1 arg OK for simple paths)
 */
const fs = require("fs");
const path = require("path");

const actionsDir = path.join(__dirname, "..", "src", "shared", "lib", "actions");
const dataDir = path.join(__dirname, "..", "src", "shared", "lib", "data");

function fixRevalidateTag(dir) {
  if (!fs.existsSync(dir)) return 0;
  let totalFixes = 0;

  const files = fs.readdirSync(dir, { recursive: true });
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (!fs.statSync(fullPath).isFile()) continue;
    if (!fullPath.endsWith(".ts") && !fullPath.endsWith(".tsx")) continue;

    let content = fs.readFileSync(fullPath, "utf-8");
    const original = content;

    // Fix revalidateTag("tag") -> revalidateTag("tag", "max")
    // Matches: revalidateTag("anything") or revalidateTag('anything') with only 1 arg
    const revalidateTagRegex = /revalidateTag\(([^,)]+)\)/g;
    content = content.replace(revalidateTagRegex, (match, arg) => {
      // Skip if already has 2 args (shouldn't match due to regex, but safety)
      if (match.includes(",")) return match;
      totalFixes++;
      return `revalidateTag(${arg}, "max")`;
    });

    if (content !== original) {
      fs.writeFileSync(fullPath, content, "utf-8");
      const fixes = (content.match(/revalidateTag\(/g) || []).length;
      console.log(`✅ Fixed: ${path.relative(path.join(__dirname, ".."), fullPath)}`);
    }
  }
  return totalFixes;
}

console.log("🔧 Fixing revalidateTag() calls for Next.js 16...\n");

let total = 0;
total += fixRevalidateTag(actionsDir);
total += fixRevalidateTag(dataDir);

console.log(`\n✨ Done! Fixed ${total} revalidateTag() calls.`);
