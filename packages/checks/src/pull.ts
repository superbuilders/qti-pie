/**
 * A pull, admitted: the pure steps between a host's read of a content store and the Checks level's
 * three writes. {@link pullNameOf} reads a pull's name once, at the boundary, refusing as data
 * what no row can hold; {@link pullOf} gives its open fact, stating what it is; {@link loadOf}
 * reads one page once and gives its facts, its records checked, or refuses it as data;
 * {@link countedWith} counts each page's facts as it is loaded, and {@link closeOf} gives the done
 * fact stating those counts. None reads a file or the database, and none re-checks what the name's
 * or a page's reading proved.
 *
 * A record the boundary cannot read is no refusal of its page. One whose metadata is no JSON
 * object, one of whose custom keys holds a text with U+0000, or whose document crust cannot read,
 * is its subject refused by `record-readable` (plate's `recordReadableRowOf`) with a named reason,
 * and no other check runs on it. One whose identifier the test column cannot hold
 * (`#checks/identifier.ts`) is no subject: the page keeps it apart, a `RefusedRecord` of its place
 * in the pull and its identifier as written, whose SHA-256 and why the database alone computes, and
 * two such records may write one identifier. An identifier holding U+0000, which no PostgreSQL text
 * holds, or a lone UTF-16 surrogate, which no Unicode text holds, refuses its page, as data, naming
 * its line; so do two subjects of one test, and a gate declared of a test no subject of its page
 * is, none of its records or only records kept apart.
 *
 * **The registry version** (`registryVersion`) is the SHA-256 of the framed rules' closure hash
 * (`#checks/registry.generated.ts`: the toolchain's closure of `#checks/check.ts`, the boundary,
 * plate's checks and crust's reader, every file and package that decides a verdict, and the Node
 * runtime, which `pnpm run generate` writes and `#checks/registry.test.ts` holds), so which rules
 * ran is the rules' content, never a value a host passes. This module's keys, framing and hashing
 * (grizzle's `Sha256`) decide no verdict and stand outside that closure: a change to them re-keys
 * subjects without leaving a stale one.
 * Each pull states it, and every subject's digest covers it.
 *
 * **The digest** is the SHA-256 of a framed encoding (`#checks/framing.ts`) of everything the
 * checks read, in this order: the registry version, the identifier's UTF-8, the document's bytes (a
 * string's UTF-8), the canonical JSON of the metadata the registry reads (`#checks/check.ts`
 * readKeysOf: its keys of plate's `customRecordKeys` in each place, absent keys left out; the whole
 * value where it is no object) and the declared gate's grade, empty for none. The length prefix
 * makes the encoding injective: no two field lists frame to the same bytes.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import type { CheckId, CheckRow } from "@qti-pie/plate/alpha/checks";
import type { GateGrade } from "@qti-pie/plate/alpha/mastery-gate";
import { regex } from "arkregex";
import { Brand, Effect, Option, Result } from "effect";
import type { RecordRead, SubjectRecord, TestIdentifier } from "#checks/check.ts";
import {
  checkedOf,
  declaredGradeOf,
  identifierOf,
  metadataOf,
  readKeysOf,
  utf8,
} from "#checks/check.ts";
import { storePattern } from "#checks/identifier.ts";
import { framed } from "#checks/framing.ts";
import { rulesDigest } from "#checks/registry.generated.ts";

/**
 * A pull's name, read once by {@link pullNameOf}: its store, an admitted store name, and the
 * instant its source was read, microseconds since the Unix epoch, the host's own fact, never
 * negative.
 */
export type PullName = Brand.Branded<
  { readonly source: bigint; readonly store: string },
  "PullName"
>;

/**
 * Brands a name {@link pullNameOf} admitted.
 */
const pullName = Brand.nominal<PullName>();

/**
 * Why a pull's name is refused: nothing of the pull is written.
 */
type NameRefusal =
  | { readonly code: "source-negative"; readonly source: bigint }
  | { readonly code: "store-unadmitted"; readonly store: string };

/**
 * What a pull is: its name, and a reading of the whole store, a reading of a declared subset of
 * it, or a plan of it.
 */
export interface PullStatement {
  readonly kind: "plan" | "subset-reading" | "whole-reading";
  readonly name: PullName;
}

/**
 * A record as the host read it: its place in the pull (from 0), and the record (`#checks/check.ts`
 * RecordRead).
 */
export interface PageRecord extends RecordRead {
  readonly line: bigint;
}

/**
 * A gate the host's publish record declares: its test, and its grade, metis's name or the store's
 * code for it.
 */
interface PageGate {
  readonly grade: string;
  readonly test: string;
}

/**
 * One page of a pull: its pull, records and the gates declared of them.
 */
export interface Page {
  readonly gates: readonly PageGate[];
  readonly pull: PullName;
  readonly records: readonly PageRecord[];
}

/**
 * Why a page is refused, as data: nothing of it is written.
 */
