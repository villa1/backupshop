import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidate } from "@/shared/lib/cache-debug";
import { validateWebhookTag } from "@/shared/lib/cache-tags";

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-revalidation-secret");
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { path, tag, type = "page" } = body;

  if (tag) {
    const validated = validateWebhookTag(tag);
    if (!validated) {
      return NextResponse.json(
        { error: `Invalid cache tag: "${tag}"` },
        { status: 400 }
      );
    }
    invalidate(validated, "cmsWebhook");
    return NextResponse.json({ revalidated: true, tag: validated });
  }

  if (path) {
    revalidatePath(path, type as "page" | "layout");
    return NextResponse.json({ revalidated: true, path });
  }

  return NextResponse.json({ error: "Missing path or tag" }, { status: 400 });
}
