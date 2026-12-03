/**
 * A pull, admitted: the pure steps between a host's read of a content store and the Checks level's
 * three writes. {@link pullOf} gives a pull's open fact, stating what it is; {@link loadOf} gives
 * one page's facts, its records checked; {@link closeOf} gives its done fact, stating the tests and
 * records kept apart its pages held. None reads a file or
 * the database, and each refuses, as data, what no row can hold.
 *
 * A record the boundary cannot read is no refusal of its page. One whose document crust cannot
 * read, or whose metadata is no JSON object, is its subject refused by `record-readable` (plate's
 * `recordReadableRowOf`) with a named reason, and no other check runs on it. One whose identifier
 * the test column cannot hold (`#checks/identifier.ts`) is no subject: the page keeps it apart, a
 * `RefusedRecord` of its place in the pull and its identifier as written, whose SHA-256 and why the
 * database computes. An identifier holding U+0000, which no PostgreSQL text holds, or a lone UTF-16
 * surrogate, which no Unicode text holds, refuses its page, as data, naming its line.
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
 * readMetadataOf: its keys of `recordMetadataKeys`, absent keys left out; the whole value where it
 * is no object) and the declared gate's grade, empty for none. The length prefix makes the encoding
 * injective: no two field lists frame to the same bytes.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type { CheckId, CheckRow } from "@qti-pie/plate/alpha/checks";
import type { GateGrade } from "@qti-pie/plate/alpha/mastery-gate";
import { regex } from "arkregex";
import { Effect, Option, Schema } from "effect";
import type { RecordRead } from "#checks/check.ts";
import {
  checkedOf,
  declaredGradeOf,
  identifierRefusalOf,
  readKeysOf,
  utf8,
} from "#checks/check.ts";
import { storePattern } from "#checks/identifier.ts";
import { framed } from "#checks/framing.ts";
import { rulesDigest } from "#checks/registry.generated.ts";

/**
 * A pull's name: its store and the instant its source was read, microseconds since the Unix epoch,
 * the host's own fact.
 */
export interface PullName {
  readonly source: bigint;
  readonly store: string;
}

/**
 * What a pull is: its name, and a reading of the whole store, a reading of a declared subset of
 * it, or a plan of it.
 */
export interface PullStatement extends PullName {
  readonly kind: "plan" | "subset-reading" | "whole-reading";
}

/**
 * A record as the host read it: its place in the pull (from 0), its identifier, its test document
 * as stored, and its record's metadata, absent where the record holds none.
 */
export interface PageRecord extends RecordRead {
  readonly line: bigint;
}

/**
 * A gate the host's publish record declares: its test, and its grade, metis's name or the store's
 * code for it.
 */
export interface PageGate {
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
 * A pull's name, statement or page refused, as data: nothing of it is written.
 */
export type PullRefusal =
  | { readonly code: "count-negative"; readonly count: bigint }
  | { readonly code: "duplicate-gate"; readonly test: string }
  | { readonly code: "duplicate-line"; readonly line: bigint }
  | { readonly code: "duplicate-test"; readonly test: string }
  | { readonly code: "gate-grade-unknown"; readonly grade: string; readonly test: string }
  | { readonly code: "gate-without-test"; readonly test: string }
  | { readonly code: "identifier-holds-nul"; readonly line: bigint }
  | { readonly code: "identifier-not-unicode"; readonly line: bigint }
  | { readonly code: "line-negative"; readonly line: bigint }
  | { readonly code: "source-negative"; readonly source: bigint }
  | { readonly code: "store-unadmitted"; readonly store: string };

/**
 * The facts of one `loadPullPage` call, as the loader's ChangeSet takes them.
 */
export interface PageFacts {
  readonly PullTest: readonly {
    readonly digest: g.Sha256;
    readonly registry: g.Sha256;
    readonly source: bigint;
    readonly store: string;
    readonly test: string;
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
    readonly registry: g.Sha256;
    readonly test: string;
  }[];
  readonly SubjectGate: readonly { readonly digest: g.Sha256; readonly grade: GateGrade }[];
}

/**
 * Facts admitted, or refused with every reason.
 */
export type Admitted<Facts> =
  | { readonly facts: Facts; readonly kind: "admitted" }
  | { readonly kind: "refused"; readonly reasons: readonly PullRefusal[] };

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
  record: Pick<PageRecord, "document" | "fields" | "metadata" | "test">,
  grade: Option.Option<GateGrade>,
): readonly Uint8Array[] => [
  version,
  utf8(record.test),
  Schema.is(Schema.String)(record.document) ? utf8(record.document) : record.document,
  utf8(readKeysOf(record)),
  utf8(Option.getOrElse(grade, () => "")),
];

/**
 * A subject's digest: its fields framed, hashed.
 */
export const subjectDigestOf = (
  version: g.Sha256,
  record: Pick<PageRecord, "document" | "fields" | "metadata" | "test">,
  grade: Option.Option<GateGrade>,
): g.Sha256 => g.Sha256.ofBytes(framed(subjectFieldsOf(version, record, grade)));

/**
 * Each value of a list met more than once, once each.
 */