type PageRefusal =
  | { readonly code: "duplicate-gate"; readonly test: string }
  | { readonly code: "duplicate-line"; readonly line: bigint }
  | { readonly code: "duplicate-test"; readonly test: string }
  | { readonly code: "gate-grade-unknown"; readonly grade: string; readonly test: string }
  | { readonly code: "gate-without-test"; readonly test: string }
  | { readonly code: "identifier-holds-nul"; readonly line: bigint }
  | { readonly code: "identifier-not-unicode"; readonly line: bigint }
  | { readonly code: "line-negative"; readonly line: bigint };

/**
 * The facts of one `loadPullPage` call, as the loader's ChangeSet takes them.
 */
export interface PageFacts {
  readonly PullTest: readonly {
    readonly digest: g.Sha256;
    readonly registry: g.Sha256;
    readonly source: bigint;
    readonly store: string;
    readonly test: TestIdentifier;
  }[];
  readonly Ran: readonly { readonly check: CheckId; readonly digest: g.Sha256 }[];
  readonly RefusedRecord: readonly {
    readonly identifier: string;
    readonly line: bigint;
    readonly source: bigint;
    readonly store: string;
  }[];
  readonly Refusal: readonly {
    readonly check: CheckRow["check"];
    readonly code: CheckRow["code"];
    readonly digest: g.Sha256;
    readonly path: string;
    readonly why: string;
  }[];
  readonly Subject: readonly {
    readonly digest: g.Sha256;
    readonly gated: bigint;
    readonly ran: bigint;
    readonly refusals: bigint;
    readonly registry: g.Sha256;
    readonly test: TestIdentifier;
  }[];
  readonly SubjectGate: readonly { readonly digest: g.Sha256; readonly grade: GateGrade }[];
}

/**
 * A page's facts, or the page refused with every reason.
 */
type LoadedPage =
  | { readonly facts: PageFacts; readonly kind: "admitted" }
  | { readonly kind: "refused"; readonly reasons: readonly PageRefusal[] };

/**
 * An admitted store.
 */
const admittedStore = regex(storePattern);

/**
 * The version of the rules this build runs: the rules' own digest, which covers plate's
 * `checkCodes` among their files, framed and hashed.
 */
export const registryVersion: g.Sha256 = g.Sha256.ofBytes(framed([Uint8Array.from(rulesDigest)]));

/**
 * The fields a subject's digest frames, in order (see the module's words).
 */
export const subjectFieldsOf = (
  version: g.Sha256,
  record: SubjectRecord,
  grade: Option.Option<GateGrade>,
): readonly Uint8Array[] => [
  version,
  utf8(record.test),
  record.document,
  utf8(readKeysOf(record)),
  utf8(Option.getOrElse(grade, () => "")),
];

/**
 * A subject's digest: its fields framed, hashed.
 */
export const subjectDigestOf = (
  version: g.Sha256,
  record: SubjectRecord,
  grade: Option.Option<GateGrade>,
): g.Sha256 => g.Sha256.ofBytes(framed(subjectFieldsOf(version, record, grade)));

/**
 * Each value of a list met more than once, once each, in the order first met.
 */
const repeatedOf = <Value>(values: readonly Value[]): readonly Value[] =>
  [...Map.groupBy(values, (value) => value)].flatMap(([value, met]) =>
    met.length > 1 ? [value] : [],
  );

/**
 * A pull's name, read once: its store and source admitted, or refused with every reason.
 */
export const pullNameOf = (name: {
  readonly source: bigint;
  readonly store: string;
}): Result.Result<PullName, readonly NameRefusal[]> => {
  const { source, store } = name;
  const reasons: readonly NameRefusal[] = [
    ...(admittedStore.test(store) ? [] : [{ code: "store-unadmitted", store } as const]),
    ...(source < 0n ? [{ code: "source-negative", source } as const] : []),
  ];

  return reasons.length > 0 ? Result.fail(reasons) : Result.succeed(pullName({ source, store }));
};

/**
 * A pull's open fact: what it states, and the registry this build runs.
 */
export const pullOf = ({ kind, name }: PullStatement) => ({
  Pull: [{ kind, registry: registryVersion, source: name.source, store: name.store }],
});

/**
 * What a pull's loaded pages held: its tests and its records kept apart, counted from each page's
 * facts as {@link loadOf} gave them ({@link countedWith}), never a number a host states. The level
 * holds a close to them (`CheckPulls`).
 */
type PullCounts = Brand.Branded<{ readonly refused: bigint; readonly tests: bigint }, "PullCounts">;

/**
 * Brands counts {@link countedWith} summed.
 */
const pullCounts = Brand.nominal<PullCounts>();

/**
 * A pull's counts before any page is loaded.
 */
export const noCounts: PullCounts = pullCounts({ refused: 0n, tests: 0n });

/**
 * A pull's counts with one more loaded page's facts.
 */
export const countedWith = (counts: PullCounts, facts: PageFacts): PullCounts =>
  pullCounts({
    refused: counts.refused + BigInt(facts.RefusedRecord.length),
    tests: counts.tests + BigInt(facts.PullTest.length),
  });

/**
 * A pull's done fact, stating its counts.
 */
export const closeOf = (name: PullName, counts: PullCounts) => ({
  PullDone: [
    { refused: counts.refused, source: name.source, store: name.store, tests: counts.tests },
  ],
});

