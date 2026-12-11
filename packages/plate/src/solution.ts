/**
 * An item's correct responses: {@link solution}, a plain function a host calls to show the correct
 * responses in force, such as on a solution page, and
 * {@link shownThrough}, the walk that gives each value as the interaction bound to it shows it.
 *
 * @module
 */
import { Data, Option, Record as Rec } from "effect";
import { readTypedText } from "@qti-pie/processing/lexical.ts";
import { nullOf, recordOf } from "@qti-pie/processing/value.ts";
import type { Null, RecordField, RecordValue, Single, Value } from "@qti-pie/processing/value.ts";
import { interactionsIn, moduleSteps } from "#plate/model/interactions.ts";
import type { Item, RecordDeclaration, ResponseDeclaration } from "#plate/model/item.ts";
import type { SolutionRecord } from "#plate/model/record.ts";
import { fromSingles, writable } from "#plate/model/values.ts";
import type { DeliveredBaseType, Responses } from "#plate/model/values.ts";
import type { Accepted } from "#plate/validate/verdict.ts";

/**
 * A correct response an item writes that its base type cannot read: processing's compile refuses
 * the item (`typed-copy`, 422), so no grade and no solution exists for it. Admission keeps such an
 * item and plate renders it, reading no correct response to render; asking it for its solution
 * is the host's defect, since only an item compile admitted is graded.
 */
export class UnreadableKey extends Data.TaggedError("UnreadableKey")<{
  readonly baseType: string;
  readonly item: string;
  readonly response: string;
  readonly text: string;
}> {
  /**
   * What failed, and the repair.
   */
  override get message(): string {
    return `Item ${JSON.stringify(this.item)} writes its response ${JSON.stringify(this.response)}'s correct response ${JSON.stringify(this.text)}, which is no ${this.baseType} value, so processing's compile refuses the item (422) and it has no solution. Correct the key in the item's source or its conversion, and ask for a solution only of an item compile admitted.`;
  }
}

/**
 * Type one written value of a correct response through processing's reader (`readTypedText`), the
 * one compile reads it by.
 *
 * @param item The item's identifier.
 * @param response The response's identifier.
 * @param baseType The value's base type.
 * @param text The `qti-value`'s text, as written.
 * @returns The value, NULL for an empty string.
 * @throws {UnreadableKey} When the base type cannot read the text.
 */
const keyOf = (
  item: string,
  response: string,
  baseType: DeliveredBaseType,
  text: string,
): Null | Single => {
  const read = readTypedText(baseType, text);
  if (read.kind === "refused") {
    throw new UnreadableKey({ baseType, item, response, text });
  }

  return read.value;
};

/**
 * Read and type a response declaration's correct response, as written in the model
 * (`WrittenCorrect`), on the scoring path: each `qti-value` through processing's reader,
 * as compile reads it.
 *
 * @param item The item's identifier.
 * @param declaration The response declaration.
 * @returns Its `qti-correct-response`, or NULL of its base type and cardinality when it declares
 *   none.
 * @throws {UnreadableKey} When a value is none of its base type, which compile refuses.
 */
export const writtenCorrectOf = (item: string, declaration: ResponseDeclaration): Value =>
  Option.match(declaration.correct, {
    onNone: () => nullOf({ base: declaration.baseType, cardinality: declaration.cardinality }),
    onSome: (texts) =>
      fromSingles(
        declaration.baseType,
        declaration.cardinality,
        texts.flatMap((text) => {
          const read = keyOf(item, declaration.identifier, declaration.baseType, text);

          return read.kind === "single" ? writable(read) : [];
        }),
      ),
  });

/**
 * Read and type a record response declaration's correct response, as written, on the scoring path:
 * each field's text in the base type it writes, through processing's reader. A NULL field is no
 * field, and of the fields that name one identifier the last written is kept, as processing reads
 * the same declaration.
 *
 * @param item The item's identifier.
 * @param declaration The record response declaration.
 * @returns Its `qti-correct-response`, or the NULL record when it declares none.
 * @throws {UnreadableKey} When a field's text is none of its base type.
 */
const recordCorrectOf = (item: string, declaration: RecordDeclaration): Null | RecordValue =>
  Option.match(declaration.correct, {
    onNone: (): Null | RecordValue => nullOf({ cardinality: "record" }),
    onSome: (fields) =>
      recordOf(
        fields.flatMap(({ baseType, name, text }): RecordField[] => {
          const value = keyOf(item, declaration.identifier, baseType, text);

          return value.kind === "single" ? [{ name, value }] : [];
        }),
      ),
  });

/**
 * Give the values an item's interactions show for values by response: each response an interaction
 * binds through its module's `shown`, as the value the interaction shows, which its `redact` reads
 * back through its kit at render; every other response as given. A module that declares no `shown`
 * shows the value itself. Each response of an accepted item binds one interaction at most (reading
 * `binding-and-count-sentences`), so one module decides each.
 *
 * `restore` in `#plate/restore.ts` and {@link solution} both give their values through it. It
 * reads only the values' own keys, so an identifier such as `constructor` is never read from
 * `Object.prototype`.
 *
 * @param item The item.
 * @param values The values, by response identifier: stored ones or correct ones.
 * @returns The values, each a module's interaction binds replaced by what it shows.
 */
export const shownThrough = (item: Item, values: Responses): Responses => ({
  ...values,
  ...Object.fromEntries(
    interactionsIn(item.body).flatMap((interaction) =>
      Option.toArray(
        Option.map(
          Rec.get(values, interaction.response),
          (value) => [interaction.response, moduleSteps(interaction).shown(value)] as const,
        ),
      ),
    ),
  ),
});

/**
 * Give an item's correct responses in force, by response identifier, each as the interaction bound
 * to it shows it.
 *
 * Each response's correct response is the one the record holds, which the QTI database's template
 * processing set at the take and its read returned, else the declaration's
 * `qti-correct-response`, else NULL of the declared base type and cardinality. A record response's
 * is read the same way, since `qti-set-correct-response` sets any response's, a record's among
 * them, its NULL the NULL record (a record of no field). A
 * response an interaction module binds then passes the module's `solution` ({@link shownThrough}).
 *
 * It takes `checkAdmitted`'s {@link Accepted}, never `redact`'s output, which holds no correct
 * response.
 *
 * @param document The accepted item.
 * @param record The item session's record, of which it reads only the correct responses template
 *   processing set.
 * @returns A value for every response the item declares, a record response's a record, each value
 *   of base type integer an exact `bigint`.
 * @throws {UnreadableKey} When a correct response the item writes, and template processing did not
 *   set, is none of its base type: processing's compile refuses such an item (422), so it has no
 *   solution, and the item model reads no correct response at open ({@link writtenCorrectOf}).
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Data_CorrectResponse
 */
export const solution = (document: Accepted, record: SolutionRecord): Responses => {
  const { item } = document;

  return shownThrough(item, {
    ...Object.fromEntries(
      [...item.responses].map(([identifier, declaration]) => [
        identifier,
        Option.getOrElse(Rec.get(record.correct, identifier), () =>
          writtenCorrectOf(item.identifier, declaration),
        ),
      ]),
    ),
    ...Object.fromEntries(
      Array.from(item.records.values(), (declaration) => [
        declaration.identifier,
        Option.getOrElse(Rec.get(record.correct, declaration.identifier), () =>
          recordCorrectOf(item.identifier, declaration),
        ),
      ]),
    ),
  });
};
