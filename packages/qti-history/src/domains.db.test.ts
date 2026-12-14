/**
 * The census's judgement of a change's values (`factDomainBreachesOf` of `#qti-history/domains.ts`)
 * held to the load's write: for each distinct domain of a version's listing and prompt, at and over
 * its declared bound (read from the constants the schema is declared by), a text across it ending
 * in a two-byte character, a text holding NUL, and the shape of the 143 T0 items whose folded
 * prompt outgrew its old column (a prompt of `İ`, whose lowercase `i̇` takes three bytes for its
 * two), which the load stores, the judgement refuses a change exactly where the load's write of it
 * (`loadItemPublished`) is refused, by the field the write names. The oracle is the write itself:
 * PostgreSQL's domains, and grizzle's binding of the call for a value of no value of its type.
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/qti/test/deadline.ts";
import { fileConnections } from "@qti-pie/qti/test/file-database.ts";
import { Array as Arr, Duration, Effect, Exit, Formatter, Predicate } from "effect";
import loaderLogin from "#migrations/qti/served/loader_app.ts";
import { factDomainBreachesOf } from "#qti-history/domains.ts";
import { folded } from "#qti-history/fold.ts";
import { listFoldMaxBytes, listOrderMaxBytes, promptFoldMaxBytes } from "#qti-history/schema.ts";
import { loadInputOf, publishedOf } from "#qti-history/sla/documents.ts";

/**
 * A bounded text of a version's facts the case sets, with the bound its declaration states, read
 * from the constants the schema is declared by (`#qti-history/schema.ts`), never restated: the
 * listing's order key (`ListOrderKey`, `listOrderMaxBytes` printable ASCII bytes), its fold
 * (`ListFold`, `listFoldMaxBytes`) and the prompt's fold (`PromptFold`, `promptFoldMaxBytes`), one
 * field for each distinct domain. `offsets` are the field's cases about its bound and `widths` the
 * characters each is spelled in: a byte under, at and over the order key's bound, a few kilobytes,
 * in every UTF-8 width; at and over a fold's, `nfcTextMaxBytes`, in ASCII alone, since each case
 * writes that many bytes and one under it proves nothing the one at it does not, its multibyte
 * edge a case of its own ({@link straddling}).
 */
const fields = [
  {
    bound: listOrderMaxBytes,
    field: "titleOrder",
    offsets: [-1, 0, 1],
    relation: "VersionListing",
    widths: ["a", "é", "€", "😀"],
  },
  {
    bound: listFoldMaxBytes,
    field: "titleFolded",
    offsets: [0, 1],
    relation: "VersionListing",
    widths: ["a"],
  },
  {
    bound: promptFoldMaxBytes,
    field: "promptFolded",
    offsets: [0, 1],
    relation: "VersionPrompt",
    widths: ["a"],
  },
] as const;

/**
 * Where a case puts its text.
 */
type Field = (typeof fields)[number];

/**
 * One case: a field and the text it holds, with the words a failure names it by.
 */
interface DomainCase {
  readonly at: Field;
  readonly label: string;
  readonly text: string;
}

/**
 * A text of exactly `bytes` UTF-8 bytes in characters of one width, ASCII filling the remainder.
 *
 * @param bytes - The bytes.
 * @param character - The character.
 * @returns The text.
 */
const textOf = (bytes: number, character: string): string => {
  const width = new TextEncoder().encode(character).length;

  return "a".repeat(bytes % width) + character.repeat(Math.floor(bytes / width));
};

/**
 * A text whose last character, two bytes, starts on the bound's last byte, so it ends one byte past
 * the bound: the multibyte edge, which a count of characters rather than bytes would admit.
 *
 * @param at - The field.
 * @returns The case.
 */
const straddling = (at: Field): DomainCase => ({
  at,
  label: `${at.relation}.${at.field} ${String(at.bound - 1)} bytes of a and an é`,
  text: `${"a".repeat(at.bound - 1)}é`,
});

/**
 * The label of the 143 T0 items' shape, which the load must store.
 */
const shapeLabel = "VersionPrompt.promptFolded of a prompt of";

/**
 * Every case: each field at its offsets from its bound, in each of its widths, and its multibyte
 * edge; each field holding NUL; and the prompt of the 143 T0 items, `İ` 2,048 and 2,049
 * times (folded to 6,144 and 6,147 bytes), which the prompt fold's bound admits.
 */
const caseList: readonly DomainCase[] = [
  ...fields.flatMap((at) => [
    ...at.offsets.flatMap((offset) =>
      at.widths.map((character): DomainCase => ({
        at,
        label: `${at.relation}.${at.field} ${String(at.bound + offset)} bytes of ${character}`,
        text: textOf(at.bound + offset, character),
      })),
    ),
    straddling(at),
  ]),
  ...fields.map((at): DomainCase => ({
    at,
    label: `${at.relation}.${at.field} holding NUL`,
    text: "a\u0000b",
  })),
  ...[2048, 2049].map((count): DomainCase => ({
    at: fields[2],
    label: `${shapeLabel} ${String(count)} İ`,
    text: folded("İ".repeat(count)),
  })),
];

/**
 * {@link caseList}, which holds a case.
 */
const cases = Arr.isReadonlyArrayNonEmpty(caseList)
  ? caseList
  : assert.fail("the case space holds a case");

/**
 * The case space, each case once.
 */
const domainCase: Gen<DomainCase> = (source) => source.draw(element(cases));

/**
 * TimeBack's greatest revision at the clone, the floor a load writes above
 * (`floorAtFreeze` of `put.db.test.ts`).
 */
const floorAtFreeze = 3_868_212n;

