"use client";

import React from "react";
import { reportDashboardError } from "@/shared/lib/observability/dashboard-reporter";

// ══════════════════════════════════════════════════════
// Dashboard Error Boundaries — Layered Crash Protection
// ══════════════════════════════════════════════════════
//
// Two layers of crash isolation:
//
// 1. DashboardErrorBoundary (global)
//    - Wraps entire StaffDashboardPage
//    - Catches catastrophic shell crashes
//    - Shows full-page recovery UI
//
// 2. SectionErrorBoundary (per-section)
//    - Wraps each individual section
//    - Isolates section crash from other sections
//    - Shows inline recovery UI (other sections still work)
//
// Architecture:
//   <DashboardErrorBoundary>          ← global safety net
//     <Shell>
//       <SectionErrorBoundary>        ← per-section isolation
//         <OverviewSection />
//       </SectionErrorBoundary>
//       <SectionErrorBoundary>
//         <OrdersSection />
//       </SectionErrorBoundary>
//     </Shell>
//   </DashboardErrorBoundary>

// ── Props & State ──

type DashboardBoundaryProps = {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  user?: { id: string; role: string };
};

type SectionBoundaryProps = {
  children: React.ReactNode;
  /** Section name for logging (e.g. "Overview", "Orders") */
  sectionName: string;
  user?: { id: string; role: string };
};

type BoundaryState = {
  hasError: boolean;
  error: Error | null;
};

// ══════════════════════════════════════════════════════
// DashboardErrorBoundary — Global (catches shell-level crashes)
// ══════════════════════════════════════════════════════

export class DashboardErrorBoundary extends React.Component<DashboardBoundaryProps, BoundaryState> {
  constructor(props: DashboardBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    reportDashboardError({
      scope: "dashboard-shell",
      error,
      componentStack: errorInfo.componentStack ?? undefined,
      timestamp: new Date().toISOString(),
      url: typeof window !== "undefined" ? window.location.href : "",
      user: this.props.user,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8">
          <span className="material-symbols-outlined text-5xl text-red-400">
            warning
          </span>
          <h2 className="text-brand-dark text-lg font-bold">
            Terjadi Kesalahan
          </h2>
          <p className="text-brand-dark/50 max-w-md text-center text-sm">
            Dashboard mengalami error yang tidak terduga. Data Anda aman — coba muat ulang halaman.
          </p>
          {process.env.NODE_ENV === "development" && this.state.error && (
            <pre className="mt-2 max-w-lg overflow-auto rounded-lg bg-red-50 p-3 text-xs text-red-700">
              {this.state.error.message}
              {"\n"}
              {this.state.error.stack?.split("\n").slice(1, 4).join("\n")}
            </pre>
          )}
          <div className="mt-2 flex gap-3">
            <button
              onClick={this.handleReset}
              className="text-brand-accent rounded-lg border border-current px-4 py-2 text-sm font-semibold transition-colors hover:bg-emerald-50"
            >
              Coba Lagi
            </button>
            <button
              onClick={() => window.location.reload()}
              className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-200"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// ══════════════════════════════════════════════════════
// SectionErrorBoundary — Per-section (isolates individual crashes)
// ══════════════════════════════════════════════════════
//
// If OverviewSection crashes, Orders/Inventory/etc still work.
// User sees an inline error card and can retry just that section.

export class SectionErrorBoundary extends React.Component<SectionBoundaryProps, BoundaryState> {
  constructor(props: SectionBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    reportDashboardError({
      scope: "dashboard-section",
      section: this.props.sectionName,
      error,
      componentStack: errorInfo.componentStack ?? undefined,
      timestamp: new Date().toISOString(),
      url: typeof window !== "undefined" ? window.location.href : "",
      user: this.props.user,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50/50 p-6">
          <span className="material-symbols-outlined text-3xl text-red-400">
            error
          </span>
          <p className="text-brand-dark/70 text-sm font-medium">
            Bagian <span className="font-bold">{this.props.sectionName}</span> mengalami error
          </p>
          {process.env.NODE_ENV === "development" && this.state.error && (
            <pre className="max-w-md overflow-auto rounded bg-red-100 p-2 text-xs text-red-700">
              {this.state.error.message}
            </pre>
          )}
          <button
            onClick={this.handleReset}
            className="text-brand-accent mt-1 text-xs font-semibold hover:underline"
          >
            Coba lagi bagian ini
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
