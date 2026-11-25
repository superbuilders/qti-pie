/**
 * The one boundary between plate's values and the ledger's cells,
 * `@qti-pie/ledger/served-values.ts`: plate's `Value` and `RecordValue` written as the rows of each
 * variable's declared cardinality, each single a cell (`QtiValue`, `#ledger/scalars.ts`), and read
 * back from them. A posted answer is decoded once, at the application's boundary, by plate's
 * `PostedResponses` (`@qti-pie/plate/codec`), into the values this module writes, with nothing read
 * first: nothing here reads or writes a lexical form, and no value is text in the ledger. The
 * database holds each value to its declaration's cardinality and base type at COMMIT (the ledger's
 * "Declared type" laws, the cell's tag carried in their keys), so a value of another type is a
 * broken contract the write dies on. Nothing here computes a value either: the database's
 * statements grade an answer and write its outcomes, and this module reads back what they wrote.
 * Every application that serves items over the ledger (edullm's QTI app, metis) writes and reads
 * its values through this module alone.
 *
 * - A single is one row, a multiple its distinct values each with its `count`, an ordered its values
 *   at their `place` from 0, and a record its fields each with its `field`. NULL is no row.
 * - Each single is one cell, its tag plate's base type and its arm the value's fields: `identifier`,
 *   `string` and `uri` one text, `boolean` a boolean, `integer` an exact integral numeric, `float`
 *   and `duration` a double, `point` its `x` and `y`, `pair` its identifiers in code-point order
 *   (`least`, `greatest`), `directedPair` its `source` and `target`, and `file` its bytes' SHA-256,
 *   its name and its MIME type, which no value plate holds carries: a file here is a defect
 *   ({@link UnpostedFile}).
 * - A multiple's distinct values are distinct as the cell's one equality, its identity, tells them
 *   apart ({@link identityOf}): a pair in either order is one value, and a float or a duration is
 *   its IEEE 754 value, `-0` and `0` two values, every NaN one.
 *
 * The rows read back are typed structurally ({@link ValueRows}, {@link ProcessedRows},
 * {@link JudgedRows}, {@link AttemptRows}, {@link StartRows}): each application's own read attaches
 * a snapshot's values in this form, and its rows are its own database's, so they are converted
 * here and never parsed.
 *
 * @module
 */
import { Sha256 } from "@bjornpagen/grizzle";
import type { ItemRecord, RecordValue, Responses, ResponseValue, Value } from "@qti-pie/plate";
import type { AnswerMark, Credit, PartMark } from "@qti-pie/plate/ui/props";
import { Effect, Match, Option, Order, Schema } from "effect";
import { QtiInteger } from "#ledger/scalars.ts";
import type { QtiSingle } from "#ledger/scalars.ts";

/**
 * One value of a QTI value, plate's: its base type and what it holds.
 */
type Single = Value["values"][number];

/**
 * A file value at the ledger's boundary, named by its variable. QTI's file is its bytes, its MIME
 * type and its name, and the ledger holds one by its bytes' SHA-256, but plate posts no file: no
 * form it renders posts one, a file binding decodes to NULL, an Upload or a Drawing interaction and
 * a PCI bound to a file render their notices. So no answer or take holds a file and no application
 * writes one, and one here is a defect. Once plate posts files, the server computes a file's digest
 * where its bytes arrive, and that change gives a file its cell.
 */
class UnpostedFile extends Schema.TaggedError<UnpostedFile>()("UnpostedFile", {
  variable: Schema.String,
}) {}

/**
 * Convert one of a variable's singles to its cell.
 *
 * @param variable The variable the single is a value of, which names a file's defect.
 * @param single The single.
 * @returns Its cell; a file dies as {@link UnpostedFile}.
 */
