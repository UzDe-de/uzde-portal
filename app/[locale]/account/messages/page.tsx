import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { requirePublicUser } from "@/lib/auth/user";
import MessagesClient from "@/components/messaging/MessagesClient";
import ResumeConversation from "@/components/messaging/ResumeConversation";
import { conversationPath, conversationStartPath, isConversationId, parseConversationIntent } from "@/lib/messaging/conversation-intent";

export const metadata: Metadata = {
  title: "Xabarlar | Nachrichten | UzDe",
  robots: { index: false, follow: false },
};

type SearchParams = { start?: string | string[]; listingId?: string | string[]; conversation?: string | string[] };

export default async function AccountMessagesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  const params = await searchParams;
  const intent = parseConversationIntent(params.start, params.listingId);
  const conversationId = isConversationId(params.conversation) ? params.conversation : null;
  const returnTo = intent ? conversationStartPath(intent) : conversationId ? conversationPath(conversationId) : "/account/messages";
  const user = await requirePublicUser(locale, returnTo);
  const de = locale === "de";

  return (
    <main className="min-h-[calc(100dvh-5rem)] bg-slate-50 px-4 py-5 dark:bg-[#111419] sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-[var(--uzde-layout-width)]">
        {intent
          ? <ResumeConversation key={`${intent.kind}:${intent.listingId}`} intent={intent} de={de} />
          : <MessagesClient userId={user.user.id} de={de} />}
      </div>
    </main>
  );
}
