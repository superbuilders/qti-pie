/**
 * Alpha's law of a stored test record's metadata: it carries none of the custom keys that once
 * stood in for QTI (BACK-BUTTON's contract, amendment of 2026-12-01 03:1xZ, the owner's binding
 * rulings, a hard cutover in AlphaTest and metis). Every fact those keys held has its home
 * elsewhere, so a reader that still finds one is reading a second representation:
 *
 * - `navigation`, the navigation marker: navigation and submission are each part's `navigation-mode`
 *   and `submission-mode` in the test's QTI (`#plate/alpha/test-part-modes.ts`).
 * - `notepad` and `toolsEnabled`: the scratchpad is the sitting's QTI Access for All PNP, shown
 *   unless its prohibit-set holds `note-taking-on-screen` (QTI Implementation Guide §5.2.10,
 *   §5.3.3).
 * - `resume`: the same-day rule is an administration rule on the gate's assignment or sitting record,
 *   never the test's.
 *
 * QTI 3.0.1's `qti-assessment-test` admits no `qti-metadata`, so these keys can only be the store
 * record's; the law reads the whole record beside the document, its `metadata` object and its own
 * fields, and refuses each key where it stands. A key is present when the record stores it,
 * whatever its value.
 *
 * **Why a leaf.** It imports nothing, so a host outside qti-pie imports it from its path with none
 * of plate's dependencies installed.
 *
 * @module
 */

/**
 * Every custom key a test record must not carry, in the order a record is checked.
 */
export const customRecordKeys = ["navigation", "notepad", "resume", "toolsEnabled"] as const;

/**
 * A key of {@link customRecordKeys}.
 */
export type CustomRecordKey = (typeof customRecordKeys)[number];

/**
 * A value of a store record's metadata as stored, which its reader admits once: absent, a string,
 * or any other JSON value, kept as its JSON text.
 */
export type StoredValue =
  | { readonly kind: "absent" }
  | { readonly kind: "json"; readonly json: string }
  | { readonly kind: "text"; readonly text: string };

/**
 * Where on a stored test record a custom key can stand: inside its `metadata` object, or as a
 * field of the record itself (AlphaTest's records carry `toolsEnabled` there).
 */
export const customKeyPlaces = ["metadata", "record"] as const;

/**
 * A place of {@link customKeyPlaces}.
 */
export type CustomKeyPlace = (typeof customKeyPlaces)[number];

/**
 * The record's custom keys the law reads, at each place, each as stored.
 */
export type RecordCustomKeys = Readonly<
  Record<CustomKeyPlace, Readonly<Record<CustomRecordKey, StoredValue>>>
>;

/**
 * A custom key the record stores, where it stands and its value as stored.
 */
export interface CustomKeyPresent {
  readonly key: CustomRecordKey;
  readonly place: CustomKeyPlace;
  readonly stored: Exclude<StoredValue, { readonly kind: "absent" }>;
}

/**
 * Every custom key the record stores, at either place, in {@link customKeyPlaces}' then
 * {@link customRecordKeys}' order. None: the record holds to the law.
 */
export const customKeysPresentOf = (keys: RecordCustomKeys): readonly CustomKeyPresent[] =>
  customKeyPlaces.flatMap((place) =>
    customRecordKeys.flatMap((key) => {
      const stored = keys[place][key];

      return stored.kind === "absent" ? [] : [{ key, place, stored }];
    }),
  );
