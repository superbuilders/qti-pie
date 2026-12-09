/**
 * What `<Rubric>` refuses. As `<Item>` does (`#plate/ui/item/errors.ts`), it throws each refusal
 * before it renders any of the rubric: the host's nearest error boundary shows it, and no page
 * holds part of a rubric. Each is a tagged error whose message names the cause and the repair, and
 * none names the test's content beyond its identifier and location. A broken instance token is
 * the host's to refuse, where `parseInstance` reads it.
 *
 * @module
 */
import { Data } from "effect";
import type { TestStructure } from "#plate/model/item.ts";
import type { Refusal } from "#plate/speech/qc.ts";

/**
 * Name a structure of a test as a message does.
 *
 * @param structure The structure.
 * @returns Its words.
 */
const structureText = (structure: TestStructure): string =>
  structure.kind === "test"
    ? "the test itself"
    : `its part ${JSON.stringify(structure.identifier)}`;

/**
 * A structure the host named holds no rubric block whose `view` names the candidate, or is no part
 * of the test: a developer error, since the accepted test lists every structure that holds one
 * (`AcceptedTest`'s `test.rubrics`), so the host renders `<Rubric>` only for one of those.
 */
export class RubricMissing extends Data.TaggedError("RubricMissing")<{
  /**
   * The test's location, its path from the package root as the host named it.
   */
  readonly document: string;
  readonly structure: TestStructure;
  /**
   * The test's identifier.
   */
  readonly test: string;
}> {
  /**
   * The test, the structure, and the repair.
   */
  override get message(): string {
    return `Test ${JSON.stringify(this.test)} at ${JSON.stringify(this.document)} holds no rubric block for the candidate in ${structureText(this.structure)}, so <Rubric> rendered nothing. Render <Rubric> only for a structure the accepted test's test.rubrics lists.`;
  }
}

/**
 * A package URL in a rubric the page shows names a file the configuration's `assets` gives no
 * address. Content shows only once each file it names has an address, so the page shows none of
 * the rubric rather than the rubric with a file missing.
 */
export class RubricAssetMissing extends Data.TaggedError("RubricAssetMissing")<{
  /**
   * The test's location, its path from the package root as the host named it.
   */
  readonly document: string;
  /**
   * The file's path from the package root: the URL resolved against the test's location.
   */
  readonly path: string;
  /**
   * The test's identifier.
   */
  readonly test: string;
}> {
  /**
   * The test, the file its rubric names, and the two repairs.
   */
  override get message(): string {
    return `Test ${JSON.stringify(this.test)} at ${JSON.stringify(this.document)} names the file ${JSON.stringify(this.path)} in a rubric block, which the configuration's assets give no address, so <Rubric> rendered none of the rubric. Add the file's address to assets under ${JSON.stringify(this.path)}, or correct the rubric's reference so that it names a file of its package.`;
  }
}

/**
 * A printed variable of a rubric the page shows printed nothing because its text passed a bound:
 * the `Unprinted` its redaction failed with. The page would show the slot blank, so it shows none
 * of the rubric.
 *
 * `limit` `"text"` is the most one text may hold, 1,000,000 characters; `"budget"` is the
 * plate's one output budget, 16,777,216 characters (`outputBudget` in `#plate/redact/format.ts`),
 * which the redaction held the rubric's printed text to.
 */
export class RubricOutputTooLarge extends Data.TaggedError("RubricOutputTooLarge")<{
  readonly bound: number;
  /**
   * The test's outcome variable the printed variable names.
   */
  readonly identifier: string;
  readonly limit: "budget" | "text";
  /**
   * The test's identifier.
   */
  readonly test: string;
}> {
  /**
   * The test, the bound and the variable, and what to change.
   */
  override get message(): string {
    return this.limit === "text"
      ? `Test ${JSON.stringify(this.test)} would print more than ${String(this.bound)} characters for the variable ${JSON.stringify(this.identifier)} in a rubric block, so <Rubric> rendered none of it. Shorten that variable's value, or the width or precision in its printed variable's format, so its text fits.`
      : `Test ${JSON.stringify(this.test)} prints more than ${String(this.bound)} characters of variables in a rubric, plate's output budget, by the variable ${JSON.stringify(this.identifier)}, so <Rubric> rendered none of it. The upload's "Printed text bound" refuses such a test, so it was published before that gate: republish its package, and shorten what its outcomes may hold until the upload admits it.`;
  }
}

/**
 * Name a document's read-aloud refusals as a message does: each law and the path it holds at.
 *
 * @param refusals The refusals.
 * @returns Their words.
 */
const refusalsText = (refusals: readonly Refusal[]): string =>
  refusals.map(({ law, path }) => `${law} at ${path}`).join("; ");

/**
 * A test whose rubric's read-aloud the QC level refuses (`qcOf`, `#plate/speech/qc.ts`), rendered
 * for a candidate whose supports read aloud by computer. `<Rubric>` fails closed, as `<Item>` does
 * (`ReadAloudRefused`, `#plate/ui/item/errors.ts`; Bjorn's decision D5 of 2026-12-09: "always fail
 * closed, because the silent fallbacks are the thing that kills everything else").
 */
export class RubricReadAloudRefused extends Data.TaggedError("RubricReadAloudRefused")<{
  /**
   * The test's location, its path from the package root as the host named it.
   */
  readonly document: string;
  /**
   * What the QC level refused, each law and where it holds.
   */
  readonly refusals: readonly Refusal[];
  /**
   * The test's identifier.
   */
  readonly test: string;
}> {
  /**
   * The test, each refusal, and the repairs.
   */
  override get message(): string {
    return `Test ${JSON.stringify(this.test)} at ${JSON.stringify(this.document)} is read aloud for this candidate, but read-aloud refuses its rubric (${refusalsText(this.refusals)}), so <Rubric> rendered none of it. Give each said part of its rubric blocks a recorded spoken card, or mark a part no one hears data-qti-suppress-tts, and publish the package again.`;
  }
}
