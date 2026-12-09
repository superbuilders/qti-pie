/**
 * The one way a test builds the record it shows an item by: {@link recordOf}, a literal record of
 * the values the test states, as the QTI database returns a record. Plate runs no processing and
 * derives no initial value, so the helper fills nothing by QTI's rules: no 0 for a numeric single,
 * no declared default, only the test's own values and empty maps. {@link takenRecord} builds
 * through it the record a corpus item begins with, as the database's take gives it: plate's
 * feedback tests and specimen's UI suite show a corpus item by it.
 *
 * Test support, outside the core: nothing under `src/index.ts`'s closure imports it. Specimen's UI
 * suite reads it through `@qti-pie/plate/test/records`, as it reads `./test/admitted`.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { Effect, Exit, Option } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import {
  compileItem,
  noRubrics,
  declaredAs,
  orDeclared,
  processingSeed,
  startOf,
  takeItem,
} from "@qti-pie/processing";
import type { CompiledItem, Take } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import type { ItemRecord } from "#plate/model/record.ts";

/**
 * The values a test states of a record: whether response processing has run in the attempt it
 * shows, and each map of values by variable.
 */
export type RecordValues = Partial<
  Pick<ItemRecord, "attempt" | "correct" | "defaults" | "outcomes" | "responses" | "templates">
>;

/**
 * Build a record from the values a test states: `attempt` `none` and every map empty unless the
 * test gives it.
 *
 * @param values The values.
 * @returns The record.
 */
export const recordOf = (values: RecordValues): ItemRecord => ({
  attempt: "none",
  correct: {},
  defaults: {},
  outcomes: {},
  responses: {},
  templates: {},
  ...values,
});

/**
 * Give a document's digest: the SHA-256 of its bytes, in hex, which keys its compiled program as
 * the database keys a stored document's.
 *
 * @param bytes The document's bytes.
 * @returns The digest.
 */
const documentDigest = (bytes: Uint8Array): string =>
  createHash("sha256").update(bytes).digest("hex");

/**
 * The decision seed a corpus item is taken under: any seed gives a record the database's take could
 * give, and one fixed seed gives the same record on every run.
 */
const takeSeed = "take";

/**
 * Give the record an item begins with at one take, as the database's take returns it: what template
 * processing set, every response at its start (`orDeclared`) and every outcome at its (`startOf`),
 * as ledger's `begunOf` reads them.
 *
 * @param item The compiled item.
 * @param take The take.
 * @returns The record, attempt `none`.
 */
const begunRecordOf = (item: CompiledItem, take: Take): ItemRecord =>
  recordOf({
    correct: Object.fromEntries(take.correct),
    defaults: Object.fromEntries(take.defaults),
    outcomes: Object.fromEntries(
      declaredAs(item.declarations, "outcome").map((declaration) => [
        declaration.identifier,
        startOf(declaration, take.defaults),
      ]),
    ),
    responses: Object.fromEntries(
      declaredAs(item.declarations, "response").map((declaration) => [
        declaration.identifier,
        orDeclared(take.defaults, declaration),
      ]),
    ),
    templates: Object.fromEntries(take.templates),
  });

/**
 * Give the record an item document begins with, as the database's take gives it: the document read
 * by crust, numbered as a stored document's nodes are, compiled by `@qti-pie/processing` and taken
 * under {@link takeSeed}. A document that is no item processing compiles, an item that declares a
 * `file` variable (outside the delivered scope, so no record plate shows holds one), and a take
 * whose template processing fails give none.
 *
 * @param bytes The document's bytes.
 * @returns The record, or none for a document that gives none.
 */
export const takenRecord = (bytes: Uint8Array): Option.Option<ItemRecord> => {
  const read = Effect.runSyncExit(readXml(bytes));
  if (Exit.isFailure(read)) {
    return Option.none();
  }

  const compiled = compileItem(
    numbered(read.value.root),
    { sha256: documentDigest(bytes) },
    noRubrics,
  );
  if (!compiled.ok) {
    return Option.none();
  }

  const item = compiled.value;
  if ([...item.declarations.values()].some(({ type }) => "base" in type && type.base === "file")) {
    return Option.none();
  }

  const take = takeItem(
    item,
    processingSeed(takeSeed, "corpus", item.identifier),
    new Map(),
    new Map(),
  );

  return "failure" in take ? Option.none() : Option.some(begunRecordOf(item, take));
};
