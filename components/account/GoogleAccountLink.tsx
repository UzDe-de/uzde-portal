"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { beginGoogleLink, completeGoogleLink } from "@/app/[locale]/account/profile/google-link-actions";
type Identity = { initialize(config: { client_id: string; nonce: string; callback(response: { credential: string }): void }): void; renderButton(element: HTMLElement, options: { theme: string; size: string; text: string }): void };
export default function GoogleAccountLink({ locale, linked, hasPassword }: { locale: "uz" | "de"; linked: boolean; hasPassword: boolean }) {
  const de = locale === "de";
  const [done, setDone] = useState(linked);
  const [password, setPassword] = useState("");
  const [config, setConfig] = useState<Awaited<ReturnType<typeof beginGoogleLink>>>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const target = useRef<HTMLDivElement>(null);
  const secret = useRef("");
  useEffect(() => {
    const id = (window as Window & { google?: { accounts?: { id?: Identity } } }).google?.accounts?.id;
    const element = target.current;
    if (!config || !ready || !id || !element) return;
    let active = true;
    let submitted = false;
    id.initialize({ client_id: config.clientId, nonce: config.nonce, callback: ({ credential }) => {
      if (!active || submitted) return;
      submitted = true;
      const value = secret.current;
      secret.current = "";
      setBusy(true);
      completeGoogleLink(value, credential).then(ok => { if (active) { setDone(ok); setError(!ok); } }).catch(() => { if (active) setError(true); }).finally(() => { if (active) { setBusy(false); setConfig(null); } });
    } });
    element.replaceChildren();
    id.renderButton(element, { theme: "outline", size: "large", text: "continue_with" });
    return () => { active = false; element.replaceChildren(); };
  }, [config, ready]);
  if (!done && !hasPassword) return null;
  return <section className="mt-8 space-y-4 rounded-3xl border border-slate-200 p-5 dark:border-slate-700" aria-labelledby="google-link-heading">
    <h2 id="google-link-heading" className="font-bold">{de ? "Google-Konto" : "Google hisobi"}</h2>
    {done ? <p role="status">{de ? "Google-Konto verbunden." : "Google hisobi boǵlandi."}</p> : <>
      <p className="text-sm">{de ? "Verbinden Sie Ihr Google-Konto mit derselben E-Mail-Adresse." : "Bir xil e-mail manzilidagi Google hisobingizni boǵlang."}</p>
      {!config && <form className="space-y-3" onSubmit={async event => { event.preventDefault(); setBusy(true); setError(false); try { const next = await beginGoogleLink(); if (next) { secret.current = password; setPassword(""); setConfig(next); } else setError(true); } catch { setError(true); } finally { setBusy(false); } }}>
        <label htmlFor="google-link-password" className="block text-sm">{de ? "Aktuelles Passwort" : "Amaldagi parol"}</label>
        <input id="google-link-password" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-transparent p-3 dark:border-slate-700" />
        <button disabled={busy} className="rounded-xl bg-emerald-700 px-4 py-3 text-white" type="submit">{de ? "Google-Konto verbinden" : "Google hisobini boǵlaş"}</button>
      </form>}
      {config && <><Script id="uzde-google-link-identity" src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setReady(true)} onError={() => setError(true)} /><div ref={target} /><button type="button" disabled={busy} onClick={() => { secret.current = ""; setConfig(null); }} className="text-sm underline">{de ? "Abbrechen" : "Bekor qiliş"}</button></>}
      {error && <p role="alert" className="text-sm text-red-600">{de ? "Verknüpfung fehlgeschlagen. Prüfen Sie Passwort und Google-Konto." : "Hisob boǵlanmadi. Parol va Google hisobini tekşiring."}</p>}
    </>}
  </section>;
}
