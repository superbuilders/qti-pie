/**
 * Alpha's checks of a stored test, the closed registry the check ETL runs: each check one law of
 * one home, run over one subject, a test as its store holds it, and each refusal one row. A check
 * is the law's, never a second statement of it: `test-part-modes` is
 * `#plate/alpha/test-part-modes.ts`'s; `record-no-custom-keys` is `#plate/alpha/record-keys.ts`'s,
 * run on every record (no navigation marker, notepad, resume or toolsEnabled key: BACK-BUTTON's
 * contract, amendment of 2026-12-01 03:1xZ); the two gate checks are
 * `#plate/alpha/mastery-gate.ts`'s, run only on a subject its host declares a gate; and
 * `record-readable` is the check ETL's own, run at its boundary on every record before any other: a
 * record whose metadata is no JSON object, one of whose custom keys holds a text with U+0000 (which
 * no row's why can quote: no PostgreSQL text holds it), or whose document crust cannot read, is
 * refused there ({@link recordReadableRowOf}), and no other check runs on it.
 *
 * A subject is what the ETL loads for one stored test: its identifier, its test document parsed by
 * crust, its store record's custom keys as stored (in its metadata and among its own fields), and
 * the gate it is declared, if any. Each row names its check, the refusal's code (each check's
 * closed set, {@link checkCodes}), where (a path inside the subject: `qti-test-part[p]`,
 * `qti-test-part[p]/item-ref[i]`, `qti-test-part[p]/section[j]`, `qti-test-part[p]/section-ref[k]`,
 * `metadata.<key>` or `record.<key>`; a part's place from 0 among the test's parts, an item
 * reference's or a section's from 0 among its part's of its kind, through its sections, in document
 * order) and why, in words; within a subject a row is keyed by its check, its code and its path.
 * What ran is {@link checksRunOn}: a subject passes a check it ran with no row of it, which the ETL
 * tells from a check that never ran on it.
 *
 * **Why a leaf.** It imports three other leaves and crust's tree as a type, so the ETL, metis's
 * admission or AlphaTest import it from its path with none of plate's dependencies installed.
 *
 * @module
 */
import type { Element } from "@qti-pie/crust/tree.ts";
import type { Gate, GateRefusal, NearerScope } from "#plate/alpha/mastery-gate.ts";
import {
  gateAllowReviewCodes,
  gateAllowReviewRefusalsOf,
  gatePartModes,
  gatePartModesCodes,
  gatePartModesRefusalsOf,
} from "#plate/alpha/mastery-gate.ts";
import type {
  CustomKeyPlace,
  CustomRecordKey,
  RecordCustomKeys,
  StoredValue,
} from "#plate/alpha/record-keys.ts";
import { customKeysPresentOf } from "#plate/alpha/record-keys.ts";
import type { TestPartModesRefusal } from "#plate/alpha/test-part-modes.ts";
import { testPartModesOf, testPartModesRefusalCodes } from "#plate/alpha/test-part-modes.ts";

/**
 * Every code of `record-readable`: a custom key holding a text with U+0000, a document crust cannot
 * read, and metadata that is no JSON object.
 */
export const recordReadableCodes = [
  "custom-key-holds-nul",
  "document-unreadable",
  "metadata-not-object",
] as const;

/**
 * Why a record is unreadable, as the ETL's boundary found it.
 */
export type Unreadable =
  | {
      readonly code: "custom-key-holds-nul";
      readonly key: CustomRecordKey;
      readonly place: CustomKeyPlace;
    }
  | { readonly code: "document-unreadable"; readonly reason: string }
  | { readonly code: "metadata-not-object"; readonly json: string };

/**
 * Every check's closed set of codes, the registry itself: its keys are the checks ({@link checkIds}
 * gives the order a subject's rows are written in).
 */
export const checkCodes = {
  "gate-allow-review": gateAllowReviewCodes,
  "gate-part-modes": gatePartModesCodes,
  "record-no-custom-keys": ["custom-key-present"],
  "record-readable": recordReadableCodes,
  "test-part-modes": testPartModesRefusalCodes,
} as const;

/**
 * A check of the registry.
 */
export type CheckId = keyof typeof checkCodes;

/**
 * Whether a tuple of checks names one check twice.
 */
type Repeats<Ids extends readonly CheckId[]> = Ids extends readonly [
  infer Head extends CheckId,
  ...infer Rest extends readonly CheckId[],
]
  ? Head extends Rest[number]
    ? true
    : Repeats<Rest>
  : false;

/**
 * A tuple of checks that names every check of the registry, each once, which the type refuses
 * otherwise.
 */
