import { getMarketImageObject } from "@/lib/market/market-r2";
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.webp$/.test(name)) return new Response(null, { status: 404 });
  try {
    const bytes = await getMarketImageObject(`guide/images/${name}`);
    if (!bytes) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    const missing = error instanceof Error && ["NoSuchKey", "NotFound"].includes(error.name);
    return new Response(null, { status: missing ? 404 : 503 });
  }
}