const cellOf = (variable: string, single: Single): Effect.Effect<QtiSingle> => {
  switch (single.baseType) {
    case "identifier": {
      return Effect.succeed({ tag: "identifier", value: single.value });
    }
    case "boolean": {
      return Effect.succeed({ tag: "boolean", value: single.value });
    }
    case "integer": {
      return Effect.succeed({ tag: "integer", value: QtiInteger(single.value) });
    }
    case "float": {
      return Effect.succeed({ tag: "float", value: single.value });
    }
    case "string": {
      return Effect.succeed({ tag: "string", value: single.value });
    }
    case "point": {
      const [x, y] = single.value;

      return Effect.succeed({ tag: "point", x: QtiInteger(x), y: QtiInteger(y) });
    }
    case "pair": {
      const [first, second] = single.value;

      return Effect.succeed(
        first <= second
          ? { greatest: second, least: first, tag: "pair" }
          : { greatest: first, least: second, tag: "pair" },
      );
    }
    case "directedPair": {
      const [source, target] = single.value;

      return Effect.succeed({ source, tag: "directedPair", target });
    }
    case "duration": {
      return Effect.succeed({ tag: "duration", value: single.value });
    }
    case "uri": {
      return Effect.succeed({ tag: "uri", value: single.value });
    }
    case "file": {
      return Effect.die(UnpostedFile.make({ variable }));
    }
    default: {
      return single satisfies never;
    }
  }
};

/**
 * Convert one of a variable's cells to the single plate holds.
 *
 * @param variable The variable the cell is a value of, which names a file's defect.
 * @param cell The cell.
 * @returns Its single; a file dies as {@link UnpostedFile}.
 */
const singleOf = (variable: string, cell: QtiSingle): Effect.Effect<Single> =>
  Match.value(cell).pipe(
    Match.discriminatorsExhaustive("tag")({
      boolean: ({ value }) => Effect.succeed<Single>({ baseType: "boolean", value }),
      directedPair: ({ source, target }) =>
        Effect.succeed<Single>({ baseType: "directedPair", value: [source, target] }),
      duration: ({ value }) => Effect.succeed<Single>({ baseType: "duration", value }),
      file: () => Effect.die(UnpostedFile.make({ variable })),
      float: ({ value }) => Effect.succeed<Single>({ baseType: "float", value }),
      identifier: ({ value }) => Effect.succeed<Single>({ baseType: "identifier", value }),
      integer: ({ value }) => Effect.succeed<Single>({ baseType: "integer", value }),
      pair: ({ greatest, least }) =>
        Effect.succeed<Single>({ baseType: "pair", value: [least, greatest] }),
      point: ({ x, y }) => Effect.succeed<Single>({ baseType: "point", value: [x, y] }),
      string: ({ value }) => Effect.succeed<Single>({ baseType: "string", value }),
      uri: ({ value }) => Effect.succeed<Single>({ baseType: "uri", value }),
    }),
  );

/**
 * A double's identity image: its IEEE 754 value, `-0` apart from `0` and every NaN one, as the
 * cell's equality holds it. A number's text is the shortest that reads back as it, one text a
 * value.
 *
 * @param x The double.
 * @returns Its image.
 */
const doubleImage = (x: number): string => {
  if (Number.isNaN(x)) {
    return "NaN";
  }

  return Object.is(x, -0) ? "-0" : String(x);
};

/**
 * A cell's identity, as a text one exactly where the cell's equality holds two cells one: its tag
 * and each of its fields, a double by {@link doubleImage}, so the distinct values of a multiple are
 * the ledger's.
 *
 * @param cell The cell.
 * @returns Its identity.
 */
const identityOf = (cell: QtiSingle): string =>
  JSON.stringify(
    Match.value(cell).pipe(
      Match.discriminatorsExhaustive("tag")({
        boolean: ({ tag, value }) => [tag, value],
        directedPair: ({ source, tag, target }) => [tag, source, target],
        duration: ({ tag, value }) => [tag, doubleImage(value)],
        file: ({ digest, name, tag, type }) => [tag, Sha256.toHex(digest), name, type],
        float: ({ tag, value }) => [tag, doubleImage(value)],
        identifier: ({ tag, value }) => [tag, value],
        integer: ({ tag, value }) => [tag, String(value)],
        pair: ({ greatest, least, tag }) => [tag, least, greatest],
        point: ({ tag, x, y }) => [tag, String(x), String(y)],
        string: ({ tag, value }) => [tag, value],
        uri: ({ tag, value }) => [tag, value],
      }),
    ),
  );

/**
 * The rows a write builds of a candidate's responses, by cardinality, each with its variable and
 * its cell: the relation parameters a sitting's save and answer take (`singles`, `multiples`,
 * `ordereds`, `fields`).
 */
