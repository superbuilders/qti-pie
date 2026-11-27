/**
 * The one codec between QTI's values as the evaluator holds them (`@qti-pie/processing`'s `Value`)
 * and the ledger's cells (`QtiValue`, `#ledger/scalars.ts`), and the one reader of a snapshot's
 * values: every application and the grade write a variable's value through {@link rowsOf} and read
 * one back through {@link valueOf} and {@link valuesOf}, with no second value type.
 *
 * - A single is one row, a multiple its distinct values each with its `count`, an ordered its values
 *   at their `place` from 0, and a record its fields each with its `field`. NULL is no row, and a
 *   value read back is NULL of its declared type where its variable holds none.
 * - Each single is one cell, its tag the value's base type and its arm the value's fields: an
 *   identifier, string or URI its text, a boolean, an integer exact, a float or a duration's
 *   seconds a double, a point its `x` and `y`, a directed pair its `source` and `target`, and a
 *   pair its identifiers in code-point order (`least`, `greatest`), so its two orders are one
 *   value.
 * - A multiple's distinct values are distinct as the cell's one equality, its identity, tells them
 *   apart ({@link identityOf}): a pair in either order is one value, and a double is its IEEE 754
 *   value, `-0` and `0` two values, every NaN one.
 * - No file value is in the codec's domain ({@link CellValue}): the only frontend posts no file, so
 *   no present value of base type file reaches the ledger, and a file-typed variable is NULL.
 *
 * The rows read back are typed structurally ({@link ValueRows}): each application's read attaches a
 * snapshot's rows in this form, and they are its own database's, typed from their columns, so they
 * are converted here and never parsed; the database holds each variable's cells to its declared
 * cardinality and base type at COMMIT (the ledger's "Declared type" laws), so a cell of another
 * base type than its declaration's is a broken contract the read dies on.
 *
 * @module
 */
import { compareCodePoints } from "@bjornpagen/grizzle-text/text";
import { container, isText, nullOf, recordOf, single } from "@qti-pie/processing/value.ts";
import type {
  BaseType,
  ContainerCardinality,
  ContainerOf,
  NonEmpty,
  Null,
  RecordField,
  Scalars,
  SingleOf,
  Text,
  Value,
  ValueType,
} from "@qti-pie/processing/value.ts";
import { Effect, Match } from "effect";
import { QtiInteger } from "#ledger/scalars.ts";
import type { QtiSingle } from "#ledger/scalars.ts";

/**
 * The base types a cell holds: every base type but file.
 */
export type CellBase = Exclude<BaseType, "file">;

/**
 * A single value the ledger holds.
 */
export type CellSingle = { readonly [B in CellBase]: SingleOf<B> }[CellBase];

/**
 * A container the ledger holds: a multiple or an ordered of one base type a cell holds.
 */
export type CellContainer = {
  readonly [B in CellBase]: ContainerOf<B, "multiple"> | ContainerOf<B, "ordered">;
}[CellBase];

/**
 * A record's field the ledger holds: its name and its single value.
 */
export interface CellField {
  readonly name: string;
  readonly value: CellSingle;
}

/**
 * A record the ledger holds.
 */
export interface CellRecord {
  readonly fields: NonEmpty<CellField>;
  readonly kind: "record";
}

/**
 * A value the ledger holds: processing's `Value` with no present file, NULL of any type.
 */
export type CellValue = CellContainer | CellRecord | CellSingle | Null;

/**
 * How each base type's scalar is written as its cell.
 */
type CellWriters = { readonly [B in CellBase]: (value: Scalars[B]) => QtiSingle };

/**
 * The cell of each base type's scalar.
 */
const cellOfScalar: CellWriters = {
  boolean: (value) => ({ tag: "boolean", value }),
  directedPair: ({ source, target }) => ({ source, tag: "directedPair", target }),
  duration: (value) => ({ tag: "duration", value }),
  float: (value) => ({ tag: "float", value }),
  identifier: (value) => ({ tag: "identifier", value }),
  integer: (value) => ({ tag: "integer", value: QtiInteger(value) }),
  pair: ({ first, second }) =>
    compareCodePoints(first, second) <= 0
      ? { greatest: second, least: first, tag: "pair" }
      : { greatest: first, least: second, tag: "pair" },
  point: ({ x, y }) => ({ tag: "point", x: QtiInteger(x), y: QtiInteger(y) }),
  string: (value) => ({ tag: "string", value }),
  uri: (value) => ({ tag: "uri", value }),
};

