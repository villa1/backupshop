# BMJ Components CSS Cleanup Script
# Strips Tailwind v3 directives, duplicate :root, base styles, and keyframes
# that are already defined in globals.css

$inputFile = "c:\Users\bulder\lobable\freshboiler\migration-project\src\app\bmj-components.css"
$outputFile = "c:\Users\bulder\lobable\freshboiler\migration-project\src\app\bmj-components-clean.css"

$content = Get-Content $inputFile -Raw

# 1. Remove @import lines (already in globals.css)
$content = $content -replace "(?m)^@import\s+'material-icons/iconfont/material-icons\.css';\s*\r?\n?", ""
$content = $content -replace "(?m)^@import\s+'material-symbols/outlined\.css';\s*\r?\n?", ""

# 2. Remove @tailwind directives (Tailwind v3 — invalid in v4)
$content = $content -replace "(?m)^@tailwind\s+base;\s*\r?\n?", ""
$content = $content -replace "(?m)^@tailwind\s+components;\s*\r?\n?", ""
$content = $content -replace "(?m)^@tailwind\s+utilities;\s*\r?\n?", ""

# 3. Remove the duplicate header comment block (lines 8-22 area)
$content = $content -replace "(?s)/\*\s*═+\s*\r?\n\s*BMJ Plant Store — Global Design System \(Lovable/Vite SPA Edition\).*?═+\s*\*/", ""

# 4. Remove the micro-interaction section header + duplicate product-card and catalog button transitions
# (already in globals.css lines 310-317)
$content = $content -replace "(?s)/\*\s*─── 1b\. MICRO-INTERACTIONS.*?border-color 0\.2s ease;\s*\r?\n\}", ""

# 5. Remove duplicate :root block (lines 39-124 in bmj-components.css — already in globals.css)
$content = $content -replace "(?s)/\*\s*─── 2\. CSS CUSTOM PROPERTIES.*?─+\s*\*/\s*\r?\n\s*:root\s*\{[^}]*\}", ""

# 6. Remove "Dark mode disabled" comment
$content = $content -replace "(?m)^/\*\s*Dark mode disabled.*?\*/\s*\r?\n?", ""

# 7. Remove duplicate base styles block (body, main, .container-page, .container-bleed, .page-sections)
# These are already in globals.css @layer base
$content = $content -replace "(?s)/\*\s*─── 3\. BASE STYLES.*?─+\s*\*/\s*\r?\n\s*body\s*\{[^}]*\}\s*\r?\n\s*main\s*\{[^}]*\}", ""
# Remove duplicate .container-page and its media query
$content = $content -replace "(?s)\.container-page\s*\{\s*width:\s*100%;\s*max-width:\s*var\(--content-max-w\);[^}]*\}\s*\r?\n\s*@media\s*\(min-width:\s*768px\)\s*\{\s*\.container-page\s*\{[^}]*\}\s*\}", ""
# Remove duplicate .container-bleed and its media query
$content = $content -replace "(?s)\.container-bleed\s*\{\s*max-width:\s*var\(--content-max-w\);[^}]*\}\s*\r?\n\s*@media\s*\(min-width:\s*768px\)\s*\{\s*\.container-bleed\s*\{[^}]*\}\s*\}", ""
# Remove duplicate .page-sections
$content = $content -replace "(?s)\.page-sections\s*\{\s*display:\s*flex;\s*flex-direction:\s*column;\s*gap:\s*32px;\s*\}", ""

# 8. Remove duplicate keyframes that are already in globals.css
# These are at the END of bmj-components.css (around line 3672+)
$content = $content -replace "(?s)/\*\s*── CSS-Only Scroll Reveal \(Server Component compatible\).*?@keyframes scrollRevealUp[^}]*\{[^}]*\}[^}]*\}\s*@keyframes scrollRevealLeft[^}]*\{[^}]*\}[^}]*\}\s*@keyframes scrollRevealRight[^}]*\{[^}]*\}[^}]*\}", ""

# Also remove duplicate keyframes navbar-shimmer and navbar-dropdown-enter (already in globals.css)
# These appear as standalone in bmj-components.css
$content = $content -replace "(?s)@keyframes navbar-shimmer\s*\{[^}]*\{[^}]*\}[^}]*\{[^}]*\}[^}]*\}", ""
$content = $content -replace "(?s)@keyframes navbar-dropdown-enter\s*\{[^}]*\{[^}]*\}[^}]*\{[^}]*\}[^}]*\}", ""
$content = $content -replace "(?s)@keyframes slideUpBottomBar\s*\{[^}]*\{[^}]*\}[^}]*\{[^}]*\}[^}]*\}", ""

# 9. Clean up excessive blank lines (more than 2 consecutive)
$content = $content -replace "(\r?\n){4,}", "`n`n`n"

# 10. Add clean header
$header = @"
/* ═══════════════════════════════════════════════════════════
   BMJ Plant Store — Component Styles
   
   This file contains COMPONENT-SPECIFIC CSS only.
   Design tokens, :root vars, base styles, and keyframes
   are defined in globals.css.
   
   Sections:
   - #global-navbar    — Navigation bar (desktop + mobile)
   - #mobile-bottom-bar — Mobile tab bar
   - #trust-strip      — Trust badges
   - #catalog-section  — Product catalog grid
   - #page-products    — Product listing page
   - Bento cards, scrollbar-hide
   - Hero sections (desktop + mobile)
   - #mobile-menu-glass — Glassmorphism mobile menu
   - #mobile-search-overlay — Search overlay
   - Scroll reveal utilities
   ═══════════════════════════════════════════════════════════ */


"@

$content = $header + $content.TrimStart()

# Write output
$content | Out-File -FilePath $outputFile -Encoding utf8NoBOM

# Count lines
$lineCount = (Get-Content $outputFile).Count
Write-Host "✅ Cleanup complete!"
Write-Host "   Original: 3696 lines"
Write-Host "   Cleaned:  $lineCount lines"
Write-Host "   Output:   $outputFile"
