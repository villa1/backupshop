"use client";

import Link from "next/link";

/**
 * Route-level error boundary — renders INSIDE the root layout.
 * Must NOT include <html> or <body> tags.
 */
const RouteError = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  return (
    <div className="bg-background flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md space-y-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-2xl">
          ⚠️
        </div>
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="text-muted-foreground text-sm">
          An unexpected error occurred. You can try again or go back to the homepage.
        </p>
        {error.digest && (
          <p className="text-muted-foreground/50 font-mono text-xs">Error ID: {error.digest}</p>
        )}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
          >
            Try again
          </button>
          <Link
            href="/"
            className="text-foreground rounded-md border px-4 py-2 text-sm font-medium"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RouteError;
