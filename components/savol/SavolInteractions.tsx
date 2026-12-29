"use client";

import { useFormStatus } from "react-dom";
import { Bell, BellRing, LoaderCircle } from "lucide-react";
import workspace from "./SavolWorkspace.module.css";

import {
  toggleFollowAction,
  toggleHelpfulAction,
} from "@/app/community/[slug]/actions";

type Props = Readonly<{
  locale: "uz" | "de";
  slug: string;
  targetId: string;
} & ({ kind: "follow"; following: boolean } | { kind: "helpful"; count: number })>;

function SubmitButton({
  label,
  count,
}: Readonly<{ label: string; count: number }>) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-emerald-500 dark:hover:text-emerald-300 dark:focus-visible:ring-offset-slate-900"
    >
      <span>{pending ? "…" : label}</span>
      <span
        aria-label={`${count}`}
        className="rounded-full bg-slate-100 px-2 py-0.5 text-xs tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300"
      >
        {count}
      </span>
    </button>
  );
}

function FollowSubmitButton({ locale, following }: Readonly<{ locale: "uz" | "de"; following: boolean }>) {
  const { pending } = useFormStatus();
  const de = locale === "de";
  const label = following ? (de ? "Gefolgt" : "Kuzatilmoqda") : (de ? "Folgen" : "Kuzatiş");
  const actionLabel = following ? (de ? "Nicht mehr folgen" : "Kuzatişni bekor qiliş") : label;
  const Icon = pending ? LoaderCircle : following ? BellRing : Bell;

  return (
    <button type="submit" disabled={pending} aria-busy={pending} aria-pressed={following}
      aria-label={following ? `${label} — ${actionLabel}` : label} title={actionLabel}
      data-following={following} className={workspace.followButton}>
      <Icon size={17} aria-hidden="true" className={pending ? "animate-spin motion-reduce:animate-none" : undefined} />
      <span>{label}</span>
    </button>
  );
}

export default function SavolInteractions(props: Props) {
  const { kind, locale, slug, targetId } = props;
  const action = kind === "follow" ? toggleFollowAction : toggleHelpfulAction;

  return (
    <form action={action}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="targetId" value={targetId} />
      {props.kind === "follow" ? (
        <FollowSubmitButton locale={locale} following={props.following} />
      ) : (
        <SubmitButton label={locale === "de" ? "Hilfreich" : "Foydali"} count={props.count} />
      )}
    </form>
  );
}
