/**
 * Feedback: the programs of the QTI service's `/api/feedback` routes over Timeback's level (lane
 * TIMEBACK-FEEDBACK), ported from TimeBack's `src/routes/feedback.ts` and `src/db/feedback.ts`
 * (beyond-qti-2 9d08345), and the bulk load of TimeBack's feedback rows as they are.
 *
 * The relations are `#qti-history/schema.ts`'s {@link Feedback}, {@link FeedbackQuestion},
 * {@link FeedbackWithdrawn} and {@link FeedbackQuestionWithdrawn}, all closed and keyed by a
 * feedback row's identifier and ordinal (TimeBack's row id where loaded, the creation instant where
 * created): a create inserts a feedback row, a DELETE inserts its withdrawal, and nothing is ever
 * updated or removed, so a withdrawn feedback stays for good. An identifier has at most one live
 * row ({@link LiveFeedback}), the one every route addresses by the identifier, as TimeBack's
 * `findLive` does. Whether a question's QUESTION feedback is live is read from
 * {@link LiveQuestionFeedback}, inside the question's unit (`FeedbackSubject`), which every create
 * and withdrawal of a feedback naming the question borrows: so a withdrawal that reads "no other
 * live QUESTION feedback names the question" reads it with every earlier such write committed and
 * none running beside it.
 *
 * The routes, as the QTI service serves them over these programs:
 *
 * - **POST `/feedback/question` and `/feedback/lesson`**: {@link feedbackCreate}, the identifier
 *   minted by the service, `createdAt` and `updatedAt` the database's clock (microseconds; the
 *   reply serializes them as TimeBack's `timestamptz(3)` did, rounded to milliseconds), `__v` 0,
 *   each read back. The question route's `humanApproved: true` with a `questionId` first marks the
 *   item, as TimeBack does, in a call of its own before the create.
 * - **markHumanApproved(questionId, value)**: `#qti-history/logins.ts`'s `itemsMetadataWrite` with
 *   one edit, on the writer's login: the item's live change followed by one that sets the patched
 *   metadata, keeps `version` (TimeBack's `__v`), moves `updatedAt` to the clock and raises the
 *   revision (the ETag). It answers the matched count, 1 for a live item and 0 for none, with no
 *   owner check; where the patch leaves the metadata as it is, the caller writes nothing and
 *   answers 1, as TimeBack's `patchMetadata` writes no row it leaves unchanged.
 * - **DELETE `/feedback/:id`**: the caller reads {@link liveFeedbackOf} (none: 404), then
 *   {@link feedbackQuestionOf} and, for a feedback that names a question, `documentOf` the item,
 *   and {@link withdrawalOf} picks the one write; a write that answers `unchanged`, or is refused
 *   at a key another call took first, lost a race, and the caller reads again and decides again.
 *   The withdrawal and the clearing of the item's `metadata.humanApproved` are one transaction
 *   ({@link feedbackWithdrawClearing}): a deliberate difference from TimeBack, which wrote the soft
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
import * as g from "@bjornpagen/grizzle/schema";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.ts";
import { createdOrdinalOf } from "#qti-history/ordinal.ts";
import { stampedNow } from "#qti-history/stamp.ts";
import {
  ChangeRevision,
  ChangeSource,
  CurrentChange,
  DocumentChange,
  DocumentKey,
  documentTimeKey,
  Feedback,
  FeedbackOrdinal,
  FeedbackQuestion,
  FeedbackQuestionWithdrawn,
  FeedbackRef,
  FeedbackText,
  FeedbackType,
  FeedbackWithdrawn,
  LiveFeedback,
  LiveQuestionFeedback,
  RevisionFloor,
  Standing,
  Timeback,
} from "#qti-history/schema.ts";

/**
 * The greatest `natural`, PostgreSQL's greatest bigint.
 */
const naturalTop = 9_223_372_036_854_775_807n;

/**
 * The feedback a call names: its identifier.
 */
const feedbackId = g.param("identifier", FeedbackRef);

/**
 * The feedback row a call names: its ordinal, the live row's.
 */
const ordinal = g.param("ordinal", FeedbackOrdinal);

/**
 * The question a call names: the `questionId` its feedback names.
 */
const questionId = g.param("questionId", FeedbackRef);

/**
 * The database's clock, in microseconds, which `clocked` binds.
 */
const now = stampedNow;