interface Lists {
  readonly fields: {
    readonly field: string;
    readonly value: QtiSingle;
    readonly variable: string;
  }[];
  readonly multiples: {
    readonly count: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }[];
  readonly ordereds: {
    readonly place: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }[];
  readonly singles: { readonly value: QtiSingle; readonly variable: string }[];
}

/**
 * Add a multiple's cells as one row for each distinct value, with how often it occurs.
 *
 * @param lists The lists the rows are added to.
 * @param variable The variable.
 * @param cells The multiple's cells, one for each value it holds.
 */
const addMultiple = (lists: Lists, variable: string, cells: readonly QtiSingle[]): void => {
  const counted = new Map<string, { readonly cell: QtiSingle; count: bigint }>();

  for (const cell of cells) {
    const identity = identityOf(cell);
    const seen = counted.get(identity);

    if (seen === undefined) {
      counted.set(identity, { cell, count: 1n });
    } else {
      seen.count += 1n;
    }
  }

  for (const { cell, count } of counted.values()) {
    lists.multiples.push({ count, value: cell, variable });
  }
};

/**
 * Add one variable's value as the rows of its cardinality; NULL adds none.
 *
 * @param lists The lists the rows are added to.
 * @param variable The variable.
 * @param value The value.
 * @returns Completion once every row is added; a file dies as {@link UnpostedFile}.
 */
const addValue = Effect.fnUntraced(function* addValue(
  lists: Lists,
  variable: string,
  value: ResponseValue,
) {
  if (value.cardinality === "record") {
    for (const field of value.fields) {
      lists.fields.push({
        field: field.identifier,
        value: yield* cellOf(variable, field.value),
        variable,
      });
    }

    return;
  }

  const cells = yield* Effect.all(value.values.map((single) => cellOf(variable, single)));
  const added = {
    multiple: () => {
      addMultiple(lists, variable, cells);
    },
    ordered: () => {
      for (const [place, cell] of cells.entries()) {
        lists.ordereds.push({ place: BigInt(place), value: cell, variable });
      }
    },
    single: () => {
      for (const cell of cells) {
        lists.singles.push({ value: cell, variable });
      }
    },
  } satisfies { readonly [C in Value["cardinality"]]: () => void };

  added[value.cardinality]();
});

/**
 * Convert the responses an answer posts to the parameters its write records: each response the post
 * decoded, a record response's record among them, as the rows of its cardinality, each single a
 * cell. Nothing here holds an outcome: the statement runs the item's response processing over these
 * rows and writes the outcomes and the completion status itself, in the same transaction.
 *
 * @param responses The responses, the posted body as `PostedResponses` decodes it.
 * @returns The rows of each cardinality: `singles`, `multiples` (each distinct value with its
 *   `count`), `ordereds` (each value at its `place`) and `fields` (a record's, each by its
 *   `field`); a file dies as {@link UnpostedFile}.
 */
export const responseParamsOf = Effect.fnUntraced(function* responseParamsOf(responses: Responses) {
  const lists: Lists = { fields: [], multiples: [], ordereds: [], singles: [] };

  for (const [variable, value] of Object.entries(responses)) {
    yield* addValue(lists, variable, value);
  }

  return lists;
});

/**
 * What an item session's template processing set, by the rule that sets it: its template values,
 * the correct responses and the defaults its record holds.
 */
const settings = [
  ["template", "templates"],
  ["correct", "correct"],
  ["default", "defaults"],
] as const;

/**
 * A response snapshot's value rows, an attempt's or a save's, as an application's read attaches
 * them: its singles, multiples (each distinct value with its `count`), ordereds (each value at its
 * `place`) and record fields (each by its `field`), each row its variable and its cell.
 */
export interface ValueRows {
  readonly multiple: readonly {
    readonly count: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }[];
  readonly ordered: readonly {
    readonly place: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }[];
  readonly record: readonly {
    readonly field: string;
    readonly value: QtiSingle;
    readonly variable: string;
  }[];
  readonly single: readonly { readonly value: QtiSingle; readonly variable: string }[];
}

/**
 * One `AttemptMark` row: the response it marks, the place of the value in it (an ordered
 * response's from 0, else 0), the value, a cell, its mark and how many copies of the value it
 * covers.
 */
export interface MarkRow {
  readonly copies: bigint;
  readonly mark: AnswerMark;
  readonly place: bigint;
  readonly value: QtiSingle;
  readonly variable: string;
}

