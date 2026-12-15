/**
 * TimeBack's feedback (the host side is `#qti-history/feedback.ts`): a create, the withdrawals of a
 * row that names no question, of one that names a question and leaves the item's approval as it is,
 * and of one that clears it in the same call, the bulk load, and the reads only the writer and the
 * loader hold.
 *
 * @module
 */

import * as gSchema from "@bjornpagen/grizzle/schema";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.schema.ts";
import {
  ChangeRevision,
  ChangeSource,
  DocumentChange,
  DocumentKey,
  Feedback,
  FeedbackQuestion,
  FeedbackQuestionWithdrawn,
  FeedbackText,
  FeedbackType,
  FeedbackWithdrawn,
  RevisionFloor,
  Standing,
} from "#qti-history/relations.schema.ts";
import {
  CurrentChange,
  LiveFeedback,
  LiveQuestionFeedback,
  TimebackLists,
} from "#qti-history/schema.schema.ts";
import {
  feedbackFacts,
  metadataFacts,
  naturalTop,
  revisionAfter,
  stampedAfter,
  stampedNow,
} from "#qti-history/writes-facts.schema.ts";

/**
 * The installation's top level, every program's layer.
 */
const qti = TimebackLists.layer;

/**
 * The feedback a call names: its identifier.
 */
const FeedbackRef = Feedback.heading.identifier;

/**
 * The feedback row a call names: its ordinal, the live row's.
 */
const FeedbackOrdinal = Feedback.heading.ordinal;

/**
 * A created feedback row's ordinal, its place in TimeBack's insert order, with the floor it was
 * created over: one past the freeze's greatest loaded feedback id (`feedbackOrdinal`), plus the
 * database's clock in microseconds, so it sorts after every loaded row ("Created after the load")
 * and after every row created before it. Where the sum passes the greatest bigint it is the floor
 * itself, which the law refuses (v1 ordinal.ts createdOrdinalOf("feedbackOrdinal")).
 */
export const createdFeedbackOrdinal = gSchema.query("createdFeedbackOrdinal", qti).rule((r) => {
  const { f } = r.vars({ f: RevisionFloor });
  const past = gSchema.add(
    gSchema.cast(gSchema.int8, gSchema.add(f.feedbackOrdinal, 1n)),
    gSchema.epochMicros(gSchema.transactionTimestamp),
  );
  return r
    .atom(RevisionFloor, { feedbackOrdinal: f.feedbackOrdinal, source: ChangeSource.value.store })
    .project({
      ordinal: gSchema.cond(gSchema.between(past, 0n, naturalTop), gSchema.cast(gSchema.natural, past), f.feedbackOrdinal),
      ordinalFloor: f.feedbackOrdinal,
    });
});

/**
 * The live QUESTION feedback of a question (`questionId`) other than one feedback row
 * (`identifier`, `ordinal`).
 */
export const otherLive = gSchema
  .query("otherLive", qti)
  .params({ identifier: FeedbackRef, ordinal: FeedbackOrdinal, questionId: FeedbackRef })
  .rule((r, p) => {
    const { l } = r.vars({ l: LiveQuestionFeedback });
    return r
      .atom(LiveQuestionFeedback, {
        identifier: l.identifier,
        ordinal: l.ordinal,
        questionId: l.questionId,
      })
      .select(gSchema.eq(l.questionId, p.questionId))
      .select(gSchema.or(gSchema.ne(l.identifier, p.identifier), gSchema.ne(l.ordinal, p.ordinal)))
      .project({ identifier: l.identifier });
  });

/**
 * The feedback row, ordinal and question a withdrawal names.
 */
const rowParams = {
  identifier: FeedbackRef,
  ordinal: FeedbackOrdinal,
  questionId: FeedbackRef,
} as const;

/**
 * A create: the feedback's text (`FeedbackText`, its UTF-8 bytes, a row of its own, stored once by
 * its digest), and a feedback row of the identifier the service minted, the caller's ids, type and
 * text's digest, and whether it names a question, its ordinal the database's clock over the
 * freeze's greatest loaded feedback id ({@link createdFeedbackOrdinal}), its times the clock and
 * its `__v` 0; and its question exactly where it names one (`questions`: none, or the one), at the
 * row's ordinal, of its type, held to the feedback's both ways by "Feedback of a question". A live
 * row of the identifier already stored refuses it ("Feedback live once"); before the freeze no
 * floor stands, so it inserts no feedback row. Reads back the ordinal, times and `__v` it stored.
 */
