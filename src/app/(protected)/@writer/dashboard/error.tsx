"use client";

import { ErrorBoundaryUI, type RouteErrorProps } from "@/shared/components/common/ErrorBoundaryUI";
import { PenLine } from "lucide-react";

/**
 * Writer Dashboard error boundary.
 * Catches runtime errors from WriterDashboardPage (articles, profile, stats).
 * Uses shared ErrorBoundaryUI for consistent UX across all route segments.
 */
export default function WriterDashboardError({ error, reset }: RouteErrorProps) {
    return (
        <ErrorBoundaryUI
            error={error}
            reset={reset}
            title="Dashboard Bermasalah"
            description="Terjadi kesalahan saat memuat dashboard writer. Data artikel Anda tetap aman. Silakan coba lagi."
            fallbackLabel="Ke Dashboard"
            fallbackHref="/dashboard"
            fallbackIcon={PenLine}
            category="writer-dashboard"
        />
    );
}