/**
 * A processed attempt as an application's read carries it, after the database's statement graded
 * it: its value rows, every response it was answered with and every outcome its response
 * processing set, and the completion status that processing left (the ledger's
 * `ProcessedAttempt`).
 */
export interface ProcessedRows extends ValueRows {
  readonly completionStatus: string;
}

/**
 * What the database judged of an attempt, as an application's read carries it: its credit, the
 * database's `AttemptCredit`, none while its score is pending or where its scores say none, and its
 * marks ({@link MarkRow}).
 */
export interface JudgedRows {
  readonly credit: readonly { readonly kind: Credit }[];
  readonly marks: readonly MarkRow[];
}

/**
 * An item session at its latest attempt as `#ledger/attempt-rows.ts` `attemptRowsOf` reads it under
 * a sitting: its value rows as they stand (each single in force, an asserted outcome at its latest
 * assertion's value), the completion status its response processing left, none while the attempt
 * is pending response processing, and what the database judged of it ({@link JudgedRows}). A
 * processed one is read into its record by {@link recordOfRows}, its completion status beside its
 * values; a pending one holds the responses it was submitted with, which {@link responsesOfRows}
 * reads (Results Reporting, Table 2.7.7, `pendingResponseProcessing`).
 */
export interface AttemptRows extends ValueRows, JudgedRows {
  readonly processed: Option.Option<{ readonly completionStatus: string }>;
}

/**
 * What the database judged of an attempt, as a review is handed it: its credit, none while its
 * score is pending or where its scores say none, and every mark of its responses' parts, by
 * response, missed ones among them, which plate's review draws as what it reveals says.
 */
export interface Judged {
  readonly credit: Option.Option<Credit>;
  readonly marks: Readonly<Record<string, readonly PartMark[]>>;
}

/**
 * A row of values, read: where it stands and the single it holds.
 */
interface ReadRow<R> {
  readonly row: R;
  readonly single: Single;
}

/**
 * Read a cardinality's rows, each cell as the single it holds. A file's row is a defect ({@link
 * UnpostedFile}).
 *
 * @param rows The rows.
 * @returns Every row, each with the single it holds.
 */
const readRows = <R extends { readonly value: QtiSingle; readonly variable: string }>(
  rows: readonly R[],
): Effect.Effect<readonly ReadRow<R>[]> =>
  Effect.all(
    rows.map((row) => Effect.map(singleOf(row.variable, row.value), (single) => ({ row, single }))),
  );

/**
 * The order of an ordered's rows: by their place.
 */
const byPlace = Order.mapInput(
  Order.BigInt,
  (read: { readonly row: { readonly place: bigint } }) => read.row.place,
);

/**
 * Give the singles of one variable's rows.
 *
 * @param rows A cardinality's rows, read.
 * @param variable The variable.
 * @returns Its rows, in the order they were read.
 */
const rowsOfVariable = <R extends { readonly variable: string }>(
  rows: readonly ReadRow<R>[],
  variable: string,
) => rows.filter(({ row }) => row.variable === variable);

/**
 * Read the values a snapshot's rows hold, by variable: every single, multiple, ordered and record
 * value it holds.
 *
 * @param snapshot The snapshot's value rows.
 * @returns For each cardinality, a variable's values of it: a single's, a multiple's occurrences,
 *   an ordered's in its order and a record's fields.
 */
const valuesOf = Effect.fnUntraced(function* valuesOf(snapshot: ValueRows) {
  const single = yield* readRows(snapshot.single);
  const multiple = yield* readRows(snapshot.multiple);
  const ordered = yield* readRows(snapshot.ordered);
  const record = yield* readRows(snapshot.record);

  return {
    multiple: (variable: string): readonly Single[] =>
      rowsOfVariable(multiple, variable).flatMap((read) =>
        Array.from({ length: Number(read.row.count) }, () => read.single),
      ),
    ordered: (variable: string): readonly Single[] =>
      rowsOfVariable(ordered, variable)
        .toSorted(byPlace)
        .map((read) => read.single),
    record: (variable: string) =>
      rowsOfVariable(record, variable).map((read) => ({
        identifier: read.row.field,
        value: read.single,
      })),
    single: (variable: string): readonly Single[] =>
      rowsOfVariable(single, variable).map((read) => read.single),
  };
});

