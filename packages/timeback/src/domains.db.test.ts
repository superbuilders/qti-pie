/**
 * The census's judgement of a change's values (`factDomainBreachesOf` of `#timeback/domains.ts`)
 * held to the load's write: for every bounded text of a version's listing and prompt, at its bound,
 * a byte under it and a byte over it, spelled in characters of one to four UTF-8 bytes (so the
 * multibyte edge falls on, under and past the bound), a text holding NUL, and the shape of the
 * 143 T0 items whose folded prompt outgrew its column (a prompt of `İ`, whose lowercase `i̇` takes
 * three bytes for its two), the judgement refuses a change exactly where the load's write of it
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
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Array as Arr, Duration, Effect, Exit, Formatter, Predicate } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import { factDomainBreachesOf } from "#timeback/domains.ts";
import { folded } from "#timeback/fold.ts";
import { listOrderMaxBytes } from "#timeback/schema.ts";
import { loadInputOf, publishedOf } from "#timeback/sla/documents.ts";

/**
 * A bounded text of a version's facts the case sets: the listing's fold and order key, and the
 * prompt's fold, each with the bound its declaration states (`#timeback/schema.ts`: `ListFold` is
 * three times `listOrderMaxBytes`, `ListOrderKey` that many printable ASCII bytes).
 */
const fields = [
  { bound: 3 * listOrderMaxBytes, field: "titleFolded", relation: "VersionListing" },
  { bound: listOrderMaxBytes, field: "titleOrder", relation: "VersionListing" },
  { bound: 3 * listOrderMaxBytes, field: "promptFolded", relation: "VersionPrompt" },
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
 * A character of each UTF-8 width, from one byte to four, every one in NFC and lowercase, as a
 * stored fold is.
 */
const widths = ["a", "é", "€", "😀"] as const;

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
 * Every case: each field at its bound, a byte under and a byte over it, in each width; each field
 * holding NUL; and the prompt of the 143 T0 items, `İ` 2,048 times (folded to 6,144 bytes, the
 * bound) and 2,049 times (6,147, past it).
 */
const caseList: readonly DomainCase[] = [
  ...fields.flatMap((at) =>
    [-1, 0, 1].flatMap((offset) =>
      widths.map((character): DomainCase => ({
        at,
        label: `${at.relation}.${at.field} ${String(at.bound + offset)} bytes of ${character}`,
        text: textOf(at.bound + offset, character),
      })),
    ),
  ),
  ...fields.map((at): DomainCase => ({
    at,
    label: `${at.relation}.${at.field} holding NUL`,
    text: "a\u0000b",
  })),
  ...[2048, 2049].map((count): DomainCase => ({
    at: fields[2],
    label: `VersionPrompt.promptFolded of a prompt of ${String(count)} İ`,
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
                  box: "each bounded text of a version's listing and prompt at its bound, a byte under and over it, in characters of one to four UTF-8 bytes; each holding NUL; and the 143 T0 items' folded prompt at and past its bound",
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
                      `${label}: the load refuses it, by ${[...named].join(", ")}`,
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