const everyCheck = <const Ids extends readonly CheckId[]>(
  ids: Ids &
    ([Exclude<CheckId, Ids[number]>] extends [never] ? unknown : never) &
    (Repeats<Ids> extends true ? never : unknown),
): Ids => ids;

/**
 * Every check, in the registry's order, each once.
 */
export const checkIds = everyCheck([
  "record-readable",
  "test-part-modes",
  "record-no-custom-keys",
  "gate-part-modes",
  "gate-allow-review",
]);

/**
 * A stored test as the check ETL loads it.
 */
export interface CheckSubject {
  /**
   * The gate its host declares it, `undefined` where it is none.
   */
  readonly gate: Gate | undefined;
  /**
   * Its store record's custom keys, at each place, each value as stored.
   */
  readonly keys: RecordCustomKeys;
  /**
   * Its test document's root, parsed by crust.
   */
  readonly root: Element;
  /**
   * Its identifier in the store.
   */
  readonly test: string;
}

/**
 * One refusal of one check of a subject, its code one of its check's.
 */
export type CheckRow = {
  readonly [Check in CheckId]: {
    readonly check: Check;
    readonly code: (typeof checkCodes)[Check][number];
    readonly path: string;
    readonly test: string;
    readonly why: string;
  };
}[CheckId];

/**
 * An attribute's value as words: as written, quoted, or named absent.
 */
const writtenAs = (value: string | undefined): string =>
  value === undefined ? "absent" : `"${value}"`;

/**
 * A stored value as words: a string quoted, any other JSON value as its JSON text, or named absent.
 */
const storedAs = (stored: StoredValue): string => {
  switch (stored.kind) {
    case "absent": {
      return "absent";
    }
    case "json": {
      return `the JSON value ${stored.json}`;
    }
    case "text": {
      return `"${stored.text}"`;
    }
  }
};

/**
 * A part's path.
 */
const partPath = (position: number): string => `qti-test-part[${position}]`;

/**
 * A path of a part, or of a section or item reference inside it.
 */
const scopePath = (position: number, scope: NearerScope | undefined): string =>
  scope === undefined ? partPath(position) : `${partPath(position)}/${scope.kind}[${scope.index}]`;

/**
 * A row of Alpha's test-part law.
 */
const partModesRow = (test: string, refusal: TestPartModesRefusal): CheckRow => {
  switch (refusal.code) {
    case "not-an-assessment-test": {
      return {
        check: "test-part-modes",
        code: refusal.code,
        path: "",
        test,
        why: `the root is ${refusal.root}, no qti-assessment-test`,
      };
    }
    case "test-part-missing": {
      return {
        check: "test-part-modes",
        code: refusal.code,
        path: "",
        test,
        why: "the test has no qti-test-part",
      };
    }
    case "navigation-mode-missing": {
      return {
        check: "test-part-modes",
        code: refusal.code,
        path: partPath(refusal.position),
        test,
        why: "the part states no navigation-mode",
      };
    }
    case "submission-mode-missing": {
      return {
        check: "test-part-modes",
        code: refusal.code,
        path: partPath(refusal.position),
        test,
        why: "the part states no submission-mode",
      };
    }
    case "modes-outside-subset": {
      return {
        check: "test-part-modes",
        code: refusal.code,
        path: partPath(refusal.position),
        test,
        why: `navigation-mode ${writtenAs(refusal.navigationMode)} with submission-mode ${writtenAs(refusal.submissionMode)} is neither linear with individual nor nonlinear with simultaneous`,
      };
    }
  }
};

/**
 * A row of a gate's rules.
 */
const gateRow = (test: string, refusal: GateRefusal): CheckRow => {
  switch (refusal.code) {
    case "modes-not-normal": {
      return {
        check: refusal.rule,
        code: refusal.code,
        path: partPath(refusal.position),
        test,
        why: `a gate is a normal test, every part navigation-mode "${gatePartModes.navigationMode}" with submission-mode "${gatePartModes.submissionMode}"; the part states "${refusal.modes.navigationMode}" with "${refusal.modes.submissionMode}"`,
      };
    }
    case "review-denied": {
      return {
        check: refusal.rule,
        code: refusal.code,
        path: partPath(refusal.position),
        test,
        why: `a gate is a normal test, every item reviewable: the part's own qti-item-session-control states allow-review "${refusal.written}", which is false`,
      };
    }
    case "review-not-boolean": {
      return {
        check: refusal.rule,
        code: refusal.code,
        path: scopePath(refusal.position, refusal.scope),
        test,
        why: `allow-review "${refusal.written}" is no xs:boolean (true, false, 1 or 0)`,
      };
    }
    case "review-scope-disagrees": {
      return {
        check: refusal.rule,
        code: refusal.code,
        path: scopePath(refusal.position, refusal.scope),
        test,
        why: `the ${refusal.scope.kind} ${writtenAs(refusal.scope.identifier)} states allow-review "${refusal.written}", which differs from its part's ${String(refusal.partValue)}`,
      };
    }
    case "part-without-items": {
      return {
        check: refusal.rule,
        code: refusal.code,
        path: partPath(refusal.position),
        test,
        why: "the part reaches no qti-assessment-item-ref, so no item's review can be held",
      };
    }
    case "section-ref-unresolved": {
      return {
        check: refusal.rule,
        code: refusal.code,
        path: `${partPath(refusal.position)}/section-ref[${refusal.index}]`,
        test,
        why: `the part reaches items through qti-assessment-section-ref ${writtenAs(refusal.href)}, which this document does not hold`,
      };
    }
  }
};

