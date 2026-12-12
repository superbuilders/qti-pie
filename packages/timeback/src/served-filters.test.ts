/**
 * No served filter member reads `LiveEntry` at a kind its SQL states as a constant (lane
 * ITEM-FACET): a list's kind is its call's parameter, and every other key a filter's statement
 * reads is reached from a row it already holds, by that row's own kind, so no statement walks or
 * probes a kind it did not name. The leg this forbids, a `LiveEntry` alias compared with a literal
 * kind, is how an item's test facets were read before (`itemFacetHolds`, a correlated walk of the
 * live tests, every test of the store for each item a page read); the oracle is the committed
 * served files themselves, every statement of every `filter*` member of each login, as grizzle
 * renders them, with `LiveEntry`'s table named by the committed structure.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Schema } from "effect";

/**
 * The committed migrations' folder.
 */
const migrations = path.resolve(import.meta.dirname, "..", "migrations", "qti");

/**
 * The logins whose served files the check reads.
 */
const logins = [
  "timeback_loader_app",
  "timeback_metadata_app",
  "timeback_reader_app",
  "timeback_scan_app",
  "timeback_writer_app",
] as const;

/**
 * A served file as far as the check reads it: its shared values, which a `~s:<n>` string names,
 * and each role's members, each with its name and whatever else it holds.
 */
const Served = Schema.Struct({
  roles: Schema.Struct({
    "~a": Schema.Array(
      Schema.Struct({
        members: Schema.Struct({
          "~a": Schema.Array(Schema.Record(Schema.String, Schema.Unknown)),
        }),
      }),
    ),
  }),
  shared: Schema.Array(Schema.Unknown),
});

/**
 * The marker of a shared value's reference, `~s:` and its index.
 */
const sharedMarker = "~s:";

/**
 * `LiveEntry`'s table, as the committed structure's comment on its key names it.
 *
 * @returns Its schema-qualified name, quoted as the served SQL writes it.
 */
const liveEntryTable = (): string => {
  const structure = readFileSync(path.join(migrations, "1_init", "02-structure.sql"), "utf8");
  const line = structure.split("\n").find((one) => one.includes(" IS 'key LiveEntry("));
  const table = line?.split(" ON ")[1]?.split(" IS ")[0];
  if (table === undefined) {
    throw new Error(
      "02-structure.sql names no key of LiveEntry: regenerate the migrations with grizzle generate",
    );
  }

  return table;
};

/**
 * Each string a value holds, at any depth, its shared values resolved.
 *
 * @param value - The value.
 * @param shared - The file's shared values.
 * @returns The strings.
 */
const stringsOf = (value: unknown, shared: ReadonlyArray<unknown>): ReadonlyArray<string> => {
  if (typeof value === "string") {
    const index = value.startsWith(sharedMarker)
      ? Number(value.slice(sharedMarker.length))
      : Number.NaN;

    return Number.isInteger(index) ? stringsOf(shared[index], shared) : [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap((one) => stringsOf(one, shared));
  }
  if (typeof value === "object" && value !== null) {
    return Object.values(value).flatMap((one) => stringsOf(one, shared));
  }

  return [];
};

/**
 * Whether a text is one or more ASCII digits.
 *
 * @param text - The text.
 * @returns Whether it is.
 */
const isDigits = (text: string): boolean =>
  text.length > 0 && Array.from(text, (char) => char >= "0" && char <= "9").every(Boolean);

/**
 * The legs of a statement that compare a `LiveEntry` alias's kind with a literal: each alias the
 * statement gives `LiveEntry`'s table, and each `"<alias>"."kind" = <digits>::smallint` of it.
 *
 * @param statement - The statement's text.
 * @param table - `LiveEntry`'s table.
 * @returns Each such comparison.
 */
const literalKindLegsOf = (statement: string, table: string): ReadonlyArray<string> => {
  const aliases = new Set(
    statement
      .split(`${table} AS "`)
      .slice(1)
      .map((rest) => rest.slice(0, rest.indexOf('"'))),
  );

  return [...aliases].flatMap((alias) =>
    statement
      .split(`"${alias}"."kind" = `)
      .slice(1)
      .map((rest) => rest.slice(0, rest.indexOf("::smallint")))
      .filter(isDigits)
      .map((bound) => `"${alias}"."kind" = ${bound}::smallint`),
  );
};

describe("the served filter members", () => {
  it("read LiveEntry at no literal kind, and no statement names itemFacetHolds", () => {
    const table = liveEntryTable();
    const filters = logins.flatMap((login) => {
      const served = Schema.decodeUnknownSync(Served)(
        JSON.parse(readFileSync(path.join(migrations, "served", `${login}.json`), "utf8")),
      );

      return served.roles["~a"].flatMap((role) =>
        role.members["~a"].flatMap((member) => {
          const [name = ""] = stringsOf(member["name"], served.shared);

          return name.startsWith("filter")
            ? [
                {
                  name: `${login} ${name}`,
                  statements: stringsOf(member, served.shared).filter((text) =>
                    text.includes("SELECT"),
                  ),
                },
              ]
            : [];
        }),
      );
    });
    const offending = filters.flatMap(({ name, statements }) => {
      const legs = statements.flatMap((statement) => literalKindLegsOf(statement, table));
      const named = statements.some((statement) => statement.includes("itemFacetHolds"));

      return legs.length > 0 || named
        ? [
            `${name}: ${String(legs.length)} literal-kind LiveEntry legs${named ? ", itemFacetHolds" : ""}`,
          ]
        : [];
    });

    assert.isAbove(filters.length, 0, "the served files hold filter members to check");
    assert.deepStrictEqual(offending, [], "filter members reading LiveEntry at a literal kind");
  });
});
