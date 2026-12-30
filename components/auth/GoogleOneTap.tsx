"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { beginOneTap, completeOneTap } from "@/app/[locale]/id/login/one-tap-actions";

type GoogleIdentity = { initialize(config: { client_id: string; nonce: string; callback: (response: { credential: string }) => void; auto_select: boolean; use_fedcm_for_prompt: boolean }): void; prompt(): void; cancel(): void };
function identity() { return (window as Window & { google?: { accounts?: { id?: GoogleIdentity } } }).google?.accounts?.id; }
export default function GoogleOneTap({ locale }: { locale: "uz" | "de" }) {
  const [config, setConfig] = useState<Awaited<ReturnType<typeof beginOneTap>>>(null);
  const request = useRef<ReturnType<typeof beginOneTap> | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    request.current ??= beginOneTap();
    request.current.then(value => { if (active) setConfig(value); }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const id = identity();
    if (!config || !ready || !id) return;
    let active = true;
    let submitted = false;
    id.initialize({ client_id: config.clientId, nonce: config.nonce, auto_select: false, use_fedcm_for_prompt: true, callback: ({ credential }) => {
      if (!active || submitted) return;
      submitted = true;
      completeOneTap(credential, locale).then(result => { if (!active) return; if (result === "signed_in") window.location.assign(`/${locale}/account`); else if (result === "confirm_registration") window.location.assign(`/${locale}/id/google/confirm`); else setFailed(true); }).catch(() => { if (active) setFailed(true); });
    } });
    id.prompt();
    return () => { active = false; id.cancel(); };
  }, [config, ready, locale]);
  if (!config) return null;
  return <><Script id="uzde-google-identity" src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setReady(true)} />{failed && <p role="status" className="mb-3 text-sm text-neutral-600 dark:text-neutral-300">{locale === "de" ? "Bitte fahren Sie über die Google-Schaltfläche fort." : "Google tugmasi orqali davom eting."}</p>}</>;
}