/**
 * A snapshot's values, read, by cardinality and variable.
 */
type Read = Effect.Success<ReturnType<typeof valuesOf>>;

/**
 * Read a declared variable's value from a snapshot's rows of its cardinality.
 *
 * @param read The snapshot's values.
 * @param identifier The variable's identifier.
 * @param declared Its declaration's base type and cardinality.
 * @returns Its value, none where it has no row, NULL.
 */
const declaredValueOf = (
  read: Read,
  identifier: string,
  { baseType, cardinality }: Pick<Value, "baseType" | "cardinality">,
): Option.Option<Value> => {
  const values = read[cardinality](identifier);

  return values.length === 0 ? Option.none() : Option.some({ baseType, cardinality, values });
};

/**
 * Read a record response's value from a snapshot's record rows.
 *
 * @param read The snapshot's values.
 * @param identifier The response's identifier.
 * @returns Its record, none where it has no field, NULL.
 */
const recordValueOf = (read: Read, identifier: string): Option.Option<RecordValue> => {
  const fields = read.record(identifier);

  return fields.length === 0 ? Option.none() : Option.some({ cardinality: "record", fields });
};

/**
 * The declarations a snapshot's values are read by: the item's responses, record responses and
 * outcomes, as plate's accepted item model declares them.
 */
interface Declarations {
  readonly outcomes: ReadonlyMap<string, Pick<Value, "baseType" | "cardinality">>;
  readonly records: ReadonlyMap<string, unknown>;
  readonly responses: ReadonlyMap<string, Pick<Value, "baseType" | "cardinality">>;
}

/**
 * Give the NULL of a declared variable.
 *
 * @param declared Its declaration's base type and cardinality.
 * @returns No value, of that base type and cardinality.
 */
const nullOf = ({ baseType, cardinality }: Pick<Value, "baseType" | "cardinality">): Value => ({
  baseType,
  cardinality,
  values: [],
});

/**
 * The NULL record: a record of no field.
 */
const nullRecord: RecordValue = { cardinality: "record", fields: [] };

/**
 * Read every declared variable's value, a NULL one as its NULL.
 *
 * @param declarations The variables, by identifier, each with its declaration.
 * @param valueOf Read one variable's value from its identifier and declaration, none for NULL.
 * @param nullOfDeclared Give a variable's NULL from its declaration.
 * @returns Each variable's value, by identifier.
 */
const everyDeclared = <D, A>(
  declarations: ReadonlyMap<string, D>,
  valueOf: (identifier: string, declared: D) => Option.Option<A>,
  nullOfDeclared: (declared: D) => A,
): Readonly<Record<string, A>> =>
  Object.fromEntries(
    [...declarations].map(([identifier, declared]) => [
      identifier,
      Option.getOrElse(valueOf(identifier, declared), () => nullOfDeclared(declared)),
    ]),
  );

/**
 * Read the record an item session's page shows after an attempt, and its review shows of that
 * attempt: the record the session began with, its template values, correct responses and defaults,
 * with every response, record response and outcome the database holds for the attempt, read from
 * its rows, a declared variable it holds no row of NULL, and the built-in `completionStatus` at the
 * attempt's, which every admitted item holds. The values are the database's, written by the
 * statement that graded the attempt; nothing here computes one.
 *
 * @param begun The record the item session began with.
 * @param declared The item's declarations, plate's accepted item model.
 * @param attempt The attempt's rows.
 * @returns The record after the attempt; a file's row dies as {@link UnpostedFile}.
 */
export const recordOfRows = Effect.fnUntraced(function* recordOfRows(
  begun: ItemRecord,
  declared: Declarations,
  attempt: ProcessedRows,
) {
  const read = yield* valuesOf(attempt);

  return {
    ...begun,
    attempt: "submitted",
    outcomes: {
      ...everyDeclared(
        declared.outcomes,
        (identifier, declaration) => declaredValueOf(read, identifier, declaration),
        nullOf,
      ),
      completionStatus: {
        baseType: "identifier",
        cardinality: "single",
        values: [{ baseType: "identifier", value: attempt.completionStatus }],
      },
    },
    records: everyDeclared(
      declared.records,
      (identifier) => recordValueOf(read, identifier),
      () => nullRecord,
    ),
    responses: everyDeclared(
      declared.responses,
      (identifier, declaration) => declaredValueOf(read, identifier, declaration),
      nullOf,
    ),
  } satisfies ItemRecord;
});

