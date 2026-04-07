import { NextResponse } from "next/server";
import { cancelExpiredOrders } from "@/shared/lib/data/orders";

/**
 * GET /api/cron/expire-orders
 *
 * Auto-cancels pending orders older than 24 hours and restores stock.
 * Designed to be called by an external cron service (e.g., Vercel Cron,
 * GitHub Actions, or a simple curl from crontab).
 *
 * Security: protected by CRON_SECRET header to prevent unauthorized access.
 */
export async function GET(request: Request) {
  // ── Auth: verify cron secret ──
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cancelled = await cancelExpiredOrders();
    return NextResponse.json({
      success: true,
      cancelled,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Cron expire-orders failed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
