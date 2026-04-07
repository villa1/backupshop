/**
 * fix-async-params.cjs
 *
 * Next.js 16 Breaking Change: `params` in page.tsx is now a Promise.
 * BMJ was on Next.js 14 where params was synchronous.
 *
 * Per Next.js 16 docs:
 *   type Props = { params: Promise<{ slug: string }> }
 *   const { slug } = await props.params;
 *
 * This script finds all page/layout files with `params.slug`, `params.id`,
 * `params.pageKey`, `params.orderId` and converts them to await the params.
 */
const fs = require("fs");
const path = require("path");

const SRC = path.resolve(__dirname, "..", "src");

function getAllFiles(dir, filter) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next"].includes(entry.name)) continue;
      results.push(...getAllFiles(full, filter));
    } else if (filter(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

// Find all page.tsx and layout.tsx files
const pageFiles = getAllFiles(path.join(SRC, "app"), (name) =>
  ["page.tsx", "layout.tsx", "error.tsx", "not-found.tsx"].includes(name)
);

let fixed = 0;

for (const file of pageFiles) {
  let content = fs.readFileSync(file, "utf-8");
  const original = content;

  // Skip files that don't use params
  if (!content.includes("params")) continue;

  // --- Fix 1: Type declaration ---
  // Change: { params: { slug: string } } → { params: Promise<{ slug: string }> }
  // Change: { params: { id: string } }   → { params: Promise<{ id: string }> }
  // etc.
  content = content.replace(
    /params:\s*\{\s*(\w+):\s*string\s*\}/g,
    "params: Promise<{ $1: string }>"
  );

  // Also handle Props type alias:
  // type Props = { params: { slug: string } } → type Props = { params: Promise<{ slug: string }> }
  // Already handled by above regex

  // --- Fix 2: Destructure with await ---
  // For function signatures like:
  //   async function Page({ params }: Props)
  // We need to change params.slug → (await params).slug or destructure

  // Strategy: Add `const resolvedParams = await params;` after function opening
  // and replace `params.slug` with `resolvedParams.slug` etc.

  // Check if the function already awaits params
  if (content.includes("await params") || content.includes("await props.params")) {
    // Already migrated
    if (content !== original) {
      fs.writeFileSync(file, content, "utf-8");
      const rel = path.relative(SRC, file);
      console.log(`✅ ${rel} (type only)`);
      fixed++;
    }
    continue;
  }

  // Find param property accesses like params.slug, params.id, params.pageKey, params.orderId
  const paramAccessPattern = /params\.(slug|id|pageKey|orderId)/;
  if (!paramAccessPattern.test(content)) {
    if (content !== original) {
      fs.writeFileSync(file, content, "utf-8");
      const rel = path.relative(SRC, file);
      console.log(`✅ ${rel} (type only)`);
      fixed++;
    }
    continue;
  }

  // For functions that destructure { params } in the signature
  // We need to:
  // 1. Keep { params } in signature
  // 2. Add `const { slug } = await params;` (or id, pageKey, etc.)
  // 3. Replace all `params.slug` with just `slug`

  // Detect which param keys are used
  const usedKeys = new Set();
  const keyPattern = /params\.(\w+)/g;
  let match;
  while ((match = keyPattern.exec(content)) !== null) {
    usedKeys.add(match[1]);
  }

  if (usedKeys.size === 0) continue;

  const keys = [...usedKeys];

  // Find the function body start — look for the first { after the function declaration
  // We'll insert the await destructure right after the opening {

  // For generateMetadata and the default export function
  // Pattern: async function FuncName({ params }: Props) {
  //   or: async function FuncName({ params }: { params: ... }) {

  // Insert await params destructure after the function's opening brace
  // Look for patterns like `}: Props) {` or `}: { params...`) {`
  const funcOpenPattern = /(\}\s*(?::\s*\w+)?\s*\)\s*(?::\s*[^{]+)?\s*\{)/g;

  // Try a simpler approach: replace all `params.KEY` with just `KEY`
  // and add destructuring at the top of each function

  // For generateMetadata:
  content = content.replace(
    /(export\s+async\s+function\s+generateMetadata\s*\(\s*\{\s*params\s*\}\s*(?::\s*[^)]+)?\s*\)\s*(?::\s*[^{]+)?\s*\{)/g,
    (match) => {
      return match + `\n    const { ${keys.join(", ")} } = await params;`;
    }
  );

  // For generateStaticParams — this one doesn't use params, skip

  // For the default export function (Page component):
  content = content.replace(
    /(export\s+default\s+async\s+function\s+\w+\s*\(\s*\{\s*params\s*\}\s*(?::\s*[^)]+)?\s*\)\s*(?::\s*[^{]+)?\s*\{)/g,
    (match) => {
      return match + `\n    const { ${keys.join(", ")} } = await params;`;
    }
  );

  // Now replace all params.KEY with just KEY
  for (const key of keys) {
    content = content.replace(new RegExp(`params\\.${key}`, "g"), key);
  }

  if (content !== original) {
    fs.writeFileSync(file, content, "utf-8");
    const rel = path.relative(SRC, file);
    console.log(`✅ ${rel} (await params + ${keys.join(", ")})`);
    fixed++;
  }
}

console.log(`\n✨ Fixed ${fixed} files for Next.js 16 async params.`);
