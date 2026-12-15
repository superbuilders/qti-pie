/**
 * Feedback's host side: what a DELETE of the QTI service's `/api/feedback` routes decides from what
 * it read ({@link withdrawalOf}) and the facts of TimeBack's feedback rows its bulk load sends
 * ({@link feedbackFactsOf}). The programs, ported from TimeBack's `src/routes/feedback.ts` and
 * `src/db/feedback.ts` (beyond-qti-2 9d08345) (lane TIMEBACK-FEEDBACK), are
 * `#qti-history/writes-feedback.schema.ts`'s and `#qti-history/reads-keys.schema.ts`'s.
 *
 * The relations are `#qti-history/relations.schema.ts`'s {@link Feedback},
 * {@link FeedbackQuestion}, {@link FeedbackWithdrawn} and {@link FeedbackQuestionWithdrawn}, all
 * closed and keyed by a feedback row's identifier and ordinal (TimeBack's row id where loaded, the
 * creation instant where created): a create inserts a feedback row, a DELETE inserts its
 * withdrawal, and nothing is ever updated or removed, so a withdrawn feedback stays for good. An
 * identifier has at most one live row (`LiveFeedback`), the one every route addresses by the
 * identifier, as TimeBack's `findLive` does. Whether a question's QUESTION feedback is live is read
 * from `LiveQuestionFeedback`, inside the question's unit (`FeedbackSubject`), which every create
 * and withdrawal of a feedback naming the question borrows: so a withdrawal that reads "no other
 * live QUESTION feedback names the question" reads it with every earlier such write committed and
 * none running beside it.
 *
 * The routes, as the QTI service serves them over these programs:
 *
 * - **POST `/feedback/question` and `/feedback/lesson`**: `feedbackCreate`, the identifier minted by
 *   the service, `createdAt` and `updatedAt` the database's clock (microseconds; the reply
 *   serializes them as TimeBack's `timestamptz(3)` did, rounded to milliseconds), `__v` 0, each
 *   read back. The question route's `humanApproved: true` with a `questionId` first marks the item,
 *   as TimeBack does, in a call of its own before the create.
 * - **markHumanApproved(questionId, value)**: `#qti-history/writes.schema.ts`'s `itemsMetadataWrite`
 *   with one edit, on the writer's login: the item's live change followed by one that sets the
 *   patched metadata, keeps `version` (TimeBack's `__v`), moves `updatedAt` to the clock and raises
 *   the revision (the ETag). It answers the matched count, 1 for a live item and 0 for none, with
 *   no owner check; where the patch leaves the metadata as it is, the caller writes nothing and
 *   answers 1, as TimeBack's `patchMetadata` writes no row it leaves unchanged.
 * - **DELETE `/feedback/:id`**: the caller reads `liveFeedbackOf` (none: 404), then
 *   `feedbackQuestionOf` and, for a feedback that names a question, `documentOf` the item, and
 *   {@link withdrawalOf} picks the one write; a write that answers `unchanged`, or is refused at a
 *   key another call took first, lost a race, and the caller reads again and decides again. The
 *   withdrawal and the clearing of the item's `metadata.humanApproved` are one transaction
 *   (`feedbackWithdrawClearing`): a deliberate difference from TimeBack, which wrote the soft
 *   delete and the metadata in two transactions, unordered against any other write, so a create
 *   racing a DELETE could leave a question with live QUESTION feedback and its approval cleared, or
 *   two DELETEs each see the other live and leave it approved (QTI-service's ruling, 2026-12-11).
 * - **GET `/feedback/lesson/:lessonId`**: answers `[]` with no read, TimeBack's kept bug, so no
 *   program serves it.
 *
 * Two DELETEs of one live feedback racing each other answer 200 and 404, as the two in either order
 * would; TimeBack's could both answer 200, each soft-deleting a row the other already had.
 *
 * Two more differences from TimeBack's table, each forced by its row's meaning here: a feedback
 * this store withdraws keeps its `updatedAt`, its withdrawal's time being
 * {@link FeedbackWithdrawn}'s `at` (TimeBack moved `updated_at` to the deletion time; nothing reads
 * a withdrawn feedback), and TimeBack's `legacy_id`, which no route answers, is not stored.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import type {
  Feedback,
  FeedbackQuestion,
  FeedbackQuestionWithdrawn,
  FeedbackWithdrawn,
} from "#qti-history/relations.schema.ts";

/**
 * What a DELETE read of a live feedback row: its question, if it names one, with how many live
 * QUESTION feedback name it (the row itself among them where it is one), and the item: `missing`
 * where no key holds the question's id, an id that is no `DocumentIdentifier` (`""` among them)
 * included.
 */
export interface WithdrawalRead {
  readonly identifier: string;
  readonly ordinal: bigint;
  readonly type: "LESSON" | "QUESTION";
  readonly question:
    | { readonly kind: "none" }
    | {
        readonly kind: "named";
        readonly questionId: string;
        readonly live: bigint;
        readonly item:
          | { readonly kind: "missing" }
          | { readonly kind: "withdrawn" }
          | {
              readonly kind: "live";
              readonly read: bigint;
              readonly clears: boolean;
            };
      };
}

/**
 * The write a DELETE makes, by program, with its parameters but the clock's and, for a clearing,
 * the patched metadata facts the caller states at `seq`.
 */
