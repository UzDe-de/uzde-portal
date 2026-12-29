/** Shared navigation and client-side continuation for a user's explicit contact action. */
export type ConversationIntent = Readonly<{
  kind: "market" | "travel";
  listingId: string;
}>;

export function isConversationId(value: unknown): value is string {
  return typeof value === "string" && /^[1-9]\d{0,17}$/.test(value);
}

export function parseConversationIntent(kind: unknown, listingId: unknown): ConversationIntent | null {
  return (kind === "market" || kind === "travel") && isConversationId(listingId)
    ? { kind, listingId }
    : null;
}

export function conversationStartPath(intent: ConversationIntent): string {
  const params = new URLSearchParams({ start: intent.kind, listingId: intent.listingId });
  return `/account/messages?${params}`;
}

export function conversationPath(id: string): string {
  if (!isConversationId(id)) throw new Error("Invalid conversation ID");
  return `/account/messages?conversation=${id}`;
}

export function conversationLoginPath(intent: ConversationIntent): string {
  return `/id/login?returnTo=${encodeURIComponent(conversationStartPath(intent))}`;
}

const STORAGE_KEY = "uzde.messaging.pending-contact";
const MAX_AGE = 30 * 60 * 1000;

export function rememberConversationIntent(intent: ConversationIntent): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...intent, createdAt: Date.now() }));
  } catch {
    // When storage is unavailable, the continuation page asks for an explicit click.
  }
}

export function consumeConversationIntent(intent: ConversationIntent): boolean {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const value = JSON.parse(raw) as Record<string, unknown> | null;
    if (!value || value.kind !== intent.kind || value.listingId !== intent.listingId ||
        typeof value.createdAt !== "number" || !Number.isFinite(value.createdAt)) return false;
    window.sessionStorage.removeItem(STORAGE_KEY);
    const age = Date.now() - value.createdAt;
    return age >= 0 && age <= MAX_AGE;
  } catch {
    return false;
  }
}

export async function startListingConversation(intent: ConversationIntent): Promise<
  { status: "ready"; id: string } | { status: "unauthorized" }
> {
  const response = await fetch("/api/messages/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(intent),
  });
  if (response.status === 401) return { status: "unauthorized" };
  if (!response.ok) throw new Error("Conversation unavailable");
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("id" in data) || !isConversationId(data.id)) {
    throw new Error("Invalid conversation response");
  }
  return { status: "ready", id: data.id };
}

export const DESKTOP_CONTACT_MEDIA = "(min-width: 1024px)";
export const DESKTOP_CONTACT_PARAM = "contact";
const CONTACT_DRAFT_KEY = "uzde.messaging.contact-draft";

export type ContactListingPreview = Readonly<{
  title: string;
  authorName?: string | null;
  price?: string | null;
  imageUrl?: string | null;
}>;

export function desktopContactMarker(intent: ConversationIntent): string {
  return `${intent.kind}:${intent.listingId}`;
}

/** Preserve the local detail route, never an arbitrary redirect target. */
export function desktopContactLoginPath(intent: ConversationIntent, pathname: string, search: string): string | null {
  const localPath = pathname.replace(/^\/(uz|de)(?=\/)/, "");
  const route = intent.kind === "market" ? /^\/market\/[a-z0-9-]+\/?$/i : /^\/(?:safar|travel)\/[a-z0-9-]+\/?$/i;
  if (!route.test(localPath) || !isConversationId(intent.listingId)) return null;
  const params = new URLSearchParams(search);
  params.delete("auth");
  params.set(DESKTOP_CONTACT_PARAM, desktopContactMarker(intent));
  return `/id/login?returnTo=${encodeURIComponent(`${localPath}?${params}`)}`;
}

/** Only an interrupted, unsent message is retained, in this tab, for 30 minutes. */
export function rememberDesktopContactDraft(intent: ConversationIntent, body: string): boolean {
  if (body.length > 2000) return false;
  try {
    window.sessionStorage.setItem(CONTACT_DRAFT_KEY, JSON.stringify({ ...intent, body, createdAt: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

export function consumeDesktopContactDraft(intent: ConversationIntent): string {
  try {
    const raw = window.sessionStorage.getItem(CONTACT_DRAFT_KEY);
    if (!raw) return "";
    const value = JSON.parse(raw) as Record<string, unknown> | null;
    if (!value || value.kind !== intent.kind || value.listingId !== intent.listingId) return "";
    window.sessionStorage.removeItem(CONTACT_DRAFT_KEY);
    if (typeof value.body !== "string" || value.body.length > 2000 || typeof value.createdAt !== "number" || !Number.isFinite(value.createdAt)) return "";
    const age = Date.now() - value.createdAt;
    return age >= 0 && age <= MAX_AGE ? value.body : "";
  } catch {
    return "";
  }
}

export async function sendConversationText(id: string, body: string): Promise<"sent" | "unauthorized"> {
  const message = body.trim();
  if (!isConversationId(id) || !message || message.length > 2000) throw new Error("Invalid message");
  const response = await fetch(`/api/messages/conversations/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body: message }),
  });
  if (response.status === 401) return "unauthorized";
  if (!response.ok) throw new Error("Message not confirmed");
  return "sent";
}