export const feedbackCreate = gSchema.updateProgram(
  "feedbackCreate",
  qti,
  gSchema.call,
  gSchema
    .transition(qti)
    .params({
      FeedbackText: gSchema.tuplesOf(FeedbackText),
      hasQuestion: gSchema.bool,
      identifier: FeedbackRef,
      lessonId: Feedback.heading.lessonId,
      questions: gSchema.relationParam({ questionId: FeedbackRef }),
      textDigest: gSchema.sha256,
      type: FeedbackType.one,
      userId: Feedback.heading.userId,
    })
    .changes((u, p) => [
      u.insert(FeedbackText, p.FeedbackText),
      u.insert(Feedback, (r) => {
        const created = createdFeedbackOrdinal.bind({});
        const { c } = r.vars({ c: created });
        return r.atom(created, { ordinal: c.ordinal, ordinalFloor: c.ordinalFloor }).project({
          createdAt: stampedNow,
          hasQuestion: p.hasQuestion,
          identifier: p.identifier,
          lessonId: p.lessonId,
          ordinal: c.ordinal,
          ordinalFloor: c.ordinalFloor,
          textDigest: p.textDigest,
          type: p.type,
          updatedAt: stampedNow,
          userId: p.userId,
          version: gSchema.natural.of(0n),
        });
      }),
      u.insert(FeedbackQuestion, (r) => {
        const created = createdFeedbackOrdinal.bind({});
        const { c, q } = r.vars({ c: created, q: p.questions });
        return r
          .atom(created, { ordinal: c.ordinal })
          .atom(p.questions, { questionId: q.questionId })
          .project({
            identifier: p.identifier,
            ordinal: c.ordinal,
            questionId: q.questionId,
            type: p.type,
          });
      }),
      u.readBack("created", (q) =>
        q.rule((r) => {
          const added = gSchema.added(Feedback);
          const { f } = r.vars({ f: added });
          return r
            .atom(added, {
              createdAt: f.createdAt,
              ordinal: f.ordinal,
              updatedAt: f.updatedAt,
              version: f.version,
            })
            .project({
              createdAt: f.createdAt,
              ordinal: f.ordinal,
              updatedAt: f.updatedAt,
              version: f.version,
            });
        }),
      ),
    ]),
  [],
  [],
  () => [],
);

/**
 * A withdrawal of a live feedback row that names no question, at the database's clock. One that
 * names a question is refused ("Feedback withdrawn": its question's record is missing); one
 * withdrawn already is no live row, and inserts nothing.
 */
