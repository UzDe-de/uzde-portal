import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { getPublishedQuestionBySlug } from "@/lib/savol/savol-repository";
import SavolDiscussion from "@/components/savol/SavolDiscussion";

type SavolDetailPageProps = Readonly<{ params: Promise<{ slug: string }> }>;
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: SavolDetailPageProps): Promise<Metadata> {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const { slug } = await params;
  const question = await getPublishedQuestionBySlug(slug);

  if (!question) {
    return {
      title: locale === "de" ? "Frage nicht gefunden" : "Savol topilmadi",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description =
    question.body.length > 160
      ? `${question.body.slice(0, 157).trimEnd()}...`
      : question.body;

  return {
    title: question.title,
    description,
    alternates: {
      canonical: `/${locale}/community/${question.slug}`,
      languages: {
        uz: `/uz/community/${question.slug}`,
        de: `/de/community/${question.slug}`,
      },
    },
    openGraph: {
      type: "article",
      siteName: "UzDe",
      title: question.title,
      description,
      url: `/${locale}/community/${question.slug}`,
      locale: locale === "de" ? "de_DE" : "uz_UZ",
    },
  };
}

export default async function SavolDetailPage({ params }: SavolDetailPageProps) {
  const { slug } = await params;
  return <SavolDiscussion slug={slug}/>;
}
