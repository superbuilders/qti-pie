/**
 * A test's structure stored at load (`TestStructure` and its families of `#timeback/schema.ts`,
 * QTI-service's asks 3 and 5) against the old service's reads as the TESTS lane's field list states
 * them (beyond-qti-2 9d08345 `src/qti/assessment-test.ts` `testStructure`, `itemRefs`):
 * `/questions` walks every item ref in document order, keeps a repeated one (the same identifier
 * twice is two entries), and looks each up by its identifier attribute, never its href; and against
 * the laws that make a structure the source does not have unstorable.
 *
 * - A test's column title, not NFC and not its body's title, is served byte for byte (QTI-service's
 *   ask 4a), its body keeping its own.
 * - A test whose refs name A, B and A again (the canonical text's identifiers renamed `r0`, `r1`,
 *   `r2`, as pantry refuses a repeated one) answers `/questions` (`testItemsOf`) with A, B, A in
 *   document order, each its item's current reply, and its GET (`replyOf`) with its part, its
 *   section, its refs, its rule and its outcome declaration as the publish stated them.
 * - A ref in a section nested in another names the nested one as its innermost section and is no
 *   direct ref of the outer one, and `?version=N` serves the source root's title.
 * - Each of these is refused whole: a ref whose key differs from its `ReferenceTarget`'s, a ref left
 *   out, a part left out, a section placed under another part's position, a rule on an element that
 *   holds none (the root), a gap in the outcome declarations, a kept test version with no
 *   structure, a rule whose holder is not the kind it states, and a nested section stored as a
 *   direct one.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import type { Published } from "#timeback/sla/documents.ts";
import {
  createParamsOf,
  loadInputOf,
  publishedOf,
  structureFactsOf,
  testQtiOf,
  timebackFactsOf,
} from "#timeback/sla/documents.ts";

/**
 * Each item's shape: a small text of no media and no stimulus ref.
 */
const itemShape = { bytes: 1024, kind: "item", media: 0, stimulusRefs: 0 } as const;

/**
 * A text's UTF-8 bytes, as the structure stores its served texts.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const utf8 = (text: string) => new TextEncoder().encode(text);

/**
 * Bytes the structure stored, read as the UTF-8 text they are.
 *
 * @param bytes - The bytes.
 * @returns Their text.
 */
const textOf = (bytes: Uint8Array) => new TextDecoder("utf-8", { fatal: true }).decode(bytes);

/**
 * The test's column title: not NFC (`e` and a combining acute, as 236 of TimeBack's item titles are
 * not), and not its body's title, as the old service kept a column title beside a body's own.
 */
const columnTitle = new TextEncoder().encode("Quiz cafe\u0301");

/**
 * A test's publish, its structure's facts changed as `alter` says.
 *
 * @param test - The test.
 * @param alter - A change of its structure's facts.
 * @returns The writer's input.
 */
const publishOf = (
  test: Published,
  alter: (facts: ReturnType<typeof structureFactsOf>) => ReturnType<typeof structureFactsOf>,
) => ({
  facts: {
    insert: { ...testQtiOf(test), ...timebackFactsOf([test]), ...alter(structureFactsOf(test)) },
  },
  params: createParamsOf(test),
});