/**
 * The cell of a scalar of a base type.
 *
 * @param base - The base type.
 * @param value - The scalar.
 * @returns Its cell.
 */
const cellAt = <B extends CellBase>(base: B, value: Scalars[B]): QtiSingle => {
  const cellOfIt: (typeof cellOfScalar)[B] = cellOfScalar[base];

  return cellOfIt(value);
};

/**
 * A single value's cell.
 *
 * @param value - The single.
 * @returns Its cell.
 */
export const cellOf = (value: CellSingle): QtiSingle => cellAt(value.base, value.value);

/**
 * A cell of another base type than its variable's declaration states, or a file's: the "Declared
 * type" laws hold every cell to its declaration's, and no file reaches the ledger, so this is a
 * broken contract.
 *
 * @param declared - What the declaration states.
 * @param cell - The cell.
 * @returns A defect.
 */
const misdeclared = (declared: string, cell: QtiSingle) =>
  Effect.die(`a ${cell.tag} cell stands where its declaration states ${declared}`);

/**
 * A cell's text as processing's `Text`: a cell's identifier, string, URI and pair members are of
 * one character or more by their columns' domains, so an empty one is a broken contract.
 *
 * @param cell - The cell, which names the defect.
 * @param text - Its text.
 * @returns The text.
 */
const textOf = (cell: QtiSingle, text: string): Effect.Effect<Text> =>
  isText(text) ? Effect.succeed(text) : misdeclared("a text of one character or more", cell);

/**
 * How each base type's scalar is read from its cell.
 */
type ScalarReaders = {
  readonly [B in CellBase]: (cell: QtiSingle) => Effect.Effect<Scalars[B]>;
};

/**
 * The scalar of a cell of each base type, its tag that base type.
 */
const scalarOfCell: ScalarReaders = {
  boolean: (cell) =>
    cell.tag === "boolean" ? Effect.succeed(cell.value) : misdeclared("boolean", cell),
  directedPair: (cell) =>
    cell.tag === "directedPair"
      ? Effect.map(
          Effect.all([textOf(cell, cell.source), textOf(cell, cell.target)]),
          ([source, target]) => ({ source, target }),
        )
      : misdeclared("directedPair", cell),
  duration: (cell) =>
    cell.tag === "duration" ? Effect.succeed(cell.value) : misdeclared("duration", cell),
  float: (cell) => (cell.tag === "float" ? Effect.succeed(cell.value) : misdeclared("float", cell)),
  identifier: (cell) =>
    cell.tag === "identifier" ? textOf(cell, cell.value) : misdeclared("identifier", cell),
  integer: (cell) =>
    cell.tag === "integer" ? Effect.succeed(cell.value) : misdeclared("integer", cell),
  pair: (cell) =>
    cell.tag === "pair"
      ? Effect.map(
          Effect.all([textOf(cell, cell.least), textOf(cell, cell.greatest)]),
          ([first, second]) => ({ first, second }),
        )
      : misdeclared("pair", cell),
  point: (cell) =>
    cell.tag === "point" ? Effect.succeed({ x: cell.x, y: cell.y }) : misdeclared("point", cell),
  string: (cell) =>
    cell.tag === "string" ? textOf(cell, cell.value) : misdeclared("string", cell),
  uri: (cell) => (cell.tag === "uri" ? textOf(cell, cell.value) : misdeclared("uri", cell)),
};

/**
 * The scalar a cell of a base type holds.
 *
 * @param base - The declared base type.
 * @param cell - The cell.
 * @returns Its scalar; a cell of another base type dies ({@link misdeclared}).
 */
const scalarAt = <B extends CellBase>(base: B, cell: QtiSingle): Effect.Effect<Scalars[B]> => {
  const scalarOfIt: (typeof scalarOfCell)[B] = scalarOfCell[base];

  return scalarOfIt(cell);
};

/**
 * The single value a cell holds, of its declared base type.
 *
 * @param base - The declared base type.
 * @param cell - The cell.
 * @returns The single; a cell of another base type dies.
 */
export const singleOf = <B extends CellBase>(
  base: B,
  cell: QtiSingle,
): Effect.Effect<SingleOf<B>> => Effect.map(scalarAt(base, cell), (value) => single(base, value));

