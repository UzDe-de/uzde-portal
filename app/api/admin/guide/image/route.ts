import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { MAX_FEATURED_BYTES, optimizeFeaturedImage } from "@/lib/featured/featured-image";
import { storeGuideImage } from "@/lib/guide/guide-image";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (!request.body || !["image/jpeg", "image/png", "image/webp"].includes(request.headers.get("content-type") ?? "")) return new Response(null, { status: 400 });
  if (Number(request.headers.get("content-length")) > MAX_FEATURED_BYTES) return new Response(null, { status: 413 });
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_FEATURED_BYTES) { await reader.cancel(); return new Response(null, { status: 413 }); }
      chunks.push(value);
    }
  } catch { return new Response(null, { status: 400 }); }
  let optimized: Buffer;
  try { optimized = await optimizeFeaturedImage(Buffer.concat(chunks)); }
  catch { return new Response(null, { status: 400 }); }
  try { return NextResponse.json({ path: await storeGuideImage(optimized) }); }
  catch { return new Response(null, { status: 503 }); }
}