/**
 * The rule of an item session's template processing that set a value, as the ledger's
 * `ItemSessionValue` names it: a template variable's value, a correct response or a default.
 */
type SetKind = (typeof settings)[number][0];

/**
 * What an item session's template processing set, as its start's read carries it
 * (`#ledger/session-start.ts`): each variable it set, by the rule that set it, a NULL one's among
 * them, and the value rows of each shape, each row by the rule that set it. Template processing
 * sets no record.
 */
export interface SetRows {
  readonly multiple: readonly (ValueRows["multiple"][number] & { readonly kind: SetKind })[];
  readonly ordered: readonly (ValueRows["ordered"][number] & { readonly kind: SetKind })[];
  readonly single: readonly (ValueRows["single"][number] & { readonly kind: SetKind })[];
  readonly variables: readonly { readonly kind: SetKind; readonly variable: string }[];
}

/**
 * The record an item session begins with as an application's read carries it
 * (`#ledger/session-start.ts`): the value rows of its variables as its first attempt starts, the
 * machine's start of its item, and what its template processing set ({@link SetRows}).
 */
export interface StartRows extends ValueRows {
  readonly set: readonly SetRows[];
}

/**
 * The declarations a start is read by: an attempt's ({@link Declarations}) and the item's template
 * variables, as plate's accepted item model declares them.
 */
interface StartDeclarations extends Declarations {
  readonly templates: ReadonlyMap<string, Pick<Value, "baseType" | "cardinality">>;
}

/**
 * The type of QTI's built-in `completionStatus`, a single identifier, which every admitted item
 * holds and no declaration names.
 */
const completionStatusType = { baseType: "identifier", cardinality: "single" } as const;

/**
 * The types of the item built-ins a template processing may set a correct response or a default of
 * (`qti-set-correct-response` of `numAttempts`, `qti-set-default-value` of `completionStatus` or
 * `numAttempts`), which no declaration names, as plate types them.
 */
const builtInTypes: ReadonlyMap<string, Pick<Value, "baseType" | "cardinality">> = new Map<
  string,
  Pick<Value, "baseType" | "cardinality">
>([
  ["completionStatus", completionStatusType],
  ["duration", { baseType: "float", cardinality: "single" }],
  ["numAttempts", { baseType: "integer", cardinality: "single" }],
]);

/**
 * Take a start's one row of what its template processing set: the read attaches the session's own,
 * so one missing is a defect.
 *
 * @param rows The rows the read attached, one.
 * @returns The row; none dies.
 */
const setOf = (rows: readonly SetRows[]): Effect.Effect<SetRows> =>
  Effect.orDie(Effect.fromOption(Option.fromUndefinedOr(rows[0])));

/**
 * Read the record an item session begins with, which its page shows before its first attempt and a
 * review shows where it hides feedback: every template variable, response, record response and
 * outcome at the value the database's start gives it, read from its rows, a declared variable it
 * holds no row of NULL, the built-in `completionStatus` among the outcomes; and the template
 * values, correct responses and defaults its template processing set, each set to NULL a NULL. The
 * values are the database's, computed by the statement that read them; nothing here computes one,
 * and `attempt` is `none`.
 *
 * @param declared The item's declarations, plate's accepted item model.
 * @param start The session's start rows.
 * @returns The record before the first attempt; a file's row dies as {@link UnpostedFile}.
 */