/**
 * The item change a call read: its seq.
 */
const read = g.param("read", g.natural);

/**
 * The item change a clearing inserts: its seq, the one after `read`.
 */
const next = g.param("seq", g.natural);

/**
 * Whether clearing the item's approval changes nothing, by the caller's patch of the metadata it
 * read at `read`.
 */
const settled = g.param("settled", g.bool);

/**
 * The live QUESTION feedback of a question (`questionId`) other than one feedback row
 * (`identifier`, `ordinal`).
 */
const otherLive = g.query(Timeback).rule((r) => {
  const {
    identifier,
    ordinal: other,
    questionId: question,
  } = g.v(LiveQuestionFeedback, "otherLive");

  return r
    .match(LiveQuestionFeedback, { identifier, ordinal: other, questionId: question })
    .where(
      g.Logic.eq(question, g.param("questionId", FeedbackRef)),
      g.Logic.or([
        g.Logic.ne(identifier, g.param("identifier", FeedbackRef)),
        g.Logic.ne(other, g.param("ordinal", FeedbackOrdinal)),
      ]),
    )
    .find({ identifier });
});

/**
 * {@link otherLive} at the call's feedback row and question.
 *
 * @returns The bound query.
 */
const otherLiveHere = () => otherLive.bind({ identifier: feedbackId, ordinal, questionId });

/**
 * The ordinal a create takes, over the freeze's greatest loaded feedback id ("Created after the
 * load"), and the floor it took it over.
 *
 * @returns The bound query.
 */
const createdHere = () => createdOrdinalOf("feedbackOrdinal").bind({ now: g.param("now", g.int8) });

/**
 * A create: the feedback's text (`FeedbackText`, its UTF-8 bytes, a row of its own, stored once by
 * its digest), and a feedback row of the identifier the service minted, the caller's ids, type and
 * text's digest, and whether it names a question, its ordinal the database's clock over the
 * freeze's greatest loaded feedback id, its times the clock and its `__v` 0; and its question
 * exactly where it names one (`questions`: none, or the one), at the row's ordinal, of its type,
 * held to the feedback's both ways by "Feedback of a question". A live row of the identifier
 * already stored refuses it ("Feedback live once"); before the freeze no floor stands, so it
 * inserts no feedback row. Reads back the ordinal, times and `__v` it stored.
 */
export const feedbackCreate = g.ChangeSet.empty(Timeback)
  .insert(FeedbackText, [])
  .insert(
    Feedback,
    g.query(Timeback).rule((r) => {
      const created = createdHere();
      const { ordinal: row, ordinalFloor } = g.v(created, "createdFeedback");

      return r.match(created, { ordinal: row, ordinalFloor }).find({
        createdAt: now,
        hasQuestion: g.param("hasQuestion", g.bool),
        identifier: feedbackId,
        lessonId: g.param("lessonId", FeedbackRef),
        ordinal: row,
        ordinalFloor,
        textDigest: g.param("textDigest", g.sha256),
        type: g.param("type", g.closedId(FeedbackType)),
        updatedAt: now,
        userId: g.param("userId", FeedbackRef),
        version: g.Type.literal(g.natural, 0n),
      });
    }),
  )
  .insert(
    FeedbackQuestion,
    g.query(Timeback).rule((r) => {
      const created = createdHere();
      const { ordinal: row } = g.v(created, "createdQuestion");
      const questions = r.relation("questions", { questionId: FeedbackRef });
      const { questionId: question } = g.v(questions, "named");

      return r
        .match(created, { ordinal: row })
        .match(questions, { questionId: question })
        .find({
          identifier: feedbackId,
          ordinal: row,
          questionId: question,
          type: g.param("type", g.closedId(FeedbackType)),
        });
    }),
  )
  .read("created", (delta) =>
    g.query(Timeback).rule((r) => {
      const { createdAt, ordinal: row, updatedAt, version } = g.v(delta.added(Feedback), "created");

      return r
        .match(delta.added(Feedback), { createdAt, ordinal: row, updatedAt, version })
        .find({ createdAt, ordinal: row, updatedAt, version });
    }),
  );

/**
 * A withdrawal of a live feedback row that names no question, at the database's clock. One that
 * names a question is refused ("Feedback withdrawn": its question's record is missing); one
 * withdrawn already is no live row, and inserts nothing.
 */
