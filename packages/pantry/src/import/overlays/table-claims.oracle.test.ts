/**
 * A processing reference whose declaration holds none of the tables it reads is refused, and no row
 * stands for the table it lacks (AGENTS.md's Schema intent: a value that may be missing is a row of
 * its own relation, never a sentinel): a map response, a map response point or a lookup whose
 * declaration holds none of the tables its kind reads is refused by "Mapped response" or "Lookup
 * type", each placed reference read against its declaration's own tables
 * (`#pantry/qti/overlay-queries/declaration.ts`).
 *
 * Oracle: a second implementation, the law oracle (`#pantry/test/oracle.ts` `judge`), against the
 * laws the import's rows break on the host (`#pantry/test/gen/genetic/judge.ts` `judgeOne`): no
 * case shows a disagreement but a class a lane's open fix owns (`known`).
 *
 * Bound: an item's map response, map response point and lookup naming a declaration that holds
 * each subset of {@link tables} (16), each built-in variable an item's processing holds (the
 * grammar's `BuiltInVariable` roster under `qti-assessment-item`) or nothing, the lookup of an
 * integer or a float: (16 + 4 + 1) × (1 + 1 + 2) = 84 packages, exhausted ({@link claimCase}).
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element, int, subarray } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect, pipe } from "effect";
import { grammar } from "#pantry/grammar/production.ts";
import { boxHolds } from "#pantry/test/box.ts";
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";
import { genomeOf } from "#pantry/test/gen/genetic/genome.ts";
import { judgeOne, recordsClassOf, shownDisagreement } from "#pantry/test/gen/genetic/judge.ts";
import type { Signature } from "#pantry/test/gen/genetic/judge.ts";
import { known } from "#pantry/test/gen/genetic/known.ts";
import { lawsOf } from "#pantry/test/oracle.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";

/**
 * The oracle's law tables over the composed grammar.
 */
const laws = lawsOf(grammar);

/**
 * The signatures of the disagreements a lane's open fix owns (`#pantry/test/gen/genetic/known.ts`),
 * which the box sets aside.
 */
const recorded: readonly Signature[] = known.map(({ signature }) => signature);

/**
 * The ASI namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The item resource type.
 */
const itemType = "imsqti_item_xmlv3p0";

/**
 * The tables a declaration an item's reference names may hold, in the order a declaration writes
 * them: a mapping, an area mapping, a match table and an interpolation table.
 */
const tables = [
  {
    held: "a mapping",
    text: `<qti-mapping default-value="0"><qti-map-entry map-key="A" mapped-value="1"/></qti-mapping>`,
  },
  {
    held: "an area mapping",
    text: `<qti-area-mapping default-value="0"><qti-area-map-entry shape="circle" coords="1,1,1" mapped-value="1"/></qti-area-mapping>`,
  },
  {
    held: "a match table",
    text: `<qti-match-table><qti-match-table-entry source-value="1" target-value="2"/></qti-match-table>`,
  },
  {
    held: "an interpolation table",
    text: `<qti-interpolation-table><qti-interpolation-table-entry source-value="1" target-value="2"/></qti-interpolation-table>`,
  },
] as const;

/**
 * A table of {@link tables}.
 */
type Table = (typeof tables)[number];

/**
 * The item references that claim a table: a map response, of a response's mapping; a map response
 * point, of a point response's area mapping; and a lookup, of an outcome's match or interpolation
 * table (§2.11.3.29, §2.11.3.30, §2.5.1.4), each with the declaration its `V` is.
 */
const claimers = [
  {
    declaration: `<qti-response-declaration identifier="V" cardinality="single" base-type="identifier">`,
    end: "</qti-response-declaration>",
    held: ["integer"],
    reader: "map response",
    rule: (name: string) =>
      `<qti-set-outcome-value identifier="SCORE"><qti-map-response identifier="${name}"/></qti-set-outcome-value>`,
  },
  {
    declaration: `<qti-response-declaration identifier="V" cardinality="single" base-type="point">`,
    end: "</qti-response-declaration>",
    held: ["integer"],
    reader: "map response point",
    rule: (name: string) =>
      `<qti-set-outcome-value identifier="SCORE"><qti-map-response-point identifier="${name}"/></qti-set-outcome-value>`,
  },
  {
    declaration: `<qti-outcome-declaration identifier="V" cardinality="single" base-type="float">`,
    end: "</qti-outcome-declaration>",
    held: ["integer", "float"],
    reader: "lookup",
    rule: (name: string, held: string) =>
      `<qti-lookup-outcome-value identifier="${name}"><qti-base-value base-type="${held}">1</qti-base-value></qti-lookup-outcome-value>`,
  },
] as const;