export const begunOfRows = Effect.fnUntraced(function* begunOfRows(
  declared: StartDeclarations,
  start: StartRows,
) {
  const read = yield* valuesOf(start);
  const set = yield* setOf(start.set);
  const typeOf = (variable: string) =>
    Option.firstSomeOf([
      Option.fromUndefinedOr(declared.responses.get(variable)),
      Option.fromUndefinedOr(declared.outcomes.get(variable)),
      Option.fromUndefinedOr(declared.templates.get(variable)),
      Option.fromUndefinedOr(builtInTypes.get(variable)),
    ]);
  const setBy = Effect.fnUntraced(function* setBy(kind: SetKind) {
    const values = yield* valuesOf({
      multiple: set.multiple.filter((row) => row.kind === kind),
      ordered: set.ordered.filter((row) => row.kind === kind),
      record: [],
      single: set.single.filter((row) => row.kind === kind),
    });

    return Object.fromEntries(
      set.variables
        .filter((header) => header.kind === kind)
        .flatMap(({ variable }) =>
          Option.toArray(typeOf(variable)).map((declaration) => [
            variable,
            Option.getOrElse(declaredValueOf(values, variable, declaration), () =>
              nullOf(declaration),
            ),
          ]),
        ),
    );
  });

  return {
    attempt: "none",
    correct: yield* setBy("correct"),
    defaults: yield* setBy("default"),
    outcomes: everyDeclared(
      new Map<string, Pick<Value, "baseType" | "cardinality">>([
        ...declared.outcomes,
        ["completionStatus", completionStatusType],
      ]),
      (identifier, declaration) => declaredValueOf(read, identifier, declaration),
      nullOf,
    ),
    records: everyDeclared(
      declared.records,
      (identifier) => recordValueOf(read, identifier),
      () => nullRecord,
    ),
    responses: everyDeclared(
      declared.responses,
      (identifier, declaration) => declaredValueOf(read, identifier, declaration),
      nullOf,
    ),
    templates: everyDeclared(
      declared.templates,
      (identifier, declaration) => declaredValueOf(read, identifier, declaration),
      nullOf,
    ),
  } satisfies ItemRecord;
});

/**
 * Read an attempt's marks, by response, each mark's cell as the single plate draws. A mark of a
 * file is a defect ({@link UnpostedFile}), as a file's value row is.
 *
 * @param rows The attempt's mark rows.
 * @returns Every mark, by the response it marks, in the order the rows were read.
 */
const marksOf = Effect.fnUntraced(function* marksOf(rows: readonly MarkRow[]) {
  const parts = yield* Effect.all(
    rows.map((row) =>
      Effect.map(singleOf(row.variable, row.value), (value): readonly [string, PartMark] => [
        row.variable,
        { copies: row.copies, mark: row.mark, place: Number(row.place), value },
      ]),
    ),
  );
  const byResponse = new Map<string, PartMark[]>();

  for (const [variable, part] of parts) {
    byResponse.set(variable, [...(byResponse.get(variable) ?? []), part]);
  }

  return Object.fromEntries(byResponse) satisfies Readonly<Record<string, readonly PartMark[]>>;
});

/**
 * Read what the database judged of an attempt: its credit, the kind of its `AttemptCredit` (the
 * owner's rule), and its `AttemptMark` rows. Nothing here judges: the statement that recorded the
 * attempt graded it.
 *
 * @param attempt The attempt's rows.
 * @returns Its credit and its marks; a mark of a file dies as {@link UnpostedFile}.
 */
export const judgedOfRows = Effect.fnUntraced(function* judgedOfRows(attempt: JudgedRows) {
  const marks = yield* marksOf(attempt.marks);

  return {
    credit: Option.map(Option.fromUndefinedOr(attempt.credit[0]), ({ kind }) => kind),
    marks,
  } satisfies Judged;
});

/**
 * Read a save's responses as plate reads them, from its ledger rows: what the item session's
 * candidate gave and did not submit, QTI's suspended values (§2.2.1), from the same rows an
 * attempt's are read from ({@link recordOfRows}).
 *
 * @param declared The item's declarations, plate's accepted item model.
 * @param rows The save's value rows.
 * @returns Each response the item declares at its declared cardinality, and each record response as
 *   its record, NULL as no entry; a file's row dies as {@link UnpostedFile}.
 */
export const responsesOfRows = Effect.fnUntraced(function* responsesOfRows(
  declared: Declarations,
  rows: ValueRows,
) {
  const read = yield* valuesOf(rows);
  const responses: [string, ResponseValue][] = [
    ...[...declared.responses].flatMap(([identifier, declaration]) =>
      Option.toArray(declaredValueOf(read, identifier, declaration)).map(
        (value): [string, ResponseValue] => [identifier, value],
      ),
    ),
    ...[...declared.records.keys()].flatMap((identifier) =>
      Option.toArray(recordValueOf(read, identifier)).map((value): [string, ResponseValue] => [
        identifier,
        value,
      ]),
    ),
  ];

  return Object.fromEntries(responses) satisfies Responses;
});