export const feedbackWithdraw = g.ChangeSet.empty(Timeback).insert(
  FeedbackWithdrawn,
  g
    .query(Timeback)
    .rule((r) =>
      r
        .match(LiveFeedback, { identifier: feedbackId, ordinal })
        .find({ at: now, identifier: feedbackId, ordinal }),
    ),
);

/**
 * The feedback row a question withdrawal withdraws where the item's approval needs no clearing: the
 * row names the question, is not withdrawn, and another live QUESTION feedback names the question
 * too (A); or no item is keyed by it (B); or the item's latest change is withdrawn (C); or the
 * caller read the item live at `read`, still its latest change, and found that clearing its
 * approval changes nothing (`settled`, D). A, B and C are read under the borrows of the question's
 * and the item's units; D rests on the caller's patch of the value it read at `read`, as
 * `itemsMetadataWrite`'s value does.
 */
const keptWithdrawal = g
  .query(Timeback)
  .rule((r) => {
    const others = otherLiveHere();
    const { identifier } = g.v(others, "remaining");

    return r
      .match(FeedbackQuestion, { identifier: feedbackId, ordinal, questionId })
      .match(others, { identifier })
      .where(r.not(FeedbackQuestionWithdrawn, { identifier: feedbackId, ordinal, questionId }))
      .find({ identifier: feedbackId, ordinal, questionId });
  })
  .rule((r) =>
    r
      .match(FeedbackQuestion, { identifier: feedbackId, ordinal, questionId })
      .where(
        r.not(DocumentKey, { identifier: questionId, kind: "item" }),
        r.not(FeedbackQuestionWithdrawn, { identifier: feedbackId, ordinal, questionId }),
      )
      .find({ identifier: feedbackId, ordinal, questionId }),
  )
  .rule((r) =>
    r
      .match(FeedbackQuestion, { identifier: feedbackId, ordinal, questionId })
      .match(CurrentChange, { identifier: questionId, kind: "item", standing: "withdrawn" })
      .where(r.not(FeedbackQuestionWithdrawn, { identifier: feedbackId, ordinal, questionId }))
      .find({ identifier: feedbackId, ordinal, questionId }),
  )
  .rule((r) =>
    r
      .match(FeedbackQuestion, { identifier: feedbackId, ordinal, questionId })
      .match(CurrentChange, { identifier: questionId, kind: "item", seq: read, standing: "live" })
      .where(
        settled,
        r.not(FeedbackQuestionWithdrawn, { identifier: feedbackId, ordinal, questionId }),
      )
      .find({ identifier: feedbackId, ordinal, questionId }),
  );

/**
 * The feedback row a clearing withdrawal withdraws, read after the item's change is inserted: the
 * row names the question and is not withdrawn, and the item's change at `seq` stands, which the
 * call's own first stratum inserted exactly where its guard held (another call's change there meets
 * the call's at its key and refuses it whole).
 */
const clearingWithdrawal = g.query(Timeback).rule((r) =>
  r
    .match(FeedbackQuestion, { identifier: feedbackId, ordinal, questionId })
    .match(DocumentChange, { identifier: questionId, kind: "item", seq: next, standing: "live" })
    .where(r.not(FeedbackQuestionWithdrawn, { identifier: feedbackId, ordinal, questionId }))
    .find({ identifier: feedbackId, ordinal, questionId }),
);

/**
 * The live QUESTION feedback that still names the question after a withdrawal: how many.
 */
const liveCount = g.query(Timeback).rule((r) => {
  const { identifier, ordinal: still } = g.v(LiveQuestionFeedback, "stillLive");

  return r
    .match(LiveQuestionFeedback, { identifier, ordinal: still, questionId })
    .find({ live: r.count() });
});

/**
 * A withdrawal of a feedback row that names a question, leaving the item's approval as it is
 * ({@link keptWithdrawal}'s conditions): the row's withdrawal and its question's record. Inserts
 * nothing where none holds, which answers `unchanged`. Reads back how many live QUESTION feedback
 * still name the question.
 */
