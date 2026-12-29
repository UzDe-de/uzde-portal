"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, MessageSquareText } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import {
  consumeConversationIntent,
  conversationLoginPath,
  conversationPath,
  rememberConversationIntent,
  startListingConversation,
  type ConversationIntent,
} from "@/lib/messaging/conversation-intent";

/**
 * Continue the explicit action after authentication. No write on the server GET;
 * a URL alone cannot automatically create a conversation in somebody else's account.
 */
export default function ResumeConversation({ intent, de }: { intent: ConversationIntent; de: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "confirm" | "busy" | "error">("checking");
  const request = useRef<ReturnType<typeof startListingConversation> | null>(null);
  const started = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  function navigate(result: Awaited<ReturnType<typeof startListingConversation>>) {
    if (result.status === "unauthorized") {
      rememberConversationIntent(intent);
      router.replace(conversationLoginPath(intent));
    } else {
      router.replace(conversationPath(result.id));
    }
  }

  useEffect(() => {
    let active = true;
    if (!started.current) {
      started.current = true;
      if (consumeConversationIntent(intent)) {
        request.current = startListingConversation(intent);
      }
    }
    const pending = request.current;
    if (!pending) {
      setStatus("confirm");
      return;
    }
    pending.then(result => {
      if (!active) return;
      if (result.status === "unauthorized") {
        // Do not automatically loop if a session expired during the handoff.
        setStatus("confirm");
      } else {
        router.replace(conversationPath(result.id));
      }
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, [intent, router]);

  async function retry() {
    if (status === "busy") return;
    setStatus("busy");
    try {
      const result = await startListingConversation(intent);
      if (mounted.current) navigate(result);
    } catch {
      if (mounted.current) setStatus("error");
    }
  }

  const busy = status === "checking" || status === "busy";
  return (
    <section className="mx-auto my-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center dark:border-slate-700 dark:bg-[#191d23]">
      {busy ? <LoaderCircle aria-hidden="true" className="mx-auto mb-4 size-8 animate-spin text-emerald-600" /> : <MessageSquareText aria-hidden="true" className="mx-auto mb-4 size-8 text-emerald-600" />}
      <h1 className="text-xl font-semibold" role={status === "error" ? "alert" : "status"}>
        {status === "error" ? (de ? "Unterhaltung nicht verfügbar" : "Suhbat ochilmadi") : busy ? (de ? "Unterhaltung wird geöffnet…" : "Suhbat ochilmoqda…") : (de ? "Unterhaltung öffnen" : "Suhbatni ochish")}
      </h1>
      {!busy && <button type="button" onClick={() => void retry()} className="mt-5 min-h-12 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800">
        {status === "error" ? (de ? "Erneut versuchen" : "Qayta urinish") : (de ? "Nachricht schreiben" : "Xabar yozish")}
      </button>}
      <Link href="/account/messages" className="mt-4 block text-sm text-slate-600 underline underline-offset-4 dark:text-slate-300">{de ? "Zu meinen Nachrichten" : "Xabarlarimga qaytish"}</Link>
    </section>
  );
}
