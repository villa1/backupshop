import { NextResponse } from "next/server";

// Next.js 16: proxy.ts menggantikan middleware.ts
// Named export 'proxy' adalah konvensi baru (v16+)
export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.ico|(?:\\.svg|\\.png)|apple-icon\\.png).*)",
  ],
};
