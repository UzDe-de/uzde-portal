import { getDb } from "@/lib/db";

import type {
  Answer,
  Question,
  QuestionCategory,
  QuestionTag,
  SavolContentLanguage,
  SavolContentStatus,
  SavolTaxonomyStatus,
} from "@/types/savol";

type QuestionCategoryRow = {
  id: string;
  key: string;
  label_uz: string;
  label_de: string;
  sort_order: number;
  status: string;
};

type QuestionTagRow = {
  id: string;
  key: string;
  label_uz: string;
  label_de: string;
  status: string;
};

type QuestionRow = {
  id: string;
  author_user_id: string;
  category_id: string;
  location_id: string | null;
  slug: string;
  title: string;
  body: string;
  content_language: string;
  status: string;
  created_at: string | Date;
  updated_at: string | Date;
};

type AnswerRow = {
  id: string;
  question_id: string;
  author_user_id: string;
  body: string;
  status: string;
  created_at: string | Date;
  updated_at: string | Date;
};

export type CreateQuestionInput = Readonly<{
  authorUserId: string;
  categoryId: string;
  locationId: string | null;
  slug: string;
  title: string;
  body: string;
  contentLanguage: SavolContentLanguage;
  tagIds: ReadonlyArray<string>;
}>;

export type CreateAnswerInput = Readonly<{
  questionId: string;
  authorUserId: string;
  body: string;
}>;

