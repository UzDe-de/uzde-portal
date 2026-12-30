"use client";
import GuideArticleForm from "./GuideArticleForm";
import type { AdminGuideArticle } from "@/lib/guide/admin-guide-repository";
import type { GuideEditActionState } from "@/app/[locale]/admin/guide/[id]/edit/actions";

export default function GuideEditForm(props: { locale: "uz" | "de"; article: AdminGuideArticle; formAction: (state: GuideEditActionState, data: FormData) => Promise<GuideEditActionState> }) {
  return <GuideArticleForm {...props} />;
}
