/**
 * Alpha's checks of a stored test, the closed registry the check ETL runs: each check one law of
 * one home, run over one subject, a test as its store holds it, and each refusal one row. A check
 * is the law's, never a second statement of it: `test-part-modes` is
 * `#plate/alpha/test-part-modes.ts`'s; `record-navigation-marker` holds every record to the absence
 * of the deleted navigation marker (BACK-BUTTON's contract, rule 1: no reader takes navigation from
 * anything but a part's modes); and the three gate checks are `#plate/alpha/mastery-gate.ts`'s, run
 * only on a subject its host declares a gate.
 *
 * A subject is what the ETL loads for one stored test: its identifier, its test document parsed by
 * crust, its store record's metadata as stored, and the gate it is declared, if any. Each row names
 * its check, the refusal's code (each check's closed set, {@link checkCodes}), where (a path inside
 * the subject: `qti-test-part[p]`, `qti-test-part[p]/item-ref[i]`, `qti-test-part[p]/section[j]`,
 * `qti-test-part[p]/section-ref[k]` or `metadata.<key>`; a part's place from 0 among the test's
 * parts, an item reference's or a section's from 0 among its part's of its kind, through its
 * sections, in document order) and why, in words; within a subject a row is keyed by its check, its
 * code and its path. What ran is {@link checksRunOn}: a subject passes a check it ran with no row
 * of it, which the ETL tells from a check that never ran on it.
 *
 * **Why a leaf.** It imports two other leaves and crust's tree as a type, so the ETL, metis's
 * admission or AlphaTest import it from its path with none of plate's dependencies installed.
 *
 * @module
 */
import type { Element } from "@qti-pie/crust/tree.ts";
import type {
  Gate,
  GateRefusal,
  NearerScope,
  RecordMetadata,
  StoredValue,
} from "#plate/alpha/mastery-gate.ts";
import {
  gateAllowReviewCodes,
  gatePartModesCodes,
  gateAllowReviewRefusalsOf,
  gatePartModesRefusalsOf,
  gateRecordCodes,
  gateRecordRefusalsOf,
} from "#plate/alpha/mastery-gate.ts";
import type { TestPartModesRefusal } from "#plate/alpha/test-part-modes.ts";
import { testPartModesOf, testPartModesRefusalCodes } from "#plate/alpha/test-part-modes.ts";

/**
 * Every check's closed set of codes, the registry itself: its keys are the checks ({@link checkIds}
 * gives the order a subject's rows are written in).
 */
export const checkCodes = {
  "gate-allow-review": gateAllowReviewCodes,
  "gate-part-modes": gatePartModesCodes,
  "gate-record-metadata": gateRecordCodes,
  "record-navigation-marker": ["marker-present"],
  "test-part-modes": testPartModesRefusalCodes,
} as const;

/**
 * A check of the registry.
 */
export type CheckId = keyof typeof checkCodes;

/**
 * A tuple of checks that names every check of the registry, which the type refuses otherwise.
 */
const everyCheck = <const Ids extends readonly CheckId[]>(
  ids: Ids & ([Exclude<CheckId, Ids[number]>] extends [never] ? unknown : never),
): Ids => ids;

/**
 * Every check, in the registry's order, each once.
 */
export const checkIds = everyCheck([
  "test-part-modes",
  "record-navigation-marker",
  "gate-part-modes",
  "gate-allow-review",
  "gate-record-metadata",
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
   * Its store record's metadata the checks read, each value as stored.
   */
  readonly metadata: RecordMetadata;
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
    case "modes-not-grade": {
      return {
        check: refusal.rule,
        code: refusal.code,
        path: partPath(refusal.position),
        test,
        why: `the gate's grade serves navigation-mode "${refusal.expected.navigationMode}" with submission-mode "${refusal.expected.submissionMode}"; the part states "${refusal.modes.navigationMode}" with "${refusal.modes.submissionMode}"`,
      };
    }
    case "review-allowed": {
      return {
        check: refusal.rule,
        code: refusal.code,
        path: partPath(refusal.position),
        test,
        why:
          refusal.written === undefined
            ? "Alpha's subset requires the part's own qti-item-session-control to state allow-review false; it states none"
            : `Alpha's subset requires the part's own qti-item-session-control to state allow-review false; it states "${refusal.written}", which is true`,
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
    case "record-setting-undeclared": {
      return {
        check: refusal.rule,
        code: refusal.code,
        path: `metadata.${refusal.key}`,
        test,
        why: `the record's metadata ${refusal.key} is ${storedAs(refusal.stored)}, not "${refusal.expected}"`,
      };
    }
  }
};

/**
 * The navigation marker's law, every record's: its metadata holds no `navigation` key, the marker
 * BACK-BUTTON's contract deletes (rule 1), so no reader takes navigation from anything but a
 * part's modes. A row where the key is stored, whatever its value.
 */
export const navigationMarkerRowsOf = (
  test: string,
  metadata: RecordMetadata,
): readonly CheckRow[] =>
  metadata.navigation.kind === "absent"
    ? []
    : [
        {
          check: "record-navigation-marker",
          code: "marker-present",
          path: "metadata.navigation",
          test,
          why: `the record's metadata navigation is ${storedAs(metadata.navigation)}: the navigation marker is deleted, and navigation is read from each part's modes alone`,
        },
      ];

/**
 * One check run on a subject: its id, and its rows, computed when asked.
 */
interface Run {
  readonly check: CheckId;
  readonly rows: () => readonly CheckRow[];
}

/**
 * Every check run on a subject, in the registry's order, the one statement of what runs: the
 * test-part law and the marker's law on every subject, and the gate's three rules on a subject
 * declared a gate.
 */
const runsOf = ({ gate, metadata, root, test }: CheckSubject): readonly Run[] => [
  {
    check: "test-part-modes",
    rows: () => {
      const modes = testPartModesOf(root);

      return modes.admitted ? [] : modes.refusals.map((refusal) => partModesRow(test, refusal));
    },
  },
  { check: "record-navigation-marker", rows: () => navigationMarkerRowsOf(test, metadata) },
  ...(gate === undefined
    ? []
    : [
        {
          check: "gate-part-modes",
          rows: () => gatePartModesRefusalsOf(gate, root).map((refusal) => gateRow(test, refusal)),
        } as const,
        {
          check: "gate-allow-review",
          rows: () => gateAllowReviewRefusalsOf(root).map((refusal) => gateRow(test, refusal)),
        } as const,
        {
          check: "gate-record-metadata",
          rows: () => gateRecordRefusalsOf(metadata).map((refusal) => gateRow(test, refusal)),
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