export const feedbackWithdrawQuestion = g.ChangeSet.empty(Timeback)
  .insert(
    FeedbackWithdrawn,
    g.query(Timeback).rule((r) => {
      const held = keptWithdrawal.bind({
        identifier: feedbackId,
        ordinal,
        questionId,
        read,
        settled,
      });
      const { identifier, ordinal: row, questionId: question } = g.v(held, "kept");

      return r
        .match(held, { identifier, ordinal: row, questionId: question })
        .find({ at: now, identifier, ordinal: row });
    }),
  )
  .insert(
    FeedbackQuestionWithdrawn,
    g.query(Timeback).rule((r) => {
      const held = keptWithdrawal.bind({
        identifier: feedbackId,
        ordinal,
        questionId,
        read,
        settled,
      });
      const { identifier, ordinal: row, questionId: question } = g.v(held, "keptUnder");

      return r
        .match(held, { identifier, ordinal: row, questionId: question })
        .find({ identifier, ordinal: row, questionId: question });
    }),
  )
  .read("live", () => liveCount);

/**
 * A withdrawal of a feedback row that names a question, where no other live QUESTION feedback
 * names it, and the clearing of the item's approval, in one transaction. First the item's change
 * at `seq`, the one after the live change the caller read (`read`), which sets the metadata the
 * caller patched (`humanApproved: false`) and keeps every other fact of the change it follows, its
 * `version` among them, its `updatedAt` the database's clock never below it and its revision one
 * past the greater of it and the floor (a `ChangeRevision` row), as `itemsMetadataWrite`'s change
 * does; the patched value
 * and its strings are facts the call states at `seq`. Then the row's withdrawal and its question's
 * record, only where that change stands. Where another live QUESTION feedback names the question,
 * the row is withdrawn, or the item's latest change is not the live one at `read`, no change is
 * inserted, so neither is the withdrawal, and the facts name no change: "Fact of a change" refuses
 * the call whole, and the caller reads again.
 */
export const feedbackWithdrawClearing = g.ChangeSet.sequence(
  g.ChangeSet.empty(Timeback)
    .insert(
      DocumentChange,
      g.query(Timeback).rule((r) => {
        const before = g.v(DocumentChange, "cleared");
        const { floor } = g.v(RevisionFloor, "clearFloor");

        return r
          .match(FeedbackQuestion, { identifier: feedbackId, ordinal, questionId })
          .match(DocumentChange, {
            createdAt: before.createdAt,
            hasOwner: before.hasOwner,
            hasTools: before.hasTools,
            identifier: before.identifier,
            kind: "item",
            ownerSeq: before.ownerSeq,
            seq: read,
            standing: "live",
            toolsSeq: before.toolsSeq,
            updatedAt: before.updatedAt,
            version: before.version,
          })
          .match(CurrentChange, {
            identifier: before.identifier,
            kind: "item",
            seq: read,
            standing: "live",
          })
          .match(RevisionFloor, { floor, source: "store" })
          .where(
            g.Logic.eq(before.identifier, questionId),
            r.not(otherLiveHere(), {}),
            r.not(FeedbackQuestionWithdrawn, { identifier: feedbackId, ordinal, questionId }),
            g.Logic.eq(g.Num.sub(g.Type.base(next), 1n), g.Type.base(read)),
          )
          .find({
            createdAt: before.createdAt,
            floor,
            hasMetadata: g.Type.literal(g.bool, true),
            hasOwner: before.hasOwner,
            hasTools: before.hasTools,
            identifier: before.identifier,
            kind: DocumentRoot.handle("item"),
            metadataSeq: next,
            ownerSeq: before.ownerSeq,
            seq: next,
            source: ChangeSource.handle("store"),
            standing: Standing.handle("live"),
            toolsSeq: before.toolsSeq,
            updatedAt: g.Logic.greatest(now, before.updatedAt, before.createdAt),
            version: before.version,
          });
      }),
    )
    .insertAll({ DocumentMetadata: [], MetadataString: [] }),
  g.ChangeSet.empty(Timeback)
    .insert(
      ChangeRevision,
      g.query(Timeback).rule((r) => {
        const { floor } = g.v(RevisionFloor, "clearRevisionFloor");
        const { revision: prior } = g.v(ChangeRevision, "clearedRevision");

        return r
          .match(FeedbackQuestion, { identifier: feedbackId, ordinal, questionId })
          .match(DocumentChange, {
            identifier: questionId,
            kind: "item",
            seq: next,
            standing: "live",
          })
          .match(ChangeRevision, {
            identifier: questionId,
            kind: "item",
            revision: prior,
            seq: read,
          })
          .match(RevisionFloor, { floor, source: "store" })
          .where(
            r.not(FeedbackQuestionWithdrawn, { identifier: feedbackId, ordinal, questionId }),
            g.Logic.eq(g.Num.sub(g.Type.base(next), 1n), g.Type.base(read)),
          )
          .find({
            floor,
            identifier: questionId,
            kind: DocumentRoot.handle("item"),
            revision: g.Logic.when(
              g.Num.within(
                g.Num.add(g.Logic.greatest(g.Type.base(prior), g.Type.base(floor)), 1n),
                0n,
                naturalTop,
              ),
              (y) => g.Type.cast(y, g.natural),
              prior,
            ),
            seq: next,
            source: ChangeSource.handle("store"),
          });
      }),
    )
    .insert(
      FeedbackWithdrawn,
      g.query(Timeback).rule((r) => {
        const held = clearingWithdrawal.bind({
          identifier: feedbackId,
          ordinal,
          questionId,
          seq: next,
        });
        const { identifier, ordinal: row, questionId: question } = g.v(held, "cleared");

        return r
          .match(held, { identifier, ordinal: row, questionId: question })
          .find({ at: now, identifier, ordinal: row });
      }),
    )
    .insert(
      FeedbackQuestionWithdrawn,
      g.query(Timeback).rule((r) => {
        const held = clearingWithdrawal.bind({
          identifier: feedbackId,
          ordinal,
          questionId,
          seq: next,
        });
        const { identifier, ordinal: row, questionId: question } = g.v(held, "clearedUnder");

        return r
          .match(held, { identifier, ordinal: row, questionId: question })
          .find({ identifier, ordinal: row, questionId: question });
      }),
    ),
).read("live", () => liveCount);