export type Withdrawal =
  | { readonly program: "feedbackWithdraw"; readonly identifier: string; readonly ordinal: bigint }
  | {
      readonly program: "feedbackWithdrawQuestion";
      readonly identifier: string;
      readonly ordinal: bigint;
      readonly questionId: string;
      readonly read: bigint;
      readonly settled: boolean;
    }
  | {
      readonly program: "feedbackWithdrawClearing";
      readonly identifier: string;
      readonly ordinal: bigint;
      readonly questionId: string;
      readonly read: bigint;
      readonly seq: bigint;
    };

/**
 * The one write a DELETE makes of what it read: TimeBack's rule, that the item's
 * `metadata.humanApproved` is set false where the feedback names a question and no live QUESTION
 * feedback names it after the withdrawal, and where the item is live and the patch changes its
 * metadata (`clears`: the caller's patch of the value it read at `read`; TimeBack writes nothing
 * where it changes nothing and nothing for a missing or withdrawn item).
 *
 * @param seen - What the DELETE read of the live feedback row.
 * @returns The write.
 */
export const withdrawalOf = (seen: WithdrawalRead): Withdrawal => {
  const row = { identifier: seen.identifier, ordinal: seen.ordinal };
  if (seen.question.kind === "none") {
    return { ...row, program: "feedbackWithdraw" };
  }
  const { item, live, questionId: question } = seen.question;
  const remaining = seen.type === "QUESTION" ? live - 1n : live;
  const named = { ...row, questionId: question };

  if (item.kind !== "live") {
    return { ...named, program: "feedbackWithdrawQuestion", read: 0n, settled: false };
  }
  if (remaining > 0n || !item.clears) {
    return {
      ...named,
      program: "feedbackWithdrawQuestion",
      read: item.read,
      settled: remaining <= 0n,
    };
  }

  return { ...named, program: "feedbackWithdrawClearing", read: item.read, seq: item.read + 1n };
};

/**
 * A row of TimeBack's `feedback` table, as its loader reads it: its row id, `question_id` and
 * `deleted_at` null where absent, its times as microseconds since the Unix epoch.
 */
export interface TimebackFeedbackRow {
  readonly id: bigint;
  readonly identifier: string;
  readonly questionId: string | null;
  readonly userId: string;
  readonly feedback: string;
  readonly type: "LESSON" | "QUESTION";
  readonly lessonId: string;
  readonly version: bigint;
  readonly createdAt: bigint;
  readonly updatedAt: bigint;
  readonly deletedAt: bigint | null;
}

/**
 * The facts of TimeBack's feedback rows, for `feedbackLoad`, each row one feedback row of its
 * identifier, its ordinal TimeBack's row id and its floor 0 (loaded): its text as UTF-8, by digest;
 * its question where it names one; its withdrawal at its `deleted_at` where it has one; and its
 * question's record of that withdrawal where it names a question. Rows that share an identifier
 * load as its rows, at most one of them live ("Feedback live once" refuses more).
 *
 * @param rows - The rows.
 * @returns The facts.
 */
export const feedbackFactsOf = (
  rows: ReadonlyArray<TimebackFeedbackRow>,
): {
  readonly Feedback: ReadonlyArray<gSchema.CallerRow<typeof Feedback>>;
  readonly FeedbackQuestion: ReadonlyArray<gSchema.CallerRow<typeof FeedbackQuestion>>;
  readonly FeedbackQuestionWithdrawn: ReadonlyArray<gSchema.CallerRow<typeof FeedbackQuestionWithdrawn>>;
  /**
   * grizzle's CallerRow types a bytea attribute as its literal's PostgreSQL text (`gSchema.bytea`'s
   * `Typed<Bytea, string>`), while its runtime encodes a bytea from its bytes (run's kit.ts
   * `bytea`): the host sends the text's bytes. UNSURE(grizzle): CallerRow of a bytea.
   */
  readonly FeedbackText: ReadonlyArray<{ readonly text: Uint8Array }>;
  readonly FeedbackWithdrawn: ReadonlyArray<gSchema.CallerRow<typeof FeedbackWithdrawn>>;
} => {
  const encoder = new TextEncoder();

  return {
    Feedback: rows.map((row) => ({
      createdAt: row.createdAt,
      hasQuestion: row.questionId !== null,
      identifier: row.identifier,
      lessonId: row.lessonId,
      ordinal: row.id,
      ordinalFloor: 0n,
      textDigest: gSchema.Sha256.ofBytes(encoder.encode(row.feedback)),
      type: row.type,
      updatedAt: row.updatedAt,
      userId: row.userId,
      version: row.version,
    })),
    FeedbackQuestion: rows.flatMap((row) =>
      row.questionId === null
        ? []
        : [
            {
              identifier: row.identifier,
              ordinal: row.id,
              questionId: row.questionId,
              type: row.type,
            },
          ],
    ),
    FeedbackQuestionWithdrawn: rows.flatMap((row) =>
      row.questionId === null || row.deletedAt === null
        ? []
        : [{ identifier: row.identifier, ordinal: row.id, questionId: row.questionId }],
    ),
    FeedbackText: rows.map((row) => ({ text: encoder.encode(row.feedback) })),
    FeedbackWithdrawn: rows.flatMap((row) =>
      row.deletedAt === null
        ? []
        : [{ at: row.deletedAt, identifier: row.identifier, ordinal: row.id }],
    ),
  };
};