export const feedbackWithdraw = gSchema.updateProgram(
  "feedbackWithdraw",
  qti,
  gSchema.call,
  gSchema
    .transition(qti)
    .params({ identifier: FeedbackRef, ordinal: FeedbackOrdinal })
    .changes((u, p) => [
      u.insert(FeedbackWithdrawn, (r) =>
        r
          .atom(LiveFeedback, { identifier: p.identifier, ordinal: p.ordinal })
          .project({ at: stampedNow, identifier: p.identifier, ordinal: p.ordinal }),
      ),
    ]),
  [],
  [],
  () => [],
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
export const keptWithdrawal = gSchema
  .query("keptWithdrawal", qti)
  .params({ ...rowParams, read: gSchema.natural, settled: gSchema.bool })
  .rule((r, p) => {
    const others = otherLive.bind({
      identifier: p.identifier,
      ordinal: p.ordinal,
      questionId: p.questionId,
    });
    const { o, q } = r.vars({ o: others, q: FeedbackQuestion });
    return r
      .atom(FeedbackQuestion, {
        identifier: q.identifier,
        ordinal: p.ordinal,
        questionId: q.questionId,
      })
      .select(gSchema.and(gSchema.eq(q.identifier, p.identifier), gSchema.eq(q.questionId, p.questionId)))
      .atom(others, { identifier: o.identifier })
      .select(
        r.antijoin(FeedbackQuestionWithdrawn, {
          identifier: p.identifier,
          ordinal: p.ordinal,
          questionId: p.questionId,
        }),
      )
      .project({ identifier: q.identifier, ordinal: p.ordinal, questionId: q.questionId });
  })
  .rule((r, p) => {
    const { q } = r.vars({ q: FeedbackQuestion });
    return r
      .atom(FeedbackQuestion, {
        identifier: q.identifier,
        ordinal: p.ordinal,
        questionId: q.questionId,
      })
      .select(gSchema.and(gSchema.eq(q.identifier, p.identifier), gSchema.eq(q.questionId, p.questionId)))
      .select(r.antijoin(DocumentKey, { identifier: p.questionId, kind: DocumentRoot.value.item }))
      .select(
        r.antijoin(FeedbackQuestionWithdrawn, {
          identifier: p.identifier,
          ordinal: p.ordinal,
          questionId: p.questionId,
        }),
      )
      .project({ identifier: q.identifier, ordinal: p.ordinal, questionId: q.questionId });
  })
  .rule((r, p) => {
    const { q } = r.vars({ q: FeedbackQuestion });
    return r
      .atom(FeedbackQuestion, {
        identifier: q.identifier,
        ordinal: p.ordinal,
        questionId: q.questionId,
      })
      .select(gSchema.and(gSchema.eq(q.identifier, p.identifier), gSchema.eq(q.questionId, p.questionId)))
      .atom(CurrentChange, {
        identifier: p.questionId,
        kind: DocumentRoot.value.item,
        standing: Standing.value.withdrawn,
      })
      .select(
        r.antijoin(FeedbackQuestionWithdrawn, {
          identifier: p.identifier,
          ordinal: p.ordinal,
          questionId: p.questionId,
        }),
      )
      .project({ identifier: q.identifier, ordinal: p.ordinal, questionId: q.questionId });
  })
  .rule((r, p) => {
    const { q } = r.vars({ q: FeedbackQuestion });
    return r
      .atom(FeedbackQuestion, {
        identifier: q.identifier,
        ordinal: p.ordinal,
        questionId: q.questionId,
      })
      .select(gSchema.and(gSchema.eq(q.identifier, p.identifier), gSchema.eq(q.questionId, p.questionId)))
      .atom(CurrentChange, {
        identifier: p.questionId,
        kind: DocumentRoot.value.item,
        seq: p.read,
        standing: Standing.value.live,
      })
      .select(p.settled)
      .select(
        r.antijoin(FeedbackQuestionWithdrawn, {
          identifier: p.identifier,
          ordinal: p.ordinal,
          questionId: p.questionId,
        }),
      )
      .project({ identifier: q.identifier, ordinal: p.ordinal, questionId: q.questionId });
  });

/**
 * The feedback row a clearing withdrawal withdraws, read after the item's change is inserted: the
 * row names the question and is not withdrawn, and the item's change at `seq` stands, which the
 * call's own first stratum inserted exactly where its guard held (another call's change there meets
 * the call's at its key and refuses it whole).
 */
export const clearingWithdrawal = gSchema
  .query("clearingWithdrawal", qti)
  .params({ ...rowParams, seq: gSchema.natural })
  .rule((r, p) => {
    const { q } = r.vars({ q: FeedbackQuestion });
    return r
      .atom(FeedbackQuestion, {
        identifier: q.identifier,
        ordinal: p.ordinal,
        questionId: q.questionId,
      })
      .select(gSchema.and(gSchema.eq(q.identifier, p.identifier), gSchema.eq(q.questionId, p.questionId)))
      .atom(DocumentChange, {
        identifier: p.questionId,
        kind: DocumentRoot.value.item,
        seq: p.seq,
        standing: Standing.value.live,
      })
      .select(
        r.antijoin(FeedbackQuestionWithdrawn, {
          identifier: p.identifier,
          ordinal: p.ordinal,
          questionId: p.questionId,
        }),
      )
      .project({ identifier: q.identifier, ordinal: p.ordinal, questionId: q.questionId });
  });

/**
 * A withdrawn row as {@link keptWithdrawal} and {@link clearingWithdrawal} name it.
 */
const withdrawnRow = {
  identifier: FeedbackRef,
  ordinal: FeedbackOrdinal,
  questionId: FeedbackRef,
} as const;

/**
 * The withdrawal of each row `held` names and its question's record, at the database's clock,
 * reading back how many live QUESTION feedback still name the question.
 */
const withdrawalOf = gSchema
  .transition(qti)
  .params({ held: gSchema.relationParam(withdrawnRow), questionId: FeedbackRef })
  .changes((u, p) => [
    u.insert(FeedbackWithdrawn, (r) => {
      const { h } = r.vars({ h: p.held });
      return r
        .atom(p.held, { identifier: h.identifier, ordinal: h.ordinal, questionId: h.questionId })
        .project({ at: stampedNow, identifier: h.identifier, ordinal: h.ordinal });
    }),
    u.insert(FeedbackQuestionWithdrawn, (r) => {
      const { h } = r.vars({ h: p.held });
      return r
        .atom(p.held, { identifier: h.identifier, ordinal: h.ordinal, questionId: h.questionId })
        .project({ identifier: h.identifier, ordinal: h.ordinal, questionId: h.questionId });
    }),
    u.readBack("live", (q) =>
      q.rule((r) => {
        const { l } = r.vars({ l: LiveQuestionFeedback });
        return r
          .atom(LiveQuestionFeedback, {
            identifier: l.identifier,
            ordinal: l.ordinal,
            questionId: p.questionId,
          })
          .project({ live: r.count() });
      }),
    ),
  ]);

/**
 * A withdrawal of a feedback row that names a question, leaving the item's approval as it is
 * ({@link keptWithdrawal}'s conditions): the row's withdrawal and its question's record. Inserts
 * nothing where none holds, which answers `unchanged`. Reads back how many live QUESTION feedback
 * still name the question.
 */
export const feedbackWithdrawQuestion = gSchema.updateProgram(
  "feedbackWithdrawQuestion",
  qti,
  gSchema.call,
  withdrawalOf.bind({ held: keptWithdrawal }),
  [],
  [],
  () => [],
);

/**
 * A withdrawal of a feedback row that names a question, where no other live QUESTION feedback names
 * it, and the clearing of the item's approval, in one transaction. First the item's change at
 * `seq`, the one after the live change the caller read (`read`), which sets the metadata the caller
 * patched (`humanApproved: false`) and keeps every other fact of the change it follows, its
 * `version` and owner pointer among them, its `updatedAt` the database's clock never below it, as
 * `itemsMetadataWrite`'s change does; the patched value and its strings are facts the call states
 * at `seq`. Then its revision one past the greater of the change's and the floor, and the row's
 * withdrawal and its question's record, only where that change stands. Where another live QUESTION
 * feedback names the question, the row is withdrawn, or the item's latest change is not the live
 * one at `read`, no change is inserted, so neither is the withdrawal, and the facts name no change:
 * "Fact of a change" refuses the call whole, and the caller reads again.
 */
export const feedbackWithdrawClearing = gSchema.updateProgram(
  "feedbackWithdrawClearing",
  qti,
  gSchema.call,
  gSchema.sequential(
    gSchema.parallel(
      gSchema
        .transition(qti)
        .params({ ...rowParams, read: gSchema.natural, seq: gSchema.natural })
        .changes((u, p) => [
          u.insert(DocumentChange, (r) => {
            const { b, f } = r.vars({ b: DocumentChange, f: RevisionFloor });
            return r
              .atom(FeedbackQuestion, {
                identifier: p.identifier,
                ordinal: p.ordinal,
                questionId: p.questionId,
              })
              .atom(DocumentChange, {
                createdAt: b.createdAt,
                hasOwner: b.hasOwner,
                hasTools: b.hasTools,
                identifier: b.identifier,
                kind: DocumentRoot.value.item,
                ownerSeq: b.ownerSeq,
                seq: p.read,
                standing: Standing.value.live,
                toolsSeq: b.toolsSeq,
                updatedAt: b.updatedAt,
                version: b.version,
              })
              .atom(CurrentChange, {
                identifier: b.identifier,
                kind: DocumentRoot.value.item,
                seq: p.read,
                standing: Standing.value.live,
              })
              .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
              .select(gSchema.eq(b.identifier, p.questionId))
              .select(
                r.antijoin(
                  otherLive.bind({
                    identifier: p.identifier,
                    ordinal: p.ordinal,
                    questionId: p.questionId,
                  }),
                  {},
                ),
              )
              .select(
                r.antijoin(FeedbackQuestionWithdrawn, {
                  identifier: p.identifier,
                  ordinal: p.ordinal,
                  questionId: p.questionId,
                }),
              )
              .select(gSchema.eq(gSchema.sub(p.seq, 1n), gSchema.cast(gSchema.int8, p.read)))
              .project({
                createdAt: b.createdAt,
                floor: f.floor,
                hasMetadata: gSchema.bool.of(true),
                hasOwner: b.hasOwner,
                hasTools: b.hasTools,
                identifier: b.identifier,
                kind: DocumentRoot.value.item,
                metadataSeq: p.seq,
                ownerSeq: b.ownerSeq,
                seq: p.seq,
                source: ChangeSource.value.store,
                standing: Standing.value.live,
                toolsSeq: b.toolsSeq,
                updatedAt: stampedAfter(b.updatedAt, b.createdAt),
                version: b.version,
              });
          }),
        ]),
      metadataFacts,
    ),
    gSchema.parallel(
      gSchema
        .transition(qti)
        .params({ ...rowParams, read: gSchema.natural, seq: gSchema.natural })
        .changes((u, p) => [
          u.insert(ChangeRevision, (r) => {
            const { c, f } = r.vars({ c: ChangeRevision, f: RevisionFloor });
            return r
              .atom(FeedbackQuestion, {
                identifier: p.identifier,
                ordinal: p.ordinal,
                questionId: p.questionId,
              })
              .atom(DocumentChange, {
                identifier: p.questionId,
                kind: DocumentRoot.value.item,
                seq: p.seq,
                standing: Standing.value.live,
              })
              .atom(ChangeRevision, {
                identifier: p.questionId,
                kind: DocumentRoot.value.item,
                revision: c.revision,
                seq: p.read,
              })
              .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
              .select(
                r.antijoin(FeedbackQuestionWithdrawn, {
                  identifier: p.identifier,
                  ordinal: p.ordinal,
                  questionId: p.questionId,
                }),
              )
              .select(gSchema.eq(gSchema.sub(p.seq, 1n), gSchema.cast(gSchema.int8, p.read)))
              .project({
                floor: f.floor,
                identifier: p.questionId,
                kind: DocumentRoot.value.item,
                revision: revisionAfter(c.revision, f.floor),
                seq: p.seq,
                source: ChangeSource.value.store,
              });
          }),
        ]),
      withdrawalOf.bind({ held: clearingWithdrawal }),
    ),
  ),
  [],
  [],
  () => [],
);

/**
 * The bulk load of TimeBack's feedback as it is: each feedback row, its question, its withdrawal
 * and its question's record of it, every field stated (TimeBack's row ids, times, `__v` and soft
 * deletes).
 */
export const feedbackLoad = gSchema.updateProgram(
  "feedbackLoad",
  qti,
  gSchema.call,
  feedbackFacts,
  [],
  [],
  () => [],
);

/**
 * The named identifiers' feedback rows as stored, every field of them, their text's bytes whole:
 * what a load wrote, read back by the loader.
 */
export const feedbackRowsOf = gSchema
  .query("feedbackRowsOf", qti)
  .params({ keys: gSchema.relationParam({ identifier: FeedbackRef }) })
  .rule((r, p) => {
    const { s, t } = r.vars({ s: Feedback, t: FeedbackText });
    return r
      .atom(p.keys, { identifier: s.identifier })
      .atom(Feedback, {
        createdAt: s.createdAt,
        hasQuestion: s.hasQuestion,
        identifier: s.identifier,
        lessonId: s.lessonId,
        ordinal: s.ordinal,
        ordinalFloor: s.ordinalFloor,
        textDigest: s.textDigest,
        type: s.type,
        updatedAt: s.updatedAt,
        userId: s.userId,
        version: s.version,
      })
      .atom(FeedbackText, { digest: s.textDigest, text: t.text })
      .project({
        createdAt: s.createdAt,
        feedback: t.text,
        hasQuestion: s.hasQuestion,
        identifier: s.identifier,
        lessonId: s.lessonId,
        ordinal: s.ordinal,
        ordinalFloor: s.ordinalFloor,
        type: s.type,
        updatedAt: s.updatedAt,
        userId: s.userId,
        version: s.version,
      });
  });

/**
 * An identifier's live feedback row, its ordinal and type: no row where none is live (DELETE's
 * 404).
 */
export const liveFeedbackOf = gSchema
  .query("liveFeedbackOf", qti)
  .params({ identifier: FeedbackRef })
  .rule((r, p) => {
    const { l } = r.vars({ l: LiveFeedback });
    return r
      .atom(LiveFeedback, { identifier: p.identifier, ordinal: l.ordinal, type: l.type })
      .project({ ordinal: l.ordinal, type: l.type });
  });

/**
 * The question a feedback row names, and how many live QUESTION feedback name it, that row among
 * them where it is one: no row where it names none.
 */
export const feedbackQuestionOf = gSchema
  .query("feedbackQuestionOf", qti)
  .params({ identifier: FeedbackRef, ordinal: FeedbackOrdinal })
  .rule((r, p) => {
    const { q, l } = r.vars({ q: FeedbackQuestion, l: LiveQuestionFeedback });
    return r
      .atom(FeedbackQuestion, {
        identifier: p.identifier,
        ordinal: p.ordinal,
        questionId: q.questionId,
      })
      .atom(LiveQuestionFeedback, {
        identifier: l.identifier,
        ordinal: l.ordinal,
        questionId: q.questionId,
      })
      .project({ live: r.count(), questionId: q.questionId });
  })
  .rule((r, p) => {
    const { q } = r.vars({ q: FeedbackQuestion });
    return r
      .atom(FeedbackQuestion, {
        identifier: p.identifier,
        ordinal: p.ordinal,
        questionId: q.questionId,
      })
      .select(r.antijoin(LiveQuestionFeedback, { questionId: q.questionId }))
      .project({ live: gSchema.int8.of(0n), questionId: q.questionId });
  });