/**
 * The bulk load of TimeBack's feedback as it is: each feedback row, its question, its withdrawal
 * and its question's record of it, every field stated (TimeBack's row ids, times, `__v` and soft
 * deletes), the rows {@link feedbackFactsOf} makes.
 */
export const feedbackLoad = g.ChangeSet.empty(Timeback).insertAll({
  Feedback: [],
  FeedbackQuestion: [],
  FeedbackQuestionWithdrawn: [],
  FeedbackText: [],
  FeedbackWithdrawn: [],
});

/**
 * The named identifiers' feedback rows as stored, every field of them, their text's bytes whole:
 * what a load wrote, read back by the loader.
 */
export const feedbackRowsOf = g.answered(
  g.query(Timeback).rule((r) => {
    const keys = r.relation("keys", { identifier: FeedbackRef });
    const stored = g.v(Feedback, "stored");
    const { text } = g.v(FeedbackText, "storedText");

    return r
      .match(keys, { identifier: stored.identifier })
      .match(Feedback, {
        createdAt: stored.createdAt,
        hasQuestion: stored.hasQuestion,
        identifier: stored.identifier,
        lessonId: stored.lessonId,
        ordinal: stored.ordinal,
        ordinalFloor: stored.ordinalFloor,
        textDigest: stored.textDigest,
        type: stored.type,
        updatedAt: stored.updatedAt,
        userId: stored.userId,
        version: stored.version,
      })
      .match(FeedbackText, { digest: stored.textDigest, text })
      .find({
        createdAt: stored.createdAt,
        feedback: text,
        hasQuestion: stored.hasQuestion,
        identifier: stored.identifier,
        lessonId: stored.lessonId,
        ordinal: stored.ordinal,
        ordinalFloor: stored.ordinalFloor,
        type: stored.type,
        updatedAt: stored.updatedAt,
        userId: stored.userId,
        version: stored.version,
      });
  }),
);

/**
 * An identifier's live feedback row, its ordinal and type: no row where none is live (DELETE's
 * 404).
 */
export const liveFeedbackOf = g.answered(
  g.query(Timeback).rule((r) => {
    const { ordinal: live, type } = g.v(LiveFeedback, "asked");

    return r
      .match(LiveFeedback, { identifier: feedbackId, ordinal: live, type })
      .find({ ordinal: live, type });
  }),
);