/**
 * The built-in variables an item's processing holds, which it names without declaring them: the
 * grammar's `BuiltInVariable` roster under `qti-assessment-item`.
 */
const builtIns = grammar.references.builtIn.rows
  .filter(({ root }) => root === "qti-assessment-item")
  .map(({ variable }) => variable);

/**
 * What an item's claiming reference names: its declaration `V`, holding some of the tables; a
 * built-in variable; or `NOPE`, which nothing declares.
 */
type Target =
  | { readonly kind: "built-in"; readonly name: string }
  | { readonly kind: "declaration"; readonly tables: readonly Table[] }
  | { readonly kind: "nothing" };

/**
 * One case of the box: an item's table claim, what it names, and the base type of the value a
 * lookup looks up.
 */
interface Case {
  readonly claimer: (typeof claimers)[number];
  readonly held: (typeof claimers)[number]["held"][number];
  readonly target: Target;
}

/**
 * Draw a target: `V` holding a subset of {@link tables}, one of {@link builtIns}, or `NOPE`.
 */
const targetCase: Gen<Target> = (source) => {
  const kind = source.draw(element(["declaration", "built-in", "nothing"] as const));
  if (kind === "declaration") {
    return { kind, tables: source.draw(subarray(tables)) };
  }

  return kind === "built-in"
    ? { kind, name: Arr.getUnsafe(builtIns, source.draw(int(0, builtIns.length - 1))) }
    : { kind };
};

/**
 * Draw a case: a claiming reference, what it names, and, for a lookup, the base type of its value.
 */
const claimCase: Gen<Case> = (source) => {
  const claimer = source.draw(element(claimers));
  const target = source.draw(targetCase);

  return { claimer, held: source.draw(element(claimer.held)), target };
};

/**
 * How many cases {@link claimCase} draws: each claimer's held types, by each subset of the tables,
 * each built-in and nothing.
 */
const CLAIM_CASES =
  claimers.reduce((sum, { held }) => sum + held.length, 0) *
  (2 ** tables.length + builtIns.length + 1);

/**
 * The name a reference writes for its target.
 *
 * @param target - The target.
 * @returns The identifier.
 */
const identifierOf = (target: Target): string => {
  if (target.kind === "declaration") {
    return "V";
  }

  return target.kind === "built-in" ? target.name : "NOPE";
};

/**
 * Name a target.
 *
 * @param target - The target.
 * @returns Its name.
 */
const targetName = (target: Target): string => {
  if (target.kind === "declaration") {
    return `V holding ${target.tables.map(({ held }) => held).join(" and ") || "no table"}`;
  }

  return target.kind === "built-in" ? `the built-in ${target.name}` : "nothing";
};

/**
 * Name a case.
 *
 * @param held - The case.
 * @returns Its name.
 */
const nameOf = (held: Case): string =>
  `a ${held.claimer.reader} naming ${targetName(held.target)}${held.claimer.held.length > 1 ? `, of a ${held.held}` : ""}`;

/**
 * Write an XML document: its declaration, then its text.
 *
 * @param text - The document's root element.
 * @returns The document's bytes.
 */
const xml = (text: string): Uint8Array =>
  new TextEncoder().encode(`<?xml version="1.0" encoding="UTF-8"?>\n${text}\n`);

/**
 * Write a manifest listing each document once, under its resource type.
 *
 * @param resources - Each document's path and type.
 * @returns The manifest's bytes.
 */
const manifestOf = (resources: readonly (readonly [path: string, type: string])[]): Uint8Array =>
  xml(
    `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${resources
      .map(
        ([path, type], at) =>
          `<resource identifier="R${String(at)}" type="${type}" href="${path}"><file href="${path}"/></resource>`,
      )
      .join("")}</resources></manifest>`,
  );