/**
 * How a base type's values are read from its cells: a single from its one cell, a container from
 * its members' cells, NULL of the container's type where it has none.
 */
interface Reader<B extends CellBase> {
  readonly single: (cell: QtiSingle) => Effect.Effect<SingleOf<B>>;
  readonly container: (
    kind: ContainerCardinality,
    cells: readonly QtiSingle[],
  ) => Effect.Effect<ContainerOf<B, "multiple"> | ContainerOf<B, "ordered"> | Null>;
}

/**
 * The reader of a base type.
 *
 * @param base - The base type.
 * @returns Its reader.
 */
const readerOf = <B extends CellBase>(base: B): Reader<B> => ({
  container: (kind, cells) =>
    Effect.map(Effect.all(cells.map((cell) => scalarAt(base, cell))), (members) =>
      kind === "multiple"
        ? container("multiple", base, members)
        : container("ordered", base, members),
    ),
  single: (cell) => singleOf(base, cell),
});

/**
 * A reader of each base type.
 */
type Readers = { readonly [B in CellBase]: Reader<B> };

/**
 * Each base type's reader, so a declared base type read at run time keeps its values' types.
 */
const readers: Readers = {
  boolean: readerOf("boolean"),
  directedPair: readerOf("directedPair"),
  duration: readerOf("duration"),
  float: readerOf("float"),
  identifier: readerOf("identifier"),
  integer: readerOf("integer"),
  pair: readerOf("pair"),
  point: readerOf("point"),
  string: readerOf("string"),
  uri: readerOf("uri"),
};

/**
 * A record field's single, of the base type its cell's tag states, since a record declares no base
 * type: a file cell dies, no file being in the ledger's domain.
 *
 * @param cell - The field's cell.
 * @returns Its single.
 */
const fieldSingleOf = (cell: QtiSingle): Effect.Effect<CellSingle> =>
  Match.value(cell).pipe(
    Match.discriminatorsExhaustive("tag")({
      boolean: (it) => singleOf("boolean", it),
      directedPair: (it) => singleOf("directedPair", it),
      duration: (it) => singleOf("duration", it),
      file: (it) => misdeclared("record field", it),
      float: (it) => singleOf("float", it),
      identifier: (it) => singleOf("identifier", it),
      integer: (it) => singleOf("integer", it),
      pair: (it) => singleOf("pair", it),
      point: (it) => singleOf("point", it),
      string: (it) => singleOf("string", it),
      uri: (it) => singleOf("uri", it),
    }),
  );

/**
 * The single value a cell holds, of the base type its declaration states, read by its tag: what a
 * reader holds of a base type it knows only as one a cell holds, such as a mark's of its
 * response's.
 *
 * @param base - The declared base type.
 * @param cell - The cell.
 * @returns The single; a cell of another base type dies.
 */
export const declaredSingleOf = (base: CellBase, cell: QtiSingle): Effect.Effect<CellSingle> =>
  Effect.flatMap(fieldSingleOf(cell), (value) =>
    value.base === base ? Effect.succeed(value) : misdeclared(base, cell),
  );

/**
 * A double's identity image: its IEEE 754 value, `-0` apart from `0` and every NaN one, as the
 * cell's equality holds it. A number's text is the shortest that reads back as it, one text a
 * value.
 *
 * @param x - The double.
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
 * @param cell - The cell.
 * @returns Its identity.
 */