/**
 * The custom-keys law's rows, every record's: one for each custom key it stores, where it stands
 * (`#plate/alpha/record-keys.ts`), whatever its value.
 */
export const customKeyRowsOf = (test: string, keys: RecordCustomKeys): readonly CheckRow[] =>
  customKeysPresentOf(keys).map(({ key, place, stored }) => ({
    check: "record-no-custom-keys",
    code: "custom-key-present",
    path: `${place}.${key}`,
    test,
    why: `the record's ${place === "metadata" ? "metadata" : "own field"} ${key} is ${storedAs(stored)}: a test record carries no custom key; navigation is each part's QTI modes, the scratchpad the sitting's Access for All PNP, and the same-day rule the sitting's administration rule`,
  }));

/**
 * One check run on a subject: its id, and its rows, computed when asked.
 */
interface Run {
  readonly check: CheckId;
  readonly rows: () => readonly CheckRow[];
}

/**
 * Every check run on a subject, in the registry's order, the one statement of what runs:
 * `record-readable`, which a subject passes by construction, since the ETL builds one only of a
 * record its boundary read; the test-part law and the custom-keys law on every subject, and the
 * gate's two rules on a subject declared a gate.
 */
const runsOf = ({ gate, keys, root, test }: CheckSubject): readonly Run[] => [
  { check: "record-readable", rows: () => [] },
  {
    check: "test-part-modes",
    rows: () => {
      const modes = testPartModesOf(root);

      return modes.admitted ? [] : modes.refusals.map((refusal) => partModesRow(test, refusal));
    },
  },
  { check: "record-no-custom-keys", rows: () => customKeyRowsOf(test, keys) },
  ...(gate === undefined
    ? []
    : [
        {
          check: "gate-part-modes",
          rows: () => gatePartModesRefusalsOf(root).map((refusal) => gateRow(test, refusal)),
        } as const,
        {
          check: "gate-allow-review",
          rows: () => gateAllowReviewRefusalsOf(root).map((refusal) => gateRow(test, refusal)),
        } as const,
      ]),
];

/**
 * Every check run on a subject, in the registry's order.
 */
export const checksRunOn = (subject: CheckSubject): readonly CheckId[] =>
  runsOf(subject).map(({ check }) => check);

/**
 * Every row of every check {@link checksRunOn} names, in the registry's order. No row: the subject
 * passes every check run on it.
 */
export const checkRowsOf = (subject: CheckSubject): readonly CheckRow[] =>
  runsOf(subject).flatMap(({ rows }) => rows());

/**
 * The row of `record-readable` for a record its ETL's boundary refused: at the custom key whose
 * text holds U+0000 (its place and key, as `record-no-custom-keys` writes them), at the document's
 * whole (path empty), or at the metadata.
 */
export const recordReadableRowOf = (test: string, unreadable: Unreadable): CheckRow => {
  switch (unreadable.code) {
    case "custom-key-holds-nul": {
      return {
        check: "record-readable",
        code: unreadable.code,
        path: `${unreadable.place}.${unreadable.key}`,
        test,
        why: `the record's ${unreadable.place === "metadata" ? "metadata" : "own field"} ${unreadable.key} is a text holding U+0000, which no stored text holds; remove the character from the record`,
      };
    }
    case "document-unreadable": {
      return {
        check: "record-readable",
        code: unreadable.code,
        path: "",
        test,
        why: `crust cannot read the document: ${unreadable.reason}`,
      };
    }
    case "metadata-not-object": {
      return {
        check: "record-readable",
        code: unreadable.code,
        path: "metadata",
        test,
        why: `the record's metadata is ${unreadable.json}, no JSON object`,
      };
    }
  }
};
