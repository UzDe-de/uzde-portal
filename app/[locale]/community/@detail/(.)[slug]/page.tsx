import SavolDiscussion from "@/components/savol/SavolDiscussion";
import { generateMetadata } from "@/app/community/[slug]/page";

export { generateMetadata };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <SavolDiscussion slug={slug} panel />;
}