/**
 * An identifier's live feedback row by its natural key, every stored field (its ordinal, writer,
 * text's digest and bytes, type, lesson, times, `__v`, the floor it was created over, whether it
 * names a question) and its question where it names one: what a create stored, read back on the
 * reader. A create whose call ended `commitUnknown` is settled by it: the service mints the
 * identifier before the store call (QTI-service's `feedback.ts`, `uuidV4`), and a retry that reuses
 * it is either the only write of that identifier, the first having stored nothing, or refused by
 * "Feedback live once", which holds one live row an identifier under the identifier's unit, the
 * first having stored the live row this read answers; so no retry stores a second feedback. A
 * retry that mints a new identifier is a new feedback, which the store cannot tell from one. No
 * row: no live row of the identifier. One probe of `LiveFeedback`'s key, one of `Feedback`'s, one
 * of `FeedbackText`'s, and one of `FeedbackQuestion`'s `(identifier, ordinal)` where it names a
 * question (QTI-service's GRADE, 2026-12-12).
 */
export const feedbackOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const { ordinal: live } = g.v(LiveFeedback, "liveOf");
      const stored = g.v(Feedback, "liveStored");
      const { text } = g.v(FeedbackText, "liveText");

      return r
        .match(LiveFeedback, { identifier: feedbackId, ordinal: live })
        .match(Feedback, {
          createdAt: stored.createdAt,
          hasQuestion: stored.hasQuestion,
          identifier: feedbackId,
          lessonId: stored.lessonId,
          ordinal: live,
          ordinalFloor: stored.ordinalFloor,
          textDigest: stored.textDigest,
          type: stored.type,
          updatedAt: stored.updatedAt,
          userId: stored.userId,
          version: stored.version,
        })
        .match(FeedbackText, { digest: stored.textDigest, text })
        .find({
          createdAt: stored.createdAt,
          feedback: text,
          hasQuestion: stored.hasQuestion,
          identifier: feedbackId,
          lessonId: stored.lessonId,
          ordinal: live,
          ordinalFloor: stored.ordinalFloor,
          textDigest: stored.textDigest,
          type: stored.type,
          updatedAt: stored.updatedAt,
          userId: stored.userId,
          version: stored.version,
        });
    })
    .attach(
      "question",
      (row) =>
        g.query(Timeback).rule((r) => {
          const { questionId: named } = g.v(FeedbackQuestion, "liveOfQuestion");

          return r
            .match(FeedbackQuestion, {
              identifier: row.identifier,
              ordinal: row.ordinal,
              questionId: named,
            })
            .where(row.hasQuestion)
            .find({ questionId: named });
        }),
      "array",
    ),
);

/**
 * The question a feedback row names, and how many live QUESTION feedback name it, that row among
 * them where it is one: no row where it names none.
 */
export const feedbackQuestionOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const { questionId: question } = g.v(FeedbackQuestion, "itsQuestion");
      const { identifier, ordinal: other } = g.v(LiveQuestionFeedback, "itsLive");

      return r
        .match(FeedbackQuestion, { identifier: feedbackId, ordinal, questionId: question })
        .match(LiveQuestionFeedback, { identifier, ordinal: other, questionId: question })
        .find({ live: r.count(), questionId: question });
    })
    .rule((r) => {
      const { questionId: question } = g.v(FeedbackQuestion, "itsQuestionNoneLive");

      return r
        .match(FeedbackQuestion, { identifier: feedbackId, ordinal, questionId: question })
        .where(r.not(LiveQuestionFeedback, { questionId: question }))
        .find({ live: 0n, questionId: question });
    }),
);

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
 * The facts of TimeBack's feedback rows, for {@link feedbackLoad}, each row one feedback row of its
 * identifier, its ordinal TimeBack's row id and its floor 0 (loaded): its text as UTF-8, by digest;
 * its question where it names one; its withdrawal at its `deleted_at` where it has one; and its
 * question's record of that withdrawal where it names a question. Rows that share an identifier
 * load as its rows, at most one of them live ("Feedback live once" refuses more).
 *
 * @param rows - The rows.
 * @returns The facts.
 */
export const feedbackFactsOf = (rows: ReadonlyArray<TimebackFeedbackRow>) => {
  const encoder = new TextEncoder();
  const time = g.mintOf(documentTimeKey);

  return {
    Feedback: rows.map((row) => ({
      createdAt: time(row.createdAt),
      hasQuestion: row.questionId !== null,
      identifier: row.identifier,
      lessonId: row.lessonId,
      ordinal: row.id,
      ordinalFloor: 0n,
      textDigest: g.Sha256.ofBytes(encoder.encode(row.feedback)),
      type: row.type,
      updatedAt: time(row.updatedAt),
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
        : [{ at: time(row.deletedAt), identifier: row.identifier, ordinal: row.id }],
    ),
  };
};
