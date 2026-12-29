import { listAnswerAttachments } from "@/lib/savol/answer-attachment-repository";
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import PublicUserAvatar from "@/components/account/PublicUserAvatar";
import CreateAnswerForm from "@/components/savol/CreateAnswerForm";
import { DiscussionComposerProvider, GeneralAnswerButton } from "@/components/savol/DiscussionComposer";
import AnswerReplyForm from "@/components/savol/AnswerReplyForm";
import OwnAnswerControls from "@/components/savol/OwnAnswerControls";
import OwnQuestionEditor from "@/components/savol/OwnQuestionEditor";
import { getPublishedAnswerReplies } from "@/lib/savol/answer-replies-repository";
import ShareButton from "@/components/shared/ShareButton";
import SavolAttachmentGallery from "@/components/savol/SavolAttachmentGallery";
import SavolInteractions from "@/components/savol/SavolInteractions";
import AnswerVoteButtons from "@/components/savol/AnswerVoteButtons";
import CommentThread from "@/components/savol/CommentThread";
import { getAnswerDownvoteCounts } from "@/lib/savol/answer-votes-repository";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, X, MessageCircle, Plus, ChevronDown, Bell } from "lucide-react";
import { savolCategoryLabel } from "@/lib/savol/savol-catalog";
import styles from "@/components/savol/SavolDetail.module.css";
import workspace from "@/components/savol/SavolWorkspace.module.css";
import { getCurrentPublicUser } from "@/lib/auth/user";
import { getSavolAuthorProfiles } from "@/lib/savol/savol-author-names";
import { getQuestionAttachments } from "@/lib/savol/savol-attachment-repository";
import {
  getActiveQuestionCategories,
  getAnswerHelpfulCounts,
  getPublishedAnswersForQuestion,
  getPublishedQuestionBySlug,
  getPublishedQuestions,
  getQuestionFollowCount,
  isQuestionFollowedByUser,
} from "@/lib/savol/savol-repository";

type SupportedLocale = "uz" | "de";

const copy = {
  uz: {
    notFound: "Savol topilmadi",
    answers: "Javoblar",
    noAnswers: "Hali javob yo‘q. Tajribangiz bo‘lsa, birinchi bo‘lib yozing.",
    back: "Barcha savollar",
    questionLabel: "Savol",
    ask: "Savol berish",
    discussion: "Muhokama",
    details: "Muhokama tafsilotlari",
    recent: "So‘nggi savollar",
    share: "Savolni ulashish",
    yourAnswer: "Javob yozish",
    about: "Muhokama haqida",
    author: "Savol muallifi",
    participants: "Ishtirokchilar",
    followers: "Kuzatuvçilar",
    moreParticipants: "yana",
  },
  de: {
    notFound: "Frage nicht gefunden | UzDe",
    answers: "Antworten",
    noAnswers: "Noch keine Antworten. Teilen Sie als Erste oder Erster Ihre Erfahrung.",
    back: "Alle Fragen",
    questionLabel: "Frage",
    ask: "Frage stellen",
    discussion: "Diskussion",
    details: "Diskussionsdetails",
    recent: "Neueste Fragen",
    share: "Frage teilen",
    yourAnswer: "Antwort schreiben",
    about: "Zur Diskussion",
    author: "Frage gestellt von",
    participants: "Teilnehmende",
    followers: "Follower",
    moreParticipants: "weitere",
  },
} as const;

function resolveLocale(locale: string): SupportedLocale {
  return locale === "de" ? "de" : "uz";
}

function formatDate(value: string, locale: SupportedLocale): string {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "uz-UZ", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Berlin",
  }).format(new Date(value));
}