describe("a test's structure", () => {
  it.live(
    "answers /questions by each ref's identifier in document order, repeats kept, and refuses a structure its source does not have",
    () =>
      Effect.gen(function* structure() {
        const { connection } = yield* fileConnections("structure");
        const run = `s${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const items = yield* Effect.forEach([0, 1], (k) =>
          publishedOf(`${run}-item-${String(k)}`, itemShape),
        );
        const [a, b] = items;
        if (a === undefined || b === undefined) {
          return yield* Effect.die(new Error("the two items are built"));
        }
        const builtTest = yield* publishedOf(`${run}-test`, {
          itemRefs: [a.identifier, b.identifier, a.identifier],
          kind: "test",
          refNames: ["r0", "r1", "r2"],
        });
        const test: Published = {
          ...builtTest,
          timeback: {
            ...builtTest.timeback,
            TitleBytes: [...builtTest.timeback.TitleBytes, { bytes: columnTitle }],
            VersionDocument: builtTest.timeback.VersionDocument.map((row) => ({
              ...row,
              titleDigest: gRuntime.Sha256.ofBytes(columnTitle),
            })),
          },
        };
        const nestedTest = yield* publishedOf(`${run}-nested`, {
          itemRefs: [a.identifier, b.identifier],
          kind: "test",
          nested: true,
        });
        const nestedSection = nestedTest.qti.Scope.filter((row) => row.scopeKind === "section")
          .map((row) => row.start)
          .reduce((most, start) => (start > most ? start : most), 0n);
        const [part] = test.structure.parts;
        const [, secondRef] = test.structure.refs;
        if (part === undefined || secondRef === undefined) {
          return yield* Effect.die(new Error("the test has its part and refs"));
        }
        const withRuleAndOutcome = (facts: ReturnType<typeof structureFactsOf>) => {
          const [at] = facts.TestStructure;

          return at === undefined
            ? facts
            : {
                ...facts,
                StructureOutcome: [
                  {
                    json: utf8('{"identifier":"SCORE","cardinality":"single"}'),
                    package: at.package,
                    path: at.path,
                    place: 0n,
                  },
                ],
                StructureRule: [
                  {
                    json: utf8('{"_":"true"}'),
                    owner: part.start,
                    ownerKind: "part" as const,
                    package: at.package,
                    path: at.path,
                    place: 0n,
                    rule: "preCondition" as const,
                  },
                ],
              };
        };

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const loaded = yield* db.workload.loadItemPublished.once(loadInputOf(items));
            assert.strictEqual(loaded._tag, "accepted", "the items are loaded");
          }),
          loader,
          { local: true },
        );

        const refused = yield* Effect.provide(
          Effect.gen(function* publish() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const attempts: readonly (readonly [
              string,
              (facts: ReturnType<typeof structureFactsOf>) => ReturnType<typeof structureFactsOf>,
            ])[] = [
              [
                "a ref keyed other than its target",
                (f) => ({
                  ...f,
                  StructureItemRef: f.StructureItemRef.map((ref) =>
                    ref.start === secondRef.start ? { ...ref, identifier: a.identifier } : ref,
                  ),
                }),
              ],
              [
                "a ref left out",
                (f) => ({
                  ...f,
                  StructureItemRef: f.StructureItemRef.filter(
                    (ref) => ref.start !== secondRef.start,
                  ),
                }),
              ],
              [
                "a part left out",
                (f) => ({ ...f, StructureItemRef: [], StructurePart: [], StructureSection: [] }),
              ],
              [
                "a section under another position",
                (f) => ({
                  ...f,
                  StructureSection: f.StructureSection.map((section) => ({
                    ...section,
                    partStart: section.start,
                  })),
                }),
              ],
              [
                "a rule on the root",
                (f) => {
                  const ruled = withRuleAndOutcome(f);

                  return {
                    ...ruled,
                    StructureRule: ruled.StructureRule.map((rule) => ({ ...rule, owner: 0n })),
                  };
                },
              ],
              [
                "a gap in the outcome declarations",
                (f) => {
                  const ruled = withRuleAndOutcome(f);

                  return {
                    ...ruled,
                    StructureOutcome: ruled.StructureOutcome.map((outcome) => ({
                      ...outcome,
                      place: 1n,
                    })),
                  };
                },
              ],
              ["a test version of no structure", (f) => ({ ...f, TestStructure: [] })],
              [
                "a rule whose holder is not the kind it states",
                (f) => {
                  const ruled = withRuleAndOutcome(f);

                  return {
                    ...ruled,
                    StructureRule: ruled.StructureRule.map((rule) => ({
                      ...rule,
                      ownerKind: "section" as const,
                    })),
                  };
                },
              ],
            ];
            const outcomes = yield* Effect.forEach(attempts, ([name, alter]) =>
              db.workload.createTestPublished.once(publishOf(test, alter)).pipe(
                Effect.match({
                  onFailure: (error): string => `${name}: ${error._tag}`,
                  onSuccess: (outcome): string => `${name}: ${outcome._tag}`,
                }),
              ),
            );
            const published = yield* db.workload.createTestPublished.once(
              publishOf(test, withRuleAndOutcome),
            );
            assert.strictEqual(published._tag, "accepted", "the test is published");
            const nestedAsDirect = yield* db.workload.createTestPublished
              .once(
                publishOf(nestedTest, (f) => ({
                  ...f,
                  StructureSection: [
                    ...f.StructureSection,
                    ...f.StructureSection.map((section) => ({
                      ...section,
                      ordinal: 1n,
                      start: nestedSection,
                    })),
                  ],
                })),
              )
              .pipe(
                Effect.match({
                  onFailure: (error): string => `a nested section as a direct one: ${error._tag}`,
                  onSuccess: (outcome): string =>
                    `a nested section as a direct one: ${outcome._tag}`,
                }),
              );
            const nestedPublished = yield* db.workload.createTestPublished.once(
              publishOf(nestedTest, (f) => f),
            );
            assert.strictEqual(nestedPublished._tag, "accepted", "the nested test is published");

            return [...outcomes, nestedAsDirect];
          }),
          writer,
          { local: true },
        );
        assert.deepStrictEqual(
          refused,
          refused.map((outcome) => `${outcome.split(":")[0] ?? ""}: refused`),
          "each structure its source does not have is refused",
        );

        const read = yield* Effect.provide(
          Effect.gen(function* reads() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const [questions] = [
              ...(yield* db.workload.testItemsOf.once({
                facts: {},
                params: { identifier: test.identifier },
              })),
            ];
            const [reply] = [
              ...(yield* db.workload.replyOf.once({
                facts: {},
                params: { identifier: test.identifier, kind: "test" },
              })),
            ];
            const [version] = [
              ...(yield* db.workload.replyAt.once({
                facts: {},
                params: { identifier: test.identifier, kind: "test", number: 0n },
              })),
            ];
            const [nested] = [
              ...(yield* db.workload.testItemsOf.once({
                facts: {},
                params: { identifier: nestedTest.identifier },
              })),
            ];

            return { nested, questions, reply, version };
          }),
          reader,
          { local: true },
        );
        assert.deepStrictEqual(
          read.questions?.refs.map((ref) => ref.identifier),
          [a.identifier, b.identifier, a.identifier],
          "every ref by its identifier, in document order, a repeat kept",
        );
        assert.deepStrictEqual(
          read.questions?.refs.map((ref) => [ref.part, ref.section, ref.place]),
          [
            [0n, 0n, 0n],
            [0n, 0n, 1n],
            [0n, 0n, 2n],
          ],
        );
        assert.deepStrictEqual(read.reply?.title, columnTitle, "the column title, byte for byte");
        assert.strictEqual(
          textOf(read.version?.rootTitle ?? new Uint8Array()),
          test.identifier,
          "?version=N serves the source root's title",
        );
        const innermost = new Map(
          (read.nested?.nestedRefs ?? []).map((ref) => [ref.start, textOf(ref.section)] as const),
        );
        const attributeOf = (
          reply:
            | {
                readonly attributes: readonly {
                  readonly name: string;
                  readonly start: bigint;
                  readonly value: Uint8Array;
                }[];
              }
            | undefined,
          start: bigint | undefined,
          name: string,
        ) =>
          (reply?.attributes ?? [])
            .filter((attribute) => attribute.start === start && attribute.name === name)
            .map((attribute) => textOf(attribute.value))
            .join("");
        const sectionOf = (ref: { readonly section: bigint; readonly start: bigint }) =>
          innermost.get(ref.start) ??
          attributeOf(
            read.nested,
            read.nested?.sections.find((section) => section.ordinal === ref.section)?.start,
            "identifier",
          );
        assert.deepStrictEqual(
          read.nested?.refs.map((ref) => [ref.identifier, sectionOf(ref)]),
          [
            [a.identifier, "S"],
            [b.identifier, "N"],
          ],
          "a ref in a nested section names it as its innermost; S's own ref names S",
        );
        assert.notInclude(
          textOf(read.reply?.body ?? new Uint8Array()),
          "Quiz",
          "the body keeps its own title",
        );
        assert.deepStrictEqual(read.questions?.title, columnTitle);
        assert.deepStrictEqual(
          read.reply?.parts.map((p) => [
            p.part,
            attributeOf(read.reply, p.start, "identifier"),
            attributeOf(read.reply, p.start, "navigationMode"),
            attributeOf(read.reply, p.start, "submissionMode"),
          ]),
          [[0n, "P", "linear", "individual"]],
        );
        assert.deepStrictEqual(
          read.reply?.sections.map((s) => [
            s.part,
            s.ordinal,
            attributeOf(read.reply, s.start, "identifier"),
            attributeOf(read.reply, s.start, "title"),
            s.visible,
          ]),
          [[0n, 0n, "S", "S", true]],
        );
        assert.deepStrictEqual(
          read.reply?.itemRefs.map((ref) => ref.identifier),
          [a.identifier, b.identifier, a.identifier],
        );
        assert.deepStrictEqual(
          read.reply?.rules.map((rule) => [rule.owner, rule.rule, rule.place, textOf(rule.json)]),
          [[part.start, "preCondition", 0n, '{"_":"true"}']],
        );
        assert.deepStrictEqual(
          read.reply?.outcomes.map((outcome) => textOf(outcome.json)),
          ['{"identifier":"SCORE","cardinality":"single"}'],
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