export const identityOf = (cell: QtiSingle): string =>
  JSON.stringify(
    Match.value(cell).pipe(
      Match.discriminatorsExhaustive("tag")({
        boolean: ({ tag, value }) => [tag, value],
        directedPair: ({ source, tag, target }) => [tag, source, target],
        duration: ({ tag, value }) => [tag, doubleImage(value)],
        file: ({ digest, name, tag, type }) => [tag, [...digest], name, type],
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
 * The rows a write takes of variables' values, by cardinality, each with its variable and its
 * cell: the relation parameters a sitting's save and answer, and the grade, take (`singles`,
 * `multiples`, `ordereds`, `fields`).
 */
export interface CellRows {
  readonly fields: readonly {
    readonly field: string;
    readonly value: QtiSingle;
    readonly variable: string;
  }[];
  readonly multiples: readonly {
    readonly count: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }[];
  readonly ordereds: readonly {
    readonly place: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }[];
  readonly singles: readonly { readonly value: QtiSingle; readonly variable: string }[];
}

/**
 * Members of a base type as cells.
 *
 * @param base - The base type.
 * @param values - The members.
 * @returns Their cells, in order.
 */
const membersAt = <B extends CellBase>(
  base: B,
  values: readonly Scalars[B][],
): readonly QtiSingle[] => values.map((member) => cellAt(base, member));

/**
 * A container's members as cells.
 *
 * @param value - The container.
 * @returns Its members' cells, in its order.
 */
const membersOf = (value: CellContainer): readonly QtiSingle[] =>
  membersAt(value.base, value.values);

/**
 * A present file at the ledger's boundary, a broken grade: the only frontend posts no file, so no
 * value the grade computes holds one.
 *
 * @param variable - The variable whose value holds it.
 * @returns A defect.
 */
const fileValue = (variable: string) =>
  Effect.die(`${variable}'s value holds a file, which no value the ledger records can`);

/**
 * A single the ledger holds, where it is no file.
 *
 * @param variable - Its variable, which names a file's defect.
 * @param value - The single.
 * @returns It as a cell's single; a file dies ({@link fileValue}).
 */
const cellSingleOf = (
  variable: string,
  value: Extract<Value, { readonly kind: "single" }>,
): Effect.Effect<CellSingle> =>
  value.base === "file" ? fileValue(variable) : Effect.succeed(value);

/**
 * A value the ledger holds, where it holds no present file: processing's `Value` narrowed to
 * {@link CellValue}, NULL of any type among them.
 *
 * @param variable - Its variable, which names a file's defect.
 * @param value - The value.
 * @returns It as a cell value; a present file dies ({@link fileValue}).
 */
const cellValueOf = (variable: string, value: Value): Effect.Effect<CellValue> => {
  switch (value.kind) {
    case "null": {
      return Effect.succeed(value);
    }
    case "single": {
      return cellSingleOf(variable, value);
    }
    case "multiple":
    case "ordered": {
      return value.base === "file" ? fileValue(variable) : Effect.succeed(value);
    }
    case "record": {
      const [first, ...rest] = value.fields;
      const fieldOf = ({ name, value: member }: RecordField) =>
        Effect.map(cellSingleOf(variable, member), (cell): CellField => ({ name, value: cell }));

      return Effect.map(
        Effect.all({ head: fieldOf(first), tail: Effect.all(rest.map((field) => fieldOf(field))) }),
        ({ head, tail }): CellRecord => ({ fields: [head, ...tail], kind: "record" }),
      );
    }
  }
};

/**
 * The rows of variables' values the ledger holds.
 *
 * @param values - Each variable and its value.
 * @returns The rows of every cardinality.
 */
const rowsOfCells = (values: readonly (readonly [string, CellValue])[]): CellRows => {
  const singles: { readonly value: QtiSingle; readonly variable: string }[] = [];
  const multiples: {
    readonly count: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }[] = [];
  const ordereds: {
    readonly place: bigint;
    readonly value: QtiSingle;
    readonly variable: string;
  }[] = [];
  const fields: { readonly field: string; readonly value: QtiSingle; readonly variable: string }[] =
    [];

  for (const [variable, value] of values) {
    switch (value.kind) {
      case "null": {
        break;
      }
      case "single": {
        singles.push({ value: cellOf(value), variable });
        break;
      }
      case "multiple": {
        const counted = new Map<string, { readonly cell: QtiSingle; count: bigint }>();

        for (const cell of membersOf(value)) {
          const identity = identityOf(cell);
          const seen = counted.get(identity);

          if (seen === undefined) {
            counted.set(identity, { cell, count: 1n });
          } else {
            seen.count += 1n;
          }
        }

        for (const { cell, count } of counted.values()) {
          multiples.push({ count, value: cell, variable });
        }

        break;
      }
      case "ordered": {
        for (const [place, cell] of membersOf(value).entries()) {
          ordereds.push({ place: BigInt(place), value: cell, variable });
        }

        break;
      }
      case "record": {
        for (const { name, value: member } of value.fields) {
          fields.push({ field: name, value: cellOf(member), variable });
        }

        break;
      }
    }
  }

  return { fields, multiples, ordereds, singles };
};

/**
 * The rows of variables' values, as the grade hands them: each a single's row, a multiple's
 * distinct values each with its `count`, an ordered's values at their `place` from 0 and a record's
 * fields each by its `field`; NULL none.
 *
 * @param values - Each variable's value.
 * @returns The rows of every cardinality; a present file dies, a broken grade ({@link fileValue}).
 */
export const rowsOf = (values: ReadonlyMap<string, Value>): Effect.Effect<CellRows> =>
  Effect.map(
    Effect.all(
      [...values].map(([variable, value]) =>
        Effect.map(cellValueOf(variable, value), (cell) => [variable, cell] as const),
      ),
    ),
    (cells) => rowsOfCells(cells),
  );

/**
 * A snapshot's value rows as an application's read attaches them: its singles, multiples (each
 * distinct value with its `count`), ordereds (each value at its `place`, in place order, as they
 * arrive) and record fields (each by its `field`), each row its variable and its cell.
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
 * Whether a declared base type is one a cell holds: every one but file, whose variable is always
 * NULL here.
 *
 * @param base - The declared base type.
 * @returns Whether a cell holds it.
 */
export const isCellBase = (base: BaseType): base is CellBase => base !== "file";

/**
 * How a variable's cells of each cardinality but a record's are read from its rows.
 */
type CellsByCardinality = {
  readonly [C in "single" | ContainerCardinality]: (rows: ValueRows) => readonly QtiSingle[];
};

/**
 * A variable's cells of each cardinality but a record's, in their order: a multiple's each distinct
 * value its count of times.
 */
const cellsOf: CellsByCardinality = {
  multiple: (rows) =>
    rows.multiple.flatMap(({ count, value }) => Array.from({ length: Number(count) }, () => value)),
  ordered: (rows) => rows.ordered.map(({ value }) => value),
  single: (rows) => rows.single.map(({ value }) => value),
};

/**
 * One variable's value from its rows, of its declared type: NULL of that type where it has none.
 *
 * @param type - The variable's declared type.
 * @param rows - Its rows, every one of its variable.
 * @returns The value; a cell of another base type than its declaration's, or a cell of a file-typed
 *   variable, dies.
 */
export const valueOf = (type: ValueType, rows: ValueRows): Effect.Effect<Value> => {
  if (type.cardinality === "record") {
    return Effect.map(
      Effect.all(
        rows.record.map(({ field, value }) =>
          Effect.map(fieldSingleOf(value), (member): RecordField => ({
            name: field,
            value: member,
          })),
        ),
      ),
      (fields) => recordOf(fields),
    );
  }

  const { base } = type;
  const cells = cellsOf[type.cardinality](rows);
  const [first] = cells;

  if (first === undefined) {
    return Effect.succeed(nullOf(type));
  }

  if (!isCellBase(base)) {
    return misdeclared(base, first);
  }

  const reader = readers[base];

  return type.cardinality === "single"
    ? reader.single(first)
    : reader.container(type.cardinality, cells);
};

/**
 * A snapshot's values by variable, each of its declaration's type: what its rows hold, read through
 * {@link valueOf}, NULL of the declared type where a variable holds none.
 *
 * @param declared - Each variable the snapshot's item declares, with its declared type.
 * @param rows - The snapshot's rows, as its read attaches them.
 * @returns Each declared variable's value.
 */
export const valuesOf = (
  declared: readonly { readonly type: ValueType; readonly variable: string }[],
  rows: ValueRows,
): Effect.Effect<ReadonlyMap<string, Value>> => {
  const byVariable = new Map<
    string,
    { -readonly [K in keyof ValueRows]: ValueRows[K][number][] }
  >();
  const of = (variable: string) => {
    const held = byVariable.get(variable);

    if (held !== undefined) {
      return held;
    }

    const fresh = { multiple: [], ordered: [], record: [], single: [] };

    byVariable.set(variable, fresh);

    return fresh;
  };

  for (const row of rows.single) {
    of(row.variable).single.push(row);
  }

  for (const row of rows.multiple) {
    of(row.variable).multiple.push(row);
  }

  for (const row of rows.ordered) {
    of(row.variable).ordered.push(row);
  }

  for (const row of rows.record) {
    of(row.variable).record.push(row);
  }

  const none: ValueRows = { multiple: [], ordered: [], record: [], single: [] };

  return Effect.map(
    Effect.all(
      declared.map(({ type, variable }) =>
        Effect.map(
          valueOf(type, byVariable.get(variable) ?? none),
          (value) => [variable, value] as const,
        ),
      ),
    ),
    (entries) => new Map(entries),
  );
};