/**
 * The fields a refused write names: a pattern's or a variant's law's field, and the slot grizzle's
 * binding refuses a value at, each `Relation.field`.
 *
 * @param error - The write's failure.
 * @returns The fields, or none where the failure is no refusal of a value.
 */
const refusedFieldsOf = (error: unknown): ReadonlySet<string> | undefined => {
  if (!Predicate.hasProperty(error, "_tag")) {
    return undefined;
  }

  if (error._tag === "input" && Predicate.hasProperty(error, "reason")) {
    const { reason } = error;
    if (
      Predicate.hasProperty(reason, "_tag") &&
      reason._tag === "encoding" &&
      Predicate.hasProperty(reason, "place") &&
      Predicate.hasProperty(reason.place, "name") &&
      Predicate.isString(reason.place.name)
    ) {
      return new Set([reason.place.name.slice(reason.place.name.lastIndexOf(":") + 1)]);
    }

    return undefined;
  }

  if (error._tag !== "refused" || !Predicate.hasProperty(error, "refused")) {
    return undefined;
  }

  const { refused } = error;
  const listed = (value: unknown): readonly unknown[] =>
    Array.isArray(value) ? value.map((each: unknown) => each) : [];
  const named = [
    ...listed(Predicate.hasProperty(refused, "laws") ? refused.laws : undefined),
    ...listed(Predicate.hasProperty(refused, "above") ? refused.above : undefined),
  ];

  return new Set(
    named.flatMap((each) => {
      const law = Predicate.hasProperty(each, "law") ? each.law : undefined;

      return Predicate.hasProperty(law, "relation") &&
        Predicate.hasProperty(law, "field") &&
        Predicate.isString(law.relation) &&
        Predicate.isString(law.field)
        ? [`${law.relation}.${law.field}`]
        : [];
    }),
  );
};

describe("domains.ts against the load's write", () => {
  it.live(
    `refuses a version's change exactly where its load is refused, by the field the write names: ${String(cases.length)} cases`,
    (ctx) =>
      Effect.gen(function* agree() {
        const { connection } = yield* fileConnections("domains");
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite
              .once({
                facts: {},
                params: { feedbackOrdinal: 0n, floor: floorAtFreeze, ordinal: 0n },
              })
              .pipe(bounded);
            let next = 0;
            const verdicts = { refused: 0, stored: 0 };

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each distinct domain of a version's listing and prompt (the order key, the title's fold, the prompt's fold) at and over its declared bound, the order key a byte under it too, in characters of one to four UTF-8 bytes; each with a two-byte character across its bound; each holding NUL; and the 143 T0 items' folded prompt, which the load stores",
                  caseHang: Duration.minutes(1),
                  coverage: noCoverage,
                  generator: domainCase,
                  literal: Formatter.format,
                  oracle: {
                    kind: "postgresql",
                    name: "the loader's loadItemPublished: PostgreSQL's domains over the version's rows, and grizzle's binding of the call",
                  },
                  suite: "timeback/domains/load",
                },
                ({ at, label, text }) =>
                  Effect.gen(function* oneCase() {
                    next += 1;
                    const document = yield* publishedOf(`domains-${String(next)}`, {
                      bytes: 0,
                      kind: "item",
                      media: 0,
                      stimulusRefs: 0,
                    });
                    const input = loadInputOf([document]);
                    const [listing] = input.facts.insert.VersionListing;
                    if (listing === undefined) {
                      return yield* Effect.die(new Error("a loaded version holds its listing"));
                    }

                    const insert =
                      at.relation === "VersionListing"
                        ? {
                            ...input.facts.insert,
                            VersionListing: [{ ...listing, [at.field]: text }],
                          }
                        : {
                            ...input.facts.insert,
                            VersionPrompt: [
                              {
                                identifier: listing.identifier,
                                kind: listing.kind,
                                number: listing.number,
                                promptFolded: text,
                              },
                            ],
                          };
                    const judged = new Set(
                      factDomainBreachesOf(insert).map(
                        ({ field, relation }) => `${relation}.${field}`,
                      ),
                    );
                    const exit = yield* Effect.exit(
                      db.workload.loadItemPublished.once({ ...input, facts: { insert } }),
                    );
                    assert.isTrue(
                      !label.startsWith(shapeLabel) || Exit.isSuccess(exit),
                      `${label}: the 143 T0 items' shape is stored: ${String(exit)}`,
                    );
                    if (Exit.isSuccess(exit)) {
                      verdicts.stored += 1;
                      assert.strictEqual(
                        judged.size,
                        0,
                        `${label}: the load stores it, the census refuses ${[...judged].join(", ")}`,
                      );

                      return;
                    }

                    const error = Exit.findErrorOption(exit);
                    const named = error._tag === "Some" ? refusedFieldsOf(error.value) : undefined;
                    if (named === undefined) {
                      return yield* Effect.die(
                        new Error(
                          `${label}: the load failed otherwise than by a value: ${String(exit)}`,
                        ),
                      );
                    }

                    verdicts.refused += 1;
                    assert.isTrue(
                      judged.size > 0,
                      `${label}: the load refuses it, by ${[...named].join(", ")}: ${String(exit).slice(0, 1500)}`,
                    );
                    for (const field of named) {
                      assert.isTrue(
                        judged.has(field),
                        `${label}: the load names ${field}, the census ${[...judged].join(", ")}`,
                      );
                    }
                  }).pipe(bounded),
              ),
            );
            yield* Effect.logInfo("domains against the load", verdicts);
            assert.isAbove(verdicts.stored, 0, "the load stores the cases at and under each bound");
            assert.isAbove(verdicts.refused, 0, "the load refuses the cases past each bound");
          }),
          loader,
          { local: true },
        );
      }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