export default async function SavolDiscussion({ slug, panel = false }: { slug: string; panel?: boolean }) {
  const locale = resolveLocale(await getLocale());
  const t = copy[locale];

  const question = await getPublishedQuestionBySlug(slug);

  if (!question) {
    notFound();
  }

  const currentUser = await getCurrentPublicUser();
  const isOwner = currentUser?.user.id === question.authorUserId;
  const categories = await getActiveQuestionCategories();
  const category = categories.find((item) => item.id === question.categoryId);
  const categoryLabel = category ? savolCategoryLabel(category, locale === "de") : null;
  const [answers, followCount, latestQuestions, following] = await Promise.all([
    getPublishedAnswersForQuestion(question.id),
    getQuestionFollowCount(question.id),
    getPublishedQuestions(8),
    currentUser ? isQuestionFollowedByUser(question.id, currentUser.user.id) : Promise.resolve(false),
  ]);

  // Keep the open discussion in navigation even when it is older than the latest eight.
  const navigationQuestions = latestQuestions.some(item => item.id === question.id)
    ? latestQuestions
    : [question, ...latestQuestions.slice(0, 7)];
  const categoryLabels = new Map(categories.map(item => [item.id, savolCategoryLabel(item, locale === "de")]));

  const attachments = await getQuestionAttachments(question.id);
  const answerAttachments = await listAnswerAttachments(answers.map((answer) => answer.id));
  const repliesByAnswer = await getPublishedAnswerReplies(answers.map((answer) => answer.id));
  const authorProfiles = await getSavolAuthorProfiles([
    question.authorUserId,
    ...answers.map((answer) => answer.authorUserId),
    ...Array.from(repliesByAnswer.values()).flat().map((reply) => reply.authorUserId),
  ]);
  const authorLabel = (id: string) =>
    authorProfiles.get(id)?.displayName ?? (locale === "de" ? "Mitglied" : "Foydalanuvchi");

  const helpfulCounts = await getAnswerHelpfulCounts(
    answers.map((answer) => answer.id),
  );

  const downvoteCounts = await getAnswerDownvoteCounts(answers.map((answer) => answer.id));

  const readyAttachments = attachments.filter((attachment) => attachment.status === "ready");
  const participantIds = [...new Set([
    question.authorUserId,
    ...answers.map(answer => answer.authorUserId),
    ...Array.from(repliesByAnswer.values()).flat().filter(reply => reply.status === "published").map(reply => reply.authorUserId),
  ])].filter(id => id !== question.authorUserId && authorProfiles.has(id));
  const initials = (id: string) => authorLabel(id).split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join("").toUpperCase();
  const avatar = (id: string) => (
    <PublicUserAvatar
      name={authorLabel(id)}
      avatarUrl={authorProfiles.get(id)?.avatarUrl}
    />
  );


  const canonical = `https://uzde.de/${locale}/community/${question.slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: question.title,
      text: question.body,
      dateCreated: question.createdAt,
      answerCount: answers.length,
      author: { "@type": "Person", name: authorLabel(question.authorUserId) },
      ...(answers.length > 0 ? {
        suggestedAnswer: answers.map(answer => ({
          "@type": "Answer",
          text: answer.body,
          dateCreated: answer.createdAt,
          url: `${canonical}#answer-${answer.id}`,
          author: { "@type": "Person", name: authorLabel(answer.authorUserId) },
        })),
      } : {}),
    },
  };
  const contextContent = (
    <>
      <div className={workspace.contextProfile}>
        <PublicUserAvatar name={authorLabel(question.authorUserId)} avatarUrl={authorProfiles.get(question.authorUserId)?.avatarUrl} size="lg"/>
        <strong>{authorLabel(question.authorUserId)}</strong><span>{t.author}</span>
      </div>
      <div className={workspace.contextFollowers}>
        <Bell size={16} aria-hidden="true"/><span>{t.followers}</span><strong aria-live="polite">{followCount}</strong>
      </div>
      {participantIds.length > 0 && <div className={workspace.contextParticipants}>
        <h3>{t.participants} · {participantIds.length + 1}</h3>
        {participantIds.slice(0, 6).map(id => <div key={id}><PublicUserAvatar name={authorLabel(id)} avatarUrl={authorProfiles.get(id)?.avatarUrl}/><span>{authorLabel(id)}</span></div>)}
        {participantIds.length > 6 && <p>+{participantIds.length - 6} {t.moreParticipants}</p>}
      </div>}
    </>
  );
  const contextAside = (
    <aside className={workspace.detailContext} aria-label={t.about}>
      <h2>{t.about}</h2>
      {contextContent}
    </aside>
  );

  const Heading = panel ? "h2" : "h1";
  const questionContent = (
    <>
      {panel && <span className={workspace.topicChip}># {categoryLabel ?? t.discussion}</span>}
      <Heading id="question-title" tabIndex={-1} className={workspace.questionTitle}>{question.title}</Heading>
      <div className={workspace.detailByline}>
        <span className={workspace.avatar}>{avatar(question.authorUserId)}</span>
        <div><strong>{authorLabel(question.authorUserId)}</strong><time dateTime={question.createdAt}>{formatDate(question.createdAt, locale)}</time></div>
      </div>
      <details className={workspace.compactContext}>
        <summary><span>{t.about}</span><ChevronDown size={16} aria-hidden="true"/></summary>
        <div className={workspace.compactContextBody}>{contextContent}</div>
      </details>
      <div className={workspace.fullText}>{question.body}</div>
      <SavolAttachmentGallery locale={locale} items={readyAttachments.map(a => ({ id: a.id, fileName: a.fileName, contentType: a.contentType, byteSize: a.byteSize }))}/>
    </>
  );
  const questionActions = (
    <>
        <GeneralAnswerButton locale={locale}/>
        <SavolInteractions kind="follow" locale={locale} slug={question.slug} targetId={question.id} following={following}/>
        <div className={workspace.share}><ShareButton title={question.title} locale={locale} iconOnly ariaLabel={t.share}/></div>
    </>
  );
  const discussion = (
    <DiscussionComposerProvider key={question.id} locale={locale} slug={question.slug}>
    <div className={`${styles.shell} ${workspace.discussion}`} data-panel={panel}>
      <header className={workspace.discussionHeader}>
        {panel ? <><strong>{t.details}</strong><Link href="/community" scroll={false} aria-label={locale === "de" ? "Schließen" : "Yopish"} className={workspace.iconButton}><X size={20} aria-hidden="true"/></Link></> :
          <><Link href="/community" className={workspace.detailBack}><ArrowLeft size={19} aria-hidden="true"/>{t.back}</Link><span className={workspace.topicChip}># {categoryLabel ?? t.discussion}</span></>}
      </header>
      <div className={workspace.discussionScroll}>
        <article className={workspace.questionArticle}>
          {isOwner ? (
            <OwnQuestionEditor key={question.id} question={question} categories={categories} locale={locale} panel={panel}
              attachments={readyAttachments.map(a => ({ id: a.id, fileName: a.fileName, contentType: a.contentType, byteSize: a.byteSize }))}
              actions={questionActions}>
              {questionContent}
            </OwnQuestionEditor>
          ) : <>{questionContent}<div className={workspace.detailActions}>{questionActions}</div></>}
        </article>
        <section aria-labelledby="answers-heading" className={workspace.detailAnswers}>
          <div className={workspace.answersTitle}><MessageCircle size={17} aria-hidden="true"/><h2 id="answers-heading" tabIndex={-1}>{t.answers} · {answers.length}</h2></div>
          {answers.length === 0 && <p className={workspace.emptyAnswers}>{t.noAnswers}</p>}
                  {answers.length > 0 && (
                    <div className={styles.answerList}>
                      {answers.map((answer, index) => {
                        const answerOwner = currentUser?.user.id === answer.authorUserId;
                        const replies = repliesByAnswer.get(answer.id) ?? [];
                        const previous = answers[index - 1];
                        // Only group consecutive answers without an intervening comment thread.
                        const continuation = !!previous && previous.authorUserId === answer.authorUserId
                          && !(repliesByAnswer.get(previous.id)?.length);
                        return (
                          <article key={answer.id} id={`answer-${answer.id}`} className={styles.answerItem} tabIndex={-1}
                            data-continuation={continuation}>
                            <OwnAnswerControls locale={locale} slug={question.slug} answerId={answer.id} body={answer.body} isOwner={answerOwner}
                              authorName={authorLabel(answer.authorUserId)} authorAvatarUrl={authorProfiles.get(answer.authorUserId)?.avatarUrl}
                              continuation={continuation} createdAt={answer.createdAt} formattedDate={formatDate(answer.createdAt, locale)}
                              attachments={<SavolAttachmentGallery locale={locale} items={(answerAttachments.get(answer.id) ?? []).map(a => ({ id: a.id, fileName: a.fileName, contentType: a.contentType, byteSize: a.byteSize }))} endpoint="answer" compact />}
                              actions={<>
                                <AnswerVoteButtons locale={locale} slug={question.slug} answerId={answer.id} upCount={helpfulCounts.get(answer.id) ?? 0} downCount={downvoteCounts.get(answer.id) ?? 0} />
                                <AnswerReplyForm locale={locale} slug={question.slug} answerId={answer.id} targetName={authorLabel(answer.authorUserId)} preview={answer.body} authenticated={!!currentUser} />
                              </>}
                            />
                            {replies.length > 0 && (
                                <CommentThread
                                  currentUserId={currentUser?.user.id}
                                  locale={locale}
                                  slug={question.slug}
                                  answerId={answer.id}
                                  answerAuthorName={authorLabel(answer.authorUserId)}
                                  replies={replies.map((reply) => ({
                                    ...reply,
                                    authorName: authorLabel(reply.authorUserId),
                                    authorInitials: initials(reply.authorUserId),
                                    authorAvatarUrl: authorProfiles.get(reply.authorUserId)?.avatarUrl ?? null,
                                    formattedDate: formatDate(reply.createdAt, locale),
                                  }))}
                                />
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}

        </section>
      </div>
      <section id="answer-form-heading" className={`${styles.composerSection} ${workspace.answerComposer}`} aria-label={t.yourAnswer} tabIndex={-1}>
        <CreateAnswerForm locale={locale} slug={question.slug}/>
      </section>
    </div>
    </DiscussionComposerProvider>
  );

  if (panel) return <aside key={question.slug} data-savol-workspace data-savol-panel className={workspace.panel} aria-labelledby="question-title">{discussion}{contextAside}</aside>;

  return (
    <main key={question.slug} data-savol-workspace className={workspace.directDetail}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}/>
      <aside className={workspace.detailRecent} aria-label={t.recent}>
        <h2 className={workspace.sidebarTitle}>{t.recent}</h2>
        <Link href="/community" className={workspace.detailBack}><ArrowLeft size={17} aria-hidden="true"/>{t.back}</Link>
        <nav className={workspace.recentList} aria-label={t.recent}>
        {navigationQuestions.map(item => <a key={item.id} href={`/${locale}/community/${item.slug}`} aria-current={item.id === question.id ? "page" : undefined} className={workspace.recentLink}>
          <strong>{item.title}</strong><span># {categoryLabels.get(item.categoryId) ?? t.questionLabel}</span>
        </a>)}
        </nav>
        <a href={`/${locale}/community/new`} className={workspace.secondary}><Plus size={19} aria-hidden="true"/>{t.ask}</a>
      </aside>
      {discussion}
      {contextAside}
    </main>
  );
}