/**
 * A page's record, read once: a subject, whose identifier the test column holds, or a record kept
 * apart by its identifier as written.
 */
type ReadRecord =
  | { readonly identifier: string; readonly kind: "kept-apart"; readonly line: bigint }
  | { readonly kind: "subject"; readonly subject: SubjectRecord };

/**
 * A page, read once: its records, each a subject or kept apart, and each declared gate's grade by
 * its test; or refused with every reason. Its subjects' tests are what a repeated test and a gate's
 * test are read against: a record kept apart is no subject, so it repeats no test and holds no
 * gate.
 */
const readPageOf = (
  page: Page,
): Result.Result<
  {
    readonly grades: ReadonlyMap<string, GateGrade>;
    readonly records: readonly ReadRecord[];
  },
  readonly PageRefusal[]
> => {
  const records = page.records.map(({ document, fields, line, metadata, test }) =>
    Option.match(identifierOf(test), {
      onNone: (): ReadRecord => ({ identifier: test, kind: "kept-apart", line }),
      onSome: (identifier): ReadRecord => ({
        kind: "subject",
        subject: { document, fields, metadata: metadataOf(metadata), test: identifier },
      }),
    }),
  );
  const subjectTests = records.flatMap((record): readonly string[] =>
    record.kind === "subject" ? [record.subject.test] : [],
  );
  const tests = new Set(subjectTests);
  const gates = page.gates.map(({ grade, test }) => ({
    declared: declaredGradeOf(grade),
    grade,
    test,
  }));
  const reasons: readonly PageRefusal[] = [
    ...page.records.flatMap(({ line }) =>
      line < 0n ? [{ code: "line-negative", line } as const] : [],
    ),
    ...page.records.flatMap(({ line, test }) =>
      test.includes("\u0000") ? [{ code: "identifier-holds-nul", line } as const] : [],
    ),
    ...page.records.flatMap(({ line, test }) =>
      test.isWellFormed() ? [] : [{ code: "identifier-not-unicode", line } as const],
    ),
    ...repeatedOf(page.records.map(({ line }) => line)).map(
      (line) => ({ code: "duplicate-line", line }) as const,
    ),
    ...repeatedOf(subjectTests).map((test) => ({ code: "duplicate-test", test }) as const),
    ...repeatedOf(page.gates.map(({ test }) => test)).map(
      (test) => ({ code: "duplicate-gate", test }) as const,
    ),
    ...gates.flatMap(({ declared, grade, test }) => [
      ...(tests.has(test) ? [] : [{ code: "gate-without-test", test } as const]),
      ...(Option.isNone(declared) ? [{ code: "gate-grade-unknown", grade, test } as const] : []),
    ]),
  ];

  return reasons.length > 0
    ? Result.fail(reasons)
    : Result.succeed({
        grades: new Map(
          gates.flatMap(({ declared, test }) =>
            Option.match(declared, {
              onNone: () => [],
              onSome: (grade) => [[test, grade] as const],
            }),
          ),
        ),
        records,
      });
};

/**
 * One page's facts, the page read once (see the module's words), or the page refused with every
 * reason.
 */
export const loadOf = (page: Page) =>
  Effect.gen(function* admitPage() {
    const read = readPageOf(page);

    if (Result.isFailure(read)) {
      return { kind: "refused", reasons: read.failure } satisfies LoadedPage;
    }

    const { source, store } = page.pull;
    const { grades, records } = read.success;
    const checked = yield* Effect.forEach(
      records.flatMap((record) => (record.kind === "subject" ? [record.subject] : [])),
      (subject) => {
        const grade = Option.fromUndefinedOr(grades.get(subject.test));

        return Effect.map(checkedOf(subject, grade), ({ ran, rows }) => ({
          digest: subjectDigestOf(registryVersion, subject, grade),
          grade,
          ran,
          rows,
          test: subject.test,
        }));
      },
    );

    return {
      facts: {
        PullTest: checked.map(({ digest, test }) => ({
          digest,
          registry: registryVersion,
          source,
          store,
          test,
        })),
        Ran: checked.flatMap(({ digest, ran }) => ran.map((check) => ({ check, digest }))),
        Refusal: checked.flatMap(({ digest, rows }) =>
          rows.map(({ check, code, path, why }) => ({ check, code, digest, path, why })),
        ),
        RefusedRecord: records.flatMap((record) =>
          record.kind === "kept-apart"
            ? [{ identifier: record.identifier, line: record.line, source, store }]
            : [],
        ),
        Subject: checked.map(({ digest, grade, ran, rows, test }) => ({
          digest,
          gated: Option.isSome(grade) ? 1n : 0n,
          ran: BigInt(ran.length),
          refusals: BigInt(rows.length),
          registry: registryVersion,
          test,
        })),
        SubjectGate: checked.flatMap(({ digest, grade }) =>
          Option.match(grade, {
            onNone: () => [],
            onSome: (declared) => [{ digest, grade: declared }],
          }),
        ),
      },
      kind: "admitted",
    } satisfies LoadedPage;
  });