function toDateTimeString(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function normalizeContentLanguage(value: string): SavolContentLanguage {
  return value === "de" ? "de" : "uz";
}

function normalizeContentStatus(value: string): SavolContentStatus {
  if (value === "hidden" || value === "removed") {
    return value;
  }

  return "published";
}

function normalizeTaxonomyStatus(value: string): SavolTaxonomyStatus {
  return value === "inactive" ? "inactive" : "active";
}

function toQuestionCategory(row: QuestionCategoryRow): QuestionCategory {
  return {
    id: row.id,
    key: row.key,
    labelUz: row.label_uz,
    labelDe: row.label_de,
    sortOrder: row.sort_order,
    status: normalizeTaxonomyStatus(row.status),
  };
}

function toQuestionTag(row: QuestionTagRow): QuestionTag {
  return {
    id: row.id,
    key: row.key,
    labelUz: row.label_uz,
    labelDe: row.label_de,
    status: normalizeTaxonomyStatus(row.status),
  };
}

function toQuestion(row: QuestionRow): Question {
  return {
    id: row.id,
    authorUserId: row.author_user_id,
    categoryId: row.category_id,
    locationId: row.location_id,
    slug: row.slug,
    title: row.title,
    body: row.body,
    contentLanguage: normalizeContentLanguage(row.content_language),
    status: normalizeContentStatus(row.status),
    createdAt: toDateTimeString(row.created_at),
    updatedAt: toDateTimeString(row.updated_at),
  };
}

function toAnswer(row: AnswerRow): Answer {
  return {
    id: row.id,
    questionId: row.question_id,
    authorUserId: row.author_user_id,
    body: row.body,
    status: normalizeContentStatus(row.status),
    createdAt: toDateTimeString(row.created_at),
    updatedAt: toDateTimeString(row.updated_at),
  };
}

const questionSelect = `
  SELECT
    id::text,
    author_user_id::text,
    category_id::text,
    location_id::text,
    slug,
    title,
    body,
    content_language,
    status,
    created_at,
    updated_at
  FROM questions
`;

const answerSelect = `
  SELECT
    id::text,
    question_id::text,
    author_user_id::text,
    body,
    status,
    created_at,
    updated_at
  FROM answers
`;

export async function getActiveQuestionCategories(): Promise<
  ReadonlyArray<QuestionCategory>
> {
  const result = await getDb().query<QuestionCategoryRow>(
    `
      SELECT
        id::text,
        key,
        label_uz,
        label_de,
        sort_order,
        status
      FROM question_categories
      WHERE status = 'active'
      ORDER BY sort_order ASC, id ASC
    `,
  );

  return result.rows.map(toQuestionCategory);
}

export async function getActiveQuestionTags(): Promise<
  ReadonlyArray<QuestionTag>
> {
  const result = await getDb().query<QuestionTagRow>(
    `
      SELECT
        id::text,
        key,
        label_uz,
        label_de,
        status
      FROM question_tags
      WHERE status = 'active'
      ORDER BY key ASC, id ASC
    `,
  );

  return result.rows.map(toQuestionTag);
}

export async function getPublishedQuestions(
  limit = 30,
): Promise<ReadonlyArray<Question>> {
  const safeLimit = Math.max(1, Math.min(limit, 100));

  const result = await getDb().query<QuestionRow>(
    `
      ${questionSelect}
      WHERE status = 'published'
      ORDER BY created_at DESC, id DESC
      LIMIT $1
    `,
    [safeLimit],
  );

  return result.rows.map(toQuestion);
}

/** Public sitemap records, without private or unneeded question fields. */
export async function getPublishedQuestionSitemapEntries(): Promise<ReadonlyArray<Pick<Question, "slug" | "updatedAt">>> {
  const result = await getDb().query<{ slug: string; updated_at: string | Date }>(
    `SELECT slug, updated_at FROM questions WHERE status = 'published' ORDER BY updated_at DESC, id DESC`,
  );
  return result.rows.map(row => ({ slug: row.slug, updatedAt: toDateTimeString(row.updated_at) }));
}

export async function getPublishedQuestionBySlug(
  slug: string,
): Promise<Question | null> {
  const result = await getDb().query<QuestionRow>(
    `
      ${questionSelect}
      WHERE slug = $1
        AND status = 'published'
      LIMIT 1
    `,
    [slug],
  );

  const row = result.rows[0];
  return row ? toQuestion(row) : null;
}

export async function getPublishedAnswersForQuestion(
  questionId: string,
): Promise<ReadonlyArray<Answer>> {
  const result = await getDb().query<AnswerRow>(
    `
      ${answerSelect}
      WHERE question_id = $1
        AND status = 'published'
      ORDER BY created_at ASC, id ASC
    `,
    [questionId],
  );

  return result.rows.map(toAnswer);
}

/** One read-only query for the question feed; mirror the detail page's published-answer rule. */
export async function getPublishedAnswerCountsForQuestions(
  questionIds: readonly string[],
): Promise<Map<string, number>> {
  const ids = [...new Set(questionIds)];
  if (ids.length === 0) return new Map();
  const result = await getDb().query<{ question_id: string; answer_count: number }>(
    `SELECT question_id::text, COUNT(*)::int AS answer_count
     FROM answers
     WHERE status = 'published' AND question_id = ANY($1::bigint[])
     GROUP BY question_id`,
    [ids],
  );
  return new Map(result.rows.map(row => [row.question_id, row.answer_count]));
}

/** Public counters use all published questions and answers, not the limited feed. */
export async function getPublishedCommunityStats(): Promise<{
  questionCount: number;
  answerCount: number;
  unansweredCount: number;
  categoryCounts: Map<string, number>;
}> {
  const { rows } = await getDb().query<{
    category_id: string;
    question_count: number;
    answer_count: number;
    unanswered_count: number;
  }>(`
    SELECT
      q.category_id::text AS category_id,
      COUNT(*)::int AS question_count,
      COALESCE(SUM(a.answer_count), 0)::int AS answer_count,
      COUNT(*) FILTER (WHERE a.answer_count IS NULL)::int AS unanswered_count
    FROM questions q
    LEFT JOIN (
      SELECT question_id, COUNT(*) AS answer_count
      FROM answers
      WHERE status = 'published'
      GROUP BY question_id
    ) a ON a.question_id = q.id
    WHERE q.status = 'published'
    GROUP BY q.category_id
  `);
  const categoryCounts = new Map(rows.map(row => [row.category_id, row.question_count]));
  return {
    questionCount: rows.reduce((sum, row) => sum + row.question_count, 0),
    answerCount: rows.reduce((sum, row) => sum + row.answer_count, 0),
    unansweredCount: rows.reduce((sum, row) => sum + row.unanswered_count, 0),
    categoryCounts,
  };
}

export async function createQuestion(
  input: CreateQuestionInput,
): Promise<Question> {
  const client = await getDb().connect();

  try {
    await client.query("BEGIN");

    const questionResult = await client.query<QuestionRow>(
      `
        INSERT INTO questions (
          author_user_id,
          category_id,
          location_id,
          slug,
          title,
          body,
          content_language
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING
          id::text,
          author_user_id::text,
          category_id::text,
          location_id::text,
          slug,
          title,
          body,
          content_language,
          status,
          created_at,
          updated_at
      `,
      [
        input.authorUserId,
        input.categoryId,
        input.locationId,
        input.slug,
        input.title,
        input.body,
        input.contentLanguage,
      ],
    );

    const question = questionResult.rows[0];

    if (!question) {
      throw new Error("Question insert did not return a row.");
    }

    for (const tagId of [...new Set(input.tagIds)]) {
      await client.query(
        `
          INSERT INTO question_tag_assignments (question_id, tag_id)
          VALUES ($1, $2)
          ON CONFLICT (question_id, tag_id) DO NOTHING
        `,
        [question.id, tagId],
      );
    }

    await client.query("COMMIT");
    return toQuestion(question);
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch {}
    throw error;
  } finally {
    client.release();
  }
}

export async function createAnswer(
  input: CreateAnswerInput,
): Promise<Answer> {
  const result = await getDb().query<AnswerRow>(
    `
      INSERT INTO answers (
        question_id,
        author_user_id,
        body
      )
      VALUES ($1, $2, $3)
      RETURNING
        id::text,
        question_id::text,
        author_user_id::text,
        body,
        status,
        created_at,
        updated_at
    `,
    [
      input.questionId,
      input.authorUserId,
      input.body,
    ],
  );

  const answer = result.rows[0];

  if (!answer) {
    throw new Error("Answer insert did not return a row.");
  }

  return toAnswer(answer);
}

export async function getAnswerHelpfulCounts(
  answerIds: ReadonlyArray<string>,
): Promise<ReadonlyMap<string, number>> {
  const uniqueAnswerIds = [...new Set(answerIds)];

  if (uniqueAnswerIds.length === 0) {
    return new Map();
  }

  const result = await getDb().query<{
    answer_id: string;
    helpful_count: number;
  }>(
    `
      SELECT
        answer_id::text,
        COUNT(*)::int AS helpful_count
      FROM answer_helpful_votes
      WHERE answer_id = ANY($1::bigint[])
      GROUP BY answer_id
    `,
    [uniqueAnswerIds],
  );

  return new Map(
    result.rows.map((row) => [row.answer_id, row.helpful_count] as const),
  );
}

export async function hasUserMarkedAnswerHelpful(
  answerId: string,
  userId: string,
): Promise<boolean> {
  const result = await getDb().query<{ exists: boolean }>(
    `
      SELECT EXISTS (
        SELECT 1
        FROM answer_helpful_votes
        WHERE answer_id = $1
          AND user_id = $2
      ) AS exists
    `,
    [answerId, userId],
  );

  return result.rows[0]?.exists ?? false;
}

export async function toggleAnswerHelpfulVote(
  answerId: string,
  userId: string,
): Promise<boolean> {
  const client = await getDb().connect();

  try {
    await client.query("BEGIN");

    const deleted = await client.query(
      `
        DELETE FROM answer_helpful_votes
        WHERE answer_id = $1
          AND user_id = $2
        RETURNING answer_id
      `,
      [answerId, userId],
    );

    if ((deleted.rowCount ?? 0) > 0) {
      await client.query("COMMIT");
      return false;
    }

    await client.query(
      `
        INSERT INTO answer_helpful_votes (answer_id, user_id)
        VALUES ($1, $2)
        ON CONFLICT (answer_id, user_id) DO NOTHING
      `,
      [answerId, userId],
    );

    await client.query("COMMIT");
    return true;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {}
    throw error;
  } finally {
    client.release();
  }
}

export async function getQuestionFollowCount(
  questionId: string,
): Promise<number> {
  const result = await getDb().query<{ follow_count: number }>(
    `
      SELECT COUNT(*)::int AS follow_count
      FROM question_follows
      WHERE question_id = $1
    `,
    [questionId],
  );

  return result.rows[0]?.follow_count ?? 0;
}

export async function isQuestionFollowedByUser(
  questionId: string,
  userId: string,
): Promise<boolean> {
  const result = await getDb().query<{ exists: boolean }>(
    `
      SELECT EXISTS (
        SELECT 1
        FROM question_follows
        WHERE question_id = $1
          AND user_id = $2
      ) AS exists
    `,
    [questionId, userId],
  );

  return result.rows[0]?.exists ?? false;
}

export async function toggleQuestionFollow(
  questionId: string,
  userId: string,
): Promise<boolean> {
  const client = await getDb().connect();

  try {
    await client.query("BEGIN");

    const deleted = await client.query(
      `
        DELETE FROM question_follows
        WHERE question_id = $1
          AND user_id = $2
        RETURNING question_id
      `,
      [questionId, userId],
    );

    if ((deleted.rowCount ?? 0) > 0) {
      await client.query("COMMIT");
      return false;
    }

    await client.query(
      `
        INSERT INTO question_follows (question_id, user_id)
        VALUES ($1, $2)
        ON CONFLICT (question_id, user_id) DO NOTHING
      `,
      [questionId, userId],
    );

    await client.query("COMMIT");
    return true;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {}
    throw error;
  } finally {
    client.release();
  }
}


/** Update only a published question belonging to the signed-in public user. */
export async function updateOwnPublishedQuestion(input: {
  questionId: string;
  authorUserId: string;
  categoryId: string;
  title: string;
  body: string;
}): Promise<boolean> {
  const result = await getDb().query(
    `UPDATE questions
     SET category_id = $3::bigint, title = $4, body = $5, updated_at = NOW()
     WHERE id = $1::bigint AND author_user_id = $2::bigint
       AND status = 'published'
     RETURNING id`,
    [input.questionId, input.authorUserId, input.categoryId, input.title, input.body],
  );
  return (result.rowCount ?? 0) === 1;
}

/** Only the published answer's author may update it, while its question remains published. */
export async function updateOwnPublishedAnswer(input: {
  answerId: string;
  questionId: string;
  authorUserId: string;
  body: string;
}): Promise<boolean> {
  const result = await getDb().query(
    `UPDATE answers a
     SET body = $4, updated_at = NOW()
     FROM questions q
     WHERE a.id = $1::bigint
       AND a.question_id = $2::bigint
       AND a.author_user_id = $3::bigint
       AND a.status = 'published'
       AND q.id = a.question_id
       AND q.status = 'published'
     RETURNING a.id`,
    [input.answerId, input.questionId, input.authorUserId, input.body],
  );
  return (result.rowCount ?? 0) === 1;
}

/** Soft removal retains related replies, votes and attachment records. */
export async function removeOwnPublishedAnswer(input: {
  answerId: string;
  questionId: string;
  authorUserId: string;
}): Promise<boolean> {
  const result = await getDb().query(
    `UPDATE answers a
     SET status = 'removed', updated_at = NOW()
     FROM questions q
     WHERE a.id = $1::bigint
       AND a.question_id = $2::bigint
       AND a.author_user_id = $3::bigint
       AND a.status = 'published'
       AND q.id = a.question_id
       AND q.status = 'published'
     RETURNING a.id`,
    [input.answerId, input.questionId, input.authorUserId],
  );
  return (result.rowCount ?? 0) === 1;
}


/** Remove a question and all of its answers/replies from public view atomically.
 * Records remain for audit and relational integrity; no physical deletion occurs.
 */
export async function removeOwnPublishedQuestion(input: {
  questionId: string;
  authorUserId: string;
}): Promise<boolean> {
  const client = await getDb().connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `UPDATE questions SET status = 'removed', updated_at = NOW()
       WHERE id = $1::bigint AND author_user_id = $2::bigint
         AND status = 'published' RETURNING id`,
      [input.questionId, input.authorUserId],
    );
    if (result.rowCount !== 1) {
      await client.query("ROLLBACK");
      return false;
    }
    await client.query(
      `UPDATE answer_replies SET status = 'removed', body = '[removed]', updated_at = NOW()
       WHERE answer_id IN (SELECT id FROM answers WHERE question_id = $1::bigint)
         AND status <> 'removed'`,
      [input.questionId],
    );
    await client.query(
      `UPDATE answers SET status = 'removed', updated_at = NOW()
       WHERE question_id = $1::bigint AND status <> 'removed'`,
      [input.questionId],
    );
    // Avoid stale in-app notifications linking to a removed question.
    await client.query(`DELETE FROM notifications WHERE question_id = $1::bigint`, [input.questionId]);
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
