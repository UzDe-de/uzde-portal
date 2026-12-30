import { getNavigationFreshness } from "@/lib/navigation/freshness-repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sections = await getNavigationFreshness();
    return Response.json({ sections }, {
      headers: { "Cache-Control": "public, max-age=30" },
    });
  } catch (error) {
    console.error("[navigation freshness]", error);
    return Response.json({ sections: [] }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
