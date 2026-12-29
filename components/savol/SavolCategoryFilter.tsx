"use client";

import { useId, useMemo, useState } from "react";
import { Hash, MessageSquare, MessagesSquare, Plus, Search, X } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import PublicUserAvatar from "@/components/account/PublicUserAvatar";
import { filterSavolQuestions, type SavolAnswerFilter, type SavolCatalogCategory, type SavolCatalogQuestion } from "@/lib/savol/savol-catalog";
import styles from "./SavolWorkspace.module.css";
import SavolResizeHandle from "./SavolResizeHandle";

type Props = Readonly<{
  de: boolean;
  categories: readonly SavolCatalogCategory[];
  questions: readonly SavolCatalogQuestion[];
  limit: number;
  stats: Readonly<{ questionCount: number; answerCount: number; unansweredCount: number }>;
}>;

export default function SavolCategoryFilter({ de, categories, questions, limit, stats }: Props) {
  const [topic, setTopic] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SavolAnswerFilter>("all");
  const pathname = usePathname();
  const router = useRouter();
  const resultsId = useId();
  const searchId = useId();
  const matching = useMemo(() => filterSavolQuestions(questions, topic, query, filter), [questions, topic, query, filter]);
  const allTopics = de ? "Alle Themen" : "Barchasi";
  const ask = de ? "Frage stellen" : "Savol berish";
  const filterOptions: ReadonlyArray<{id: SavolAnswerFilter; label: string}> = [
    { id: "all", label: de ? "Alle" : "Barchasi" },
    { id: "unanswered", label: de ? "Offen" : "Javobsiz" },
    { id: "answered", label: de ? "Beantwortet" : "Javobli" },
  ];
  const searchLabel = de ? "Fragen suchen" : "Savollarni qidirish";
  const number = new Intl.NumberFormat(de ? "de-DE" : "uz-UZ");
  const statistics = [
    { count: stats.questionCount, label: de ? "Fragen insgesamt" : "Jami savollar" },
    { count: stats.answerCount, label: de ? "Antworten insgesamt" : "Jami javoblar" },
    { count: stats.unansweredCount, label: de ? "Offene Fragen" : "Javob kutmoqda" },
  ];
  const reset = () => { setTopic(null); setQuery(""); setFilter("all"); };

  function selectQuestion(event: React.MouseEvent<HTMLAnchorElement>, slug: string) {
    // Desktop intercepts the canonical route; mobile follows the regular detail page.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !window.matchMedia("(min-width: 1024px)").matches) return;
    event.preventDefault();
    router.push(`/community/${slug}`, { scroll: false });
  }
  return (
    <main data-savol-workspace data-savol-feed className={styles.feedLayout}>
      <dl className={styles.statistics} aria-label={de ? "Community-Statistik" : "Community statistikasi"}>
        {statistics.map(stat => <div key={stat.label} className={styles.stat}><dt>{stat.label}</dt><dd>{number.format(stat.count)}</dd></div>)}
      </dl>
      <aside id="savol-topics-pane" data-savol-resizable="topics" className={styles.sidebar} aria-label={de ? "Fragen filtern" : "Savollarni saralash"}>
        <SavolResizeHandle side="topics" de={de}/>
        <nav aria-label={de ? "Community-Navigation" : "Community navigatsiyasi"}>
          <h2 className={styles.sidebarTitle}>{de ? "Themen" : "Mavzular"}</h2>
          <button type="button" className={styles.sideButton} aria-pressed={topic === null} aria-controls={resultsId} onClick={() => setTopic(null)}>
            <span className={styles.sideLabel}><MessagesSquare size={18} strokeWidth={1.6} aria-hidden="true"/>{de ? "Alle Themen" : "Barcha mavzular"}</span><span className={styles.sideCount}>{number.format(stats.questionCount)}</span>
          </button>
          <div role="group" aria-label={de ? "Themen" : "Mavzular"}>
          {categories.map(category => <button key={category.id} className={styles.sideButton} type="button" aria-pressed={topic === category.id} aria-controls={resultsId} onClick={() => setTopic(category.id)}>
            <span className={styles.sideLabel}><Hash size={16} strokeWidth={1.6} aria-hidden="true"/>{category.label}</span><span className={styles.sideCount}>{number.format(category.count)}</span>
          </button>)}
          </div>
        </nav>
      </aside>

      <section className={styles.feed} aria-labelledby="savol-feed-title">
        <header className={styles.feedHeading}>
          <div className={styles.feedTitle}>
            <h2 id="savol-feed-title">{de ? "Diskussionen" : "Muhokamalar"}</h2>
            <span className={styles.count} role="status">{number.format(matching.length)} {de ? matching.length === 1 ? "Frage" : "Fragen" : "ta savol"}</span>
          </div>
          <a href={de ? "/de/community/new" : "/uz/community/new"} className={`${styles.primary} ${styles.feedAsk}`}><Plus size={19} aria-hidden="true"/>{ask}</a>
        </header>
        <div className={styles.topicChips} role="group" aria-label={de ? "Themen" : "Mavzular"}>
          <button type="button" aria-pressed={topic === null} aria-controls={resultsId} onClick={() => setTopic(null)}>{allTopics}</button>
          {categories.map(category => <button key={category.id} type="button" aria-pressed={topic === category.id} aria-controls={resultsId} onClick={() => setTopic(category.id)}>{category.label}{category.count > 0 && <span className={styles.chipCount}>{category.count}</span>}</button>)}
        </div>
        <div className={styles.feedControls}>
        <nav className={styles.tabs} aria-label={de ? "Antwortstatus" : "Javob holati"}>
          {filterOptions.map(option => <button key={option.id} type="button" aria-pressed={filter === option.id} aria-controls={resultsId} onClick={() => setFilter(option.id)}>{option.label}</button>)}
        </nav>
        <div className={styles.feedSearch}>
          <Search size={16} aria-hidden="true"/>
          <label htmlFor={searchId} className={styles.srOnly}>{searchLabel}</label>
          <input type="search" id={searchId} value={query} onChange={event => setQuery(event.target.value)} placeholder={searchLabel} autoComplete="off" aria-controls={resultsId} />
          {query && <button type="button" className={styles.iconButton} onClick={() => setQuery("")} aria-label={de ? "Suche löschen" : "Qidiruvni tozalash"}><X size={15} aria-hidden="true"/></button>}
        </div>
        </div>
        <div className={styles.feedScroll} id={resultsId}>
          {stats.questionCount > questions.length && <p className={styles.limit}>{de ? `Suche und Filter in den neuesten ${Math.min(limit, questions.length)} von ${number.format(stats.questionCount)} Fragen` : `Qidiruv va filtrlar: jami ${number.format(stats.questionCount)} ta savoldan so‘nggi ${Math.min(limit, questions.length)} tasi`}</p>}
          {matching.length === 0 ? <div className={styles.empty}>
            <MessageSquare size={34} strokeWidth={1.5} aria-hidden="true"/>
            <h2>{de ? "Keine Fragen gefunden" : "Savollar topilmadi"}</h2>
            <div className={styles.emptyActions}>
              {(topic !== null || query || filter !== "all") && <button type="button" onClick={reset} className={styles.secondary}>{de ? "Filter zurücksetzen" : "Filtrlarni tozalash"}</button>}
              <a href={de ? "/de/community/new" : "/uz/community/new"} className={styles.primary}><Plus size={19} aria-hidden="true"/>{ask}</a>
            </div>
          </div> : <div className={styles.list}>
            {matching.map(question => {
              const selected = pathname === `/community/${question.slug}`;
              return <article key={question.id} className={styles.row} data-selected={selected}>
                  <a className={styles.rowLink} href={`/${de ? "de" : "uz"}/community/${question.slug}`} aria-current={selected ? "page" : undefined} onClick={event => selectQuestion(event, question.slug)}>
                    <div className={styles.avatar}><PublicUserAvatar name={question.authorName} avatarUrl={question.authorAvatarUrl}/></div>
                    <div className={styles.rowContent}>
                      <div className={styles.byline}><strong>{question.authorName}</strong><time dateTime={question.createdAt}>{question.dateLabel}</time></div>
                      <h2 className={styles.rowTitle}>{question.title}</h2>
                      {question.excerpt && <p className={styles.excerpt}>{question.excerpt}</p>}
                      <div className={styles.rowFooter}>
                        <span className={styles.topicChip}># {question.categoryLabel.toLowerCase()}</span>
                        <span className={styles.statusChip} data-waiting={question.answerCount === 0}>
                          <span className={styles.statusDot} aria-hidden="true"/>{question.answerCount ? (de ? "Beantwortet" : "Javobli") : (de ? "Antwort offen" : "Javob kutmoqda")}
                        </span>
                      </div>
                    </div>
                    <div className={styles.answerMetric} data-waiting={question.answerCount === 0}>
                      <MessageSquare size={17} strokeWidth={1.6} aria-hidden="true"/>
                      <strong>{number.format(question.answerCount)}</strong>
                      <span>{de ? question.answerCount === 1 ? "Antwort" : "Antworten" : "javob"}</span>
                    </div>
                  </a>
                </article>;
            })}
          </div>}
        </div>
      </section>
      <a href={de ? "/de/community/new" : "/uz/community/new"} className={`${styles.primary} ${styles.fab}`}><Plus size={19} aria-hidden="true"/>{ask}</a>
    </main>
  );
}