/**
 * Write an item: its declarations, a float outcome `SCORE` among them, and its response processing.
 *
 * @param declarations - Its declarations, responses first.
 * @param processing - Its response processing's rules, or none.
 * @returns The item's bytes.
 */
const itemOf = (declarations: string, processing: string): Uint8Array =>
  xml(
    `<qti-assessment-item xmlns="${asi}" identifier="item" title="Item" adaptive="false" time-dependent="false">${declarations}<qti-item-body><p>An item.</p></qti-item-body>${processing === "" ? "" : `<qti-response-processing>${processing}</qti-response-processing>`}</qti-assessment-item>`,
  );

/**
 * Write a case's package: an item whose response processing claims a table of what it names.
 *
 * @param held - The case.
 * @returns Its entries.
 */
const packageOf = ({ claimer, held, target }: Case): PackageEntries =>
  new Map([
    ["imsmanifest.xml", manifestOf([["item.xml", itemType]])],
    [
      "item.xml",
      itemOf(
        `${claimer.declaration}${target.kind === "declaration" ? target.tables.map(({ text }) => text).join("") : ""}${claimer.end}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`,
        claimer.rule(identifierOf(target), held),
      ),
    ],
  ]);

/**
 * A feature a case notes: what its claim names and by which reference.
 */
type Noted =
  | `claim ${(typeof claimers)[number]["reader"]}`
  | `target ${"a built-in" | "nothing" | "V holding no table"}`
  | `target V holding ${Table["held"]}`;

/**
 * The features a case notes: its claim, and what it names, each table its declaration holds.
 *
 * @param held - The case.
 * @returns Its features.
 */
const notedOf = ({ claimer, target }: Case): readonly Noted[] => {
  const claim: Noted = `claim ${claimer.reader}`;
  if (target.kind === "declaration") {
    return [
      claim,
      ...(target.tables.length === 0
        ? ["target V holding no table" as const]
        : target.tables.map(({ held }): Noted => `target V holding ${held}`)),
    ];
  }

  return [claim, target.kind === "built-in" ? "target a built-in" : "target nothing"];
};

layer(NodeServices.layer, { excludeTestServices: true })(
  "a reference that claims no table",
  (it) => {
    it.effect(
      "holds no table claim, and is judged alike on the import's rows and in the law oracle",
      (ctx) =>
        searched(
          ctx,
          Effect.gen(function* tableClaimRuns() {
            const directory = yield* scratchDirectory("table-claims-");
            const bench = { directory, grammar, laws };
            yield* boxHolds(claimCase, CLAIM_CASES);
            let index = 0;

            return yield* exhaust(
              {
                box: "an item's map response, map response point or lookup naming a declaration that holds any subset of a mapping, an area mapping, a match table and an interpolation table, each built-in an item holds, or nothing",
                caseHang: Duration.minutes(5),
                coverage: requiredInSpace<Noted>(
                  pipe(
                    claimers,
                    Arr.map(({ reader }): Noted => `claim ${reader}`),
                    Arr.appendAll([
                      "target V holding no table",
                      ...tables.map(({ held }): Noted => `target V holding ${held}`),
                      "target a built-in",
                      "target nothing",
                    ] satisfies readonly Noted[]),
                  ),
                ),
                generator: claimCase,
                literal: nameOf,
                oracle: {
                  kind: "second-implementation",
                  name: "the law oracle against the laws the import's rows break on the host",
                },
                suite: "pantry/table-claims",
              },
              (held: Case, c) =>
                Effect.gen(function* tableClaimCase() {
                  c.noteAll(notedOf(held));

                  index += 1;
                  const judged = yield* judgeOne(yield* genomeOf(packageOf(held)), bench, index);

                  assert.deepStrictEqual(
                    judged.disagreements
                      .filter((disagreement) => !recordsClassOf(recorded, disagreement))
                      .map(shownDisagreement),
                    [],
                    `${nameOf(held)}: the oracle ${judged.summary.oracle}; the import ${judged.summary.import}`,
                  );
                }),
            );
          }).pipe(Effect.scoped),
        ),
    );
  },
);
