"use client";
import GuideArticleForm from "./GuideArticleForm";
import type { GuideCreateActionState } from "@/app/[locale]/admin/guide/new/actions";

export default function GuideCreateForm(props: { locale: "uz" | "de"; formAction: (state: GuideCreateActionState, data: FormData) => Promise<GuideCreateActionState> }) {
  return <GuideArticleForm {...props} />;
}
