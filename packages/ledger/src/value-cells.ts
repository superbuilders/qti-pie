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
 *   seconds a double, a point its `x` and `y`, a directed pair its `source` and `target`, a pair
 *   its identifiers in code-point order (`least`, `greatest`), so its two orders are one value, and
 *   a file its octets' `digest` (32 bytes, from and to processing's 64 lowercase hex digits), its
 *   `contentType` and its `name`.
 * - A multiple's distinct values are distinct as the cell's one equality, its identity, tells them
 *   apart ({@link identityOf}): a pair in either order is one value, and a double is its IEEE 754
 *   value, `-0` and `0` two values, every NaN one, and a file is its digest, its content type and
 *   its name together.
 *
 * The rows read back are typed structurally ({@link ValueRows}): each application's read attaches a
 * snapshot's rows in this form, and they are its own database's, typed from their columns, so they
 * are converted here and never parsed; the database holds each variable's cells to its declared
 * cardinality and base type at COMMIT (the ledger's "Declared type" laws), so a cell of another
 * base type than its declaration's is a broken contract the read dies on.
 *
 * @module
 */
import * as gRun from "@bjornpagen/grizzle/run";
import { compareCodePoints } from "@qti-pie/crust/text.ts";
import { container, isText, nullOf, recordOf, single } from "@qti-pie/processing/value.ts";
import type {
  BaseType,
  Container,
  ContainerCardinality,
  ContainerOf,
  Null,
  RecordField,
  Scalars,
  Single,
  SingleOf,
  Text,
  Value,
  ValueType,
} from "@qti-pie/processing/value.ts";
import { Effect, Match } from "effect";
import type { QtiSingle } from "#ledger/scalars.ts";

/**
 * How each base type's scalar is written as its cell: a file's digest read from its hex, which
 * dies where the hex is no SHA-256's ({@link fileDigestOf}).
 */
type CellWriters = {
  readonly [B in BaseType]: (value: Scalars[B]) => Effect.Effect<QtiSingle>;
};

/**
 * A file's digest as its cell holds it, its 32 bytes, from the 64 lowercase hexadecimal digits
 * processing holds: any other text is no digest of the file's octets, a broken contract.
 *
 * @param file - The file.
 * @returns Its digest's bytes.
 */
const fileDigestOf = (file: Scalars["file"]): Effect.Effect<gRun.Sha256> => {
  const read = gRun.Sha256.fromHex(file.digest.sha256);

  return read.tag === "Read"
    ? Effect.succeed(read.value)
    : Effect.die(
        `a file's digest is ${JSON.stringify(file.digest.sha256)}, not a SHA-256's 64 lowercase hexadecimal digits`,
      );
};

/**
 * The cell of each base type's scalar.
 */
const cellOfScalar: CellWriters = {
  boolean: (value) => Effect.succeed({ tag: "boolean", value }),
  directedPair: ({ source, target }) => Effect.succeed({ source, tag: "directedPair", target }),
  duration: (value) => Effect.succeed({ tag: "duration", value }),
  file: (file) =>
    Effect.map(fileDigestOf(file), (digest) => ({
      contentType: file.contentType,
      digest,
      name: file.name,
      tag: "file",
    })),
  float: (value) => Effect.succeed({ tag: "float", value }),
  identifier: (value) => Effect.succeed({ tag: "identifier", value }),
  integer: (value) => Effect.succeed({ tag: "integer", value }),
  pair: ({ first, second }) =>
    Effect.succeed(
      compareCodePoints(first, second) <= 0
        ? { greatest: second, least: first, tag: "pair" }
        : { greatest: first, least: second, tag: "pair" },
    ),
  point: ({ x, y }) => Effect.succeed({ tag: "point", x, y }),
  string: (value) => Effect.succeed({ tag: "string", value }),
  uri: (value) => Effect.succeed({ tag: "uri", value }),
};

/**
 * The cell of a scalar of a base type.
 *
 * @param base - The base type.
 * @param value - The scalar.
 * @returns Its cell.
 */
const cellAt = <B extends BaseType>(base: B, value: Scalars[B]): Effect.Effect<QtiSingle> => {
  const cellOfIt: (typeof cellOfScalar)[B] = cellOfScalar[base];

  return cellOfIt(value);
};

/**
 * A single value's cell.
 *
 * @param value - The single.
 * @returns Its cell; a file whose digest is no SHA-256's hex dies ({@link fileDigestOf}).
 */
export const cellOf = (value: Single): Effect.Effect<QtiSingle> => cellAt(value.base, value.value);

/**
 * A cell of another base type than its variable's declaration states: the "Declared type" laws
 * hold every cell to its declaration's, so this is a broken contract.
 *
 * @param declared - What the declaration states.
 * @param cell - The cell.
 * @returns A defect.
 */
const misdeclared = (declared: string, cell: QtiSingle) =>
  Effect.die(`a ${cell.tag} cell stands where its declaration states ${declared}`);

/**
 * A cell's text as processing's `Text`: a cell's identifier, string, URI, pair members and file's
 * content type and name are of one character or more by their columns' domains, so an empty one is
 * a broken contract.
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
  readonly [B in BaseType]: (cell: QtiSingle) => Effect.Effect<Scalars[B]>;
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
  file: (cell) =>
    cell.tag === "file"
      ? Effect.map(
          Effect.all([textOf(cell, cell.contentType), textOf(cell, cell.name)]),
          ([contentType, name]) => ({
            contentType,
            digest: { sha256: gRun.Sha256.toHex(cell.digest) },
            name,
          }),
        )
      : misdeclared("file", cell),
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
const scalarAt = <B extends BaseType>(base: B, cell: QtiSingle): Effect.Effect<Scalars[B]> => {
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
export const singleOf = <B extends BaseType>(
  base: B,
  cell: QtiSingle,
): Effect.Effect<SingleOf<B>> => Effect.map(scalarAt(base, cell), (value) => single(base, value));

/**
 * How a base type's values are read from its cells: a single from its one cell, a container from
 * its members' cells, NULL of the container's type where it has none.
 */
interface Reader<B extends BaseType> {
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
const readerOf = <B extends BaseType>(base: B): Reader<B> => ({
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
type Readers = { readonly [B in BaseType]: Reader<B> };

/**
 * Each base type's reader, so a declared base type read at run time keeps its values' types.
 */
const readers: Readers = {
  boolean: readerOf("boolean"),
  directedPair: readerOf("directedPair"),
  duration: readerOf("duration"),
  file: readerOf("file"),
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
 * type.
 *
 * @param cell - The field's cell.
 * @returns Its single.
 */
const fieldSingleOf = (cell: QtiSingle): Effect.Effect<Single> =>
  Match.value(cell).pipe(
    Match.discriminatorsExhaustive("tag")({
      boolean: (it) => singleOf("boolean", it),
      directedPair: (it) => singleOf("directedPair", it),
      duration: (it) => singleOf("duration", it),
      file: (it) => singleOf("file", it),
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
export const declaredSingleOf = (base: BaseType, cell: QtiSingle): Effect.Effect<Single> =>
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
 * and each of its fields, a double by {@link doubleImage} and a digest by its hex, so the distinct
 * values of a multiple are the ledger's.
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
        file: ({ contentType, digest, name, tag }) => [
          tag,
          gRun.Sha256.toHex(digest),
          contentType,
          name,
        ],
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
const membersAt = <B extends BaseType>(
  base: B,
  values: readonly Scalars[B][],
): Effect.Effect<readonly QtiSingle[]> => Effect.all(values.map((member) => cellAt(base, member)));

/**
 * A container's members as cells.
 *
 * @param value - The container.
 * @returns Its members' cells, in its order.
 */
const membersOf = (value: Container): Effect.Effect<readonly QtiSingle[]> =>
  membersAt(value.base, value.values);

/**
 * One variable's value as its cells, by cardinality: a single its one cell, a container its
 * members' in order, a record its fields' by name, NULL none.
 */
type ValueCells =
  | { readonly cell: QtiSingle; readonly kind: "single" }
  | { readonly cells: readonly QtiSingle[]; readonly kind: "multiple" | "ordered" }
  | {
      readonly fields: readonly { readonly cell: QtiSingle; readonly name: string }[];
      readonly kind: "record";
    }
  | { readonly kind: "null" };

/**
 * A value's cells.
 *
 * @param value - The value.
 * @returns Its cells; a file whose digest is no SHA-256's hex dies ({@link fileDigestOf}).
 */
const valueCellsOf = (value: Value): Effect.Effect<ValueCells> => {
  switch (value.kind) {
    case "null": {
      return Effect.succeed({ kind: "null" });
    }
    case "single": {
      return Effect.map(cellOf(value), (cell) => ({ cell, kind: "single" }));
    }
    case "multiple":
    case "ordered": {
      return Effect.map(membersOf(value), (cells) => ({ cells, kind: value.kind }));
    }
    case "record": {
      return Effect.map(
        Effect.all(
          value.fields.map(({ name, value: member }) =>
            Effect.map(cellOf(member), (cell) => ({ cell, name })),
          ),
        ),
        (fields) => ({ fields, kind: "record" }),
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
const rowsOfCells = (values: readonly (readonly [string, ValueCells])[]): CellRows => {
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
        singles.push({ value: value.cell, variable });
        break;
      }
      case "multiple": {
        const counted = new Map<string, { readonly cell: QtiSingle; count: bigint }>();

        for (const cell of value.cells) {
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
        for (const [place, cell] of value.cells.entries()) {
          ordereds.push({ place: BigInt(place), value: cell, variable });
        }

        break;
      }
      case "record": {
        for (const { cell, name } of value.fields) {
          fields.push({ field: name, value: cell, variable });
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
 * @returns The rows of every cardinality; a file whose digest is no SHA-256's hex dies
 *   ({@link fileDigestOf}).
 */
export const rowsOf = (values: ReadonlyMap<string, Value>): Effect.Effect<CellRows> =>
  Effect.map(
    Effect.all(
      [...values].map(([variable, value]) =>
        Effect.map(valueCellsOf(value), (cells) => [variable, cells] as const),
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
 * @returns The value; a cell of another base type than its declaration's dies.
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
