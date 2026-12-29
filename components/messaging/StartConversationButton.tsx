"use client";

import { useEffect, useState } from "react";
import { MessageSquareText } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import ContactListingDialog from "./ContactListingDialog";
import {
  conversationLoginPath,
  conversationPath,
  rememberConversationIntent,
  startListingConversation,
  DESKTOP_CONTACT_MEDIA,
  DESKTOP_CONTACT_PARAM,
  desktopContactMarker,
  desktopContactLoginPath,
  rememberDesktopContactDraft,
  consumeDesktopContactDraft,
  type ContactListingPreview,
  type ConversationIntent,
} from "@/lib/messaging/conversation-intent";

type Props = {
  kind: ConversationIntent["kind"];
  listingId: string;
  de?: boolean;
  fullWidth?: boolean;
  signedIn: boolean;
  preview: ContactListingPreview;
};

export default function StartConversationButton({ kind, listingId, de = false, fullWidth = false, signedIn, preview }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const contactMarker = searchParams.get(DESKTOP_CONTACT_PARAM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [initialDraft, setInitialDraft] = useState("");

  useEffect(() => {
    const intent = { kind, listingId };
    if (!signedIn || contactMarker !== desktopContactMarker(intent)) return;
    let cancelled = false;
    // Defer this browser continuation until the effect has committed.
    // The cancelled Strict Mode replay must not consume the marker or draft.
    queueMicrotask(() => {
      if (cancelled) return;
      const url = new URL(window.location.href);
      if (url.searchParams.get(DESKTOP_CONTACT_PARAM) !== contactMarker) return;
      const restored = consumeDesktopContactDraft(intent);
      url.searchParams.delete(DESKTOP_CONTACT_PARAM);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      setInitialDraft(restored);
      setDialogOpen(true);
    });
    return () => { cancelled = true; };
  }, [contactMarker, signedIn, kind, listingId]);

  function loginForDesktop(draft = ""): boolean {
    const intent = { kind, listingId };
    const login = desktopContactLoginPath(intent, window.location.pathname, window.location.search);
    if (!login) return false;
    if (draft && !rememberDesktopContactDraft(intent, draft)) return false;
    setDialogOpen(false);
    router.push(login);
    return true;
  }

  async function start() {
    setError(false);
    const intent = { kind, listingId };
    if (window.matchMedia(DESKTOP_CONTACT_MEDIA).matches) {
      if (signedIn) {
        setInitialDraft("");
        setDialogOpen(true);
        return;
      }
      if (loginForDesktop()) return;
      // If the current path is not a known detail route, fall back to the existing flow.
    }

    setBusy(true);
    try {
      const result = await startListingConversation(intent);
      if (result.status === "unauthorized") {
        rememberConversationIntent(intent);
        router.push(conversationLoginPath(intent));
        return;
      }
      router.push(conversationPath(result.id));
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={() => void start()} disabled={busy} className={`whitespace-nowrap text-sm sm:text-base inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 ${fullWidth ? "w-full" : ""}`}>
        <MessageSquareText aria-hidden="true" className="h-5 w-5" />{de ? "Nachricht schreiben" : "Xabar yozish"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{de ? "Unterhaltung konnte nicht gestartet werden" : "Suhbat ochilmadi"}</p>}
      {dialogOpen && <ContactListingDialog intent={{ kind, listingId }} preview={preview} de={de} initialDraft={initialDraft} onClose={() => setDialogOpen(false)} onLoginRequired={loginForDesktop} />}
    </div>
  );
}