const repeatedOf = <Value>(values: readonly Value[]): readonly Value[] => [
  ...new Set(values.filter((value, index) => values.indexOf(value) !== index)),
];

/**
 * Why a pull's name is refused.
 */
const nameRefusalsOf = ({ source, store }: PullName): readonly PullRefusal[] => [
  ...(admittedStore.test(store) ? [] : [{ code: "store-unadmitted", store } as const]),
  ...(source < 0n ? [{ code: "source-negative", source } as const] : []),
];

/**
 * A pull's open fact: what it states, the registry this build runs among it; or its name refused.
 */
export const pullOf = (
  statement: PullStatement,
): Admitted<{
  readonly Pull: readonly (PullStatement & { readonly registry: g.Sha256 })[];
}> => {
  const reasons = nameRefusalsOf(statement);

  return reasons.length > 0
    ? { kind: "refused", reasons }
    : {
        facts: {
          Pull: [
            {
              kind: statement.kind,
              registry: registryVersion,
              source: statement.source,
              store: statement.store,
            },
          ],
        },
        kind: "admitted",
      };
};

/**
 * What a pull's pages held, as the host counted them while it loaded them: its tests and its
 * records kept apart. The level holds a close to them (`CheckPulls`).
 */
export interface PullCounts {
  readonly refused: bigint;
  readonly tests: bigint;
}

/**
 * A pull's done fact, stating its counts; or its name or a count refused.
 */
export const closeOf = (
  name: PullName,
  counts: PullCounts,
): Admitted<{ readonly PullDone: readonly (PullCounts & PullName)[] }> => {
  const reasons: readonly PullRefusal[] = [
    ...nameRefusalsOf(name),
    ...(counts.tests < 0n ? [{ code: "count-negative", count: counts.tests } as const] : []),
    ...(counts.refused < 0n ? [{ code: "count-negative", count: counts.refused } as const] : []),
  ];

  return reasons.length > 0
    ? { kind: "refused", reasons }
    : {
        facts: {
          PullDone: [
            {
              refused: counts.refused,
              source: name.source,
              store: name.store,
              tests: counts.tests,
            },
          ],
        },
        kind: "admitted",
      };
};

/**
 * Why a page is refused before any record is checked.
 */
const pageRefusalsOf = (page: Page): readonly PullRefusal[] => {
  const tests = new Set(page.records.map(({ test }) => test));

  return [
    ...nameRefusalsOf(page.pull),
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
    ...repeatedOf(page.records.map(({ test }) => test)).map(
      (test) => ({ code: "duplicate-test", test }) as const,
    ),
    ...repeatedOf(page.gates.map(({ test }) => test)).map(
      (test) => ({ code: "duplicate-gate", test }) as const,
    ),
    ...page.gates.flatMap(({ grade, test }) => [
      ...(tests.has(test) ? [] : [{ code: "gate-without-test", test } as const]),
      ...(declaredGradeOf(grade) === undefined
        ? [{ code: "gate-grade-unknown", grade, test } as const]
        : []),
    ]),
  ];
};

/**
 * One page's facts, or the page refused with every reason (see the module's words).
 */
export const loadOf = (page: Page) =>
  Effect.gen(function* admitPage() {
    const reasons = pageRefusalsOf(page);

    if (reasons.length > 0) {
      return { kind: "refused", reasons } satisfies Admitted<PageFacts>;
    }

    const { source, store } = page.pull;
    const grades = new Map(
      page.gates.flatMap(({ grade, test }) => {
        const declared = declaredGradeOf(grade);

        return declared === undefined ? [] : [[test, declared] as const];
      }),
    );
    const kept = page.records.flatMap((record) => {
      const reason = identifierRefusalOf(record.test);

      return reason === undefined
        ? []
        : [{ identifier: record.test, line: record.line, source, store }];
    });
    const checked = yield* Effect.forEach(
      page.records.filter(({ test }) => identifierRefusalOf(test) === undefined),
      (record) => {
        const grade = Option.fromUndefinedOr(grades.get(record.test));

        return Effect.map(checkedOf(record, grade), ({ ran, rows }) => ({
          facts: {
            digest: subjectDigestOf(registryVersion, record, grade),
            ran,
            rows,
            test: record.test,
          },
          grade,
        }));
      },
    );

    return {
      facts: {
        PullTest: checked.map(({ facts: { digest, test } }) => ({
          digest,
          registry: registryVersion,
          source,
          store,
          test,
        })),
        Ran: checked.flatMap(({ facts: { digest, ran } }) =>
          ran.map((check) => ({ check, digest })),
        ),
        Refusal: checked.flatMap(({ facts: { digest, rows } }) =>
          rows.map(({ check, code, path, why }) => ({ check, code, digest, path, why })),
        ),
        RefusedRecord: kept,
        Subject: checked.map(({ facts: { digest, test } }) => ({
          digest,
          registry: registryVersion,
          test,
        })),
        SubjectGate: checked.flatMap(({ facts: { digest }, grade }) =>
          Option.match(grade, {
            onNone: () => [],
            onSome: (declared) => [{ digest, grade: declared }],
          }),
        ),
      },
      kind: "admitted",
    } satisfies Admitted<PageFacts>;
  });
