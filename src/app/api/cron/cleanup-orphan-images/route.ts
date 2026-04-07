import { NextRequest, NextResponse } from "next/server";
import { cleanupOrphanArticleImages } from "@/shared/lib/data/image-cleanup";

// ══════════════════════════════════════════════════════════════
// GET /api/cron/cleanup-orphan-images
// ══════════════════════════════════════════════════════════════
//
// Scans /uploads/articles/ for images not referenced by any
// article in the database. Orphaned files are moved to _trash/
// (safe delete) and hard-deleted after 7-day retention.
//
// Security: Protected by CRON_SECRET bearer token.
//
// Query params:
//   ?dry-run=true  — Preview only, no mutations (default: true for safety)
//   ?limit=50      — Max files to process per run (default: 50)
//
// Safety layers:
//   1. CRON_SECRET auth
//   2. Dry-run default (must explicitly pass dry-run=false)
//   3. 24h age gate (won't touch recent uploads)
//   4. Batch limit (prevents runaway deletion)
//   5. Safe delete (move to _trash/, not hard delete)
//   6. 7-day trash retention (recovery window)
//
// Designed for external cron (Vercel Cron, GitHub Actions, crontab).
// ══════════════════════════════════════════════════════════════

export async function GET(request: NextRequest) {
    // ── Auth: verify cron secret ──
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        // ── Parse query params ──
        const searchParams = request.nextUrl.searchParams;

        // Default to dry-run=true for safety — must explicitly opt-in to live mode
        const dryRunParam = searchParams.get("dry-run");
        const dryRun = dryRunParam !== "false";

        const limitParam = searchParams.get("limit");
        const batchLimit = limitParam ? Math.min(Math.max(parseInt(limitParam, 10) || 50, 1), 200) : 50;

        // ── Execute cleanup ──
        const result = await cleanupOrphanArticleImages(dryRun, batchLimit);

        return NextResponse.json({
            success: true,
            ...result,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Cron cleanup-orphan-images failed:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 },
        );
    }
}
