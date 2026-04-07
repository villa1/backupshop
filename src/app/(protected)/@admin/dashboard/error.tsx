"use client";

import { ErrorBoundaryUI, type RouteErrorProps } from "@/shared/components/common/ErrorBoundaryUI";
import { LayoutDashboard } from "lucide-react";

/**
 * Admin Dashboard error boundary.
 * Catches runtime errors from StaffDashboardPage (10 sections).
 * Uses shared ErrorBoundaryUI for consistent UX across all route segments.
 */
export default function AdminDashboardError({ error, reset }: RouteErrorProps) {
    return (
        <ErrorBoundaryUI
            error={error}
            reset={reset}
            title="Dashboard Bermasalah"
            description="Terjadi kesalahan saat memuat dashboard admin. Data operasional Anda tetap aman. Silakan coba lagi."
            fallbackLabel="Ke Dashboard"
            fallbackHref="/dashboard"
            fallbackIcon={LayoutDashboard}
            category="admin-dashboard"
        />
    );
}
