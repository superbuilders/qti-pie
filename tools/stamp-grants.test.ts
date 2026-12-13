/**
 * A committed installation grants execution of a stamp function to exactly the roles that insert
 * into a relation its unit clocks, and of a head function to none. grizzle stamps an instant, a
 * unit's clock and a place by functions of its library (`__stamp_*`, `__head_*`), which read the
 * server's clock and the caller's own unit. Since grizzle `be82bc08` a stamp is granted to the
 * roles that insert into its clocked relations, by design (grizzle NC-HEAD-GRANT, ruled
 * 2026-12-11): a direct call sets no instant and writes no row, it inserts only unstamped heads,
 * which read as no head, and takes a row lock, which any login can already take by an advisory
 * lock; and since grizzle 3916d0aa it returns the keys it stamped and their instants alone, never
 * a head's `__stamper`, so no role that may call it learns whether another key was stamped. Any
 * other role that could run one, any grant of more than EXECUTE, or a stamp returning a head's
 * row, is outside that ruling.
 *
 * The installations whose migrations a package commits (pantry's, checks', Timeback's) have no
 * database in this suite, so the oracle is their SQL, read whole: every statement of every file of
 * every migration folder, split as PostgreSQL splits it (outside quotes, dollar-quoted bodies and
 * comments). A stamp's unit is the head table its body inserts into; a relation the unit
 * clocks is one whose `__clocked` trigger runs a function that inserts into that head table; a role
 * inserts into it when a `GRANT` gives it INSERT or ALL on the table. A statement that grants on a
 * stamp beyond that, on a head function, on every function or routine of a schema, or by default
 * privilege on functions, is refused. The scan states which stamps it read and that each has a
 * clocked relation, so it never passes over none. The ledger's composition, installed by its suite,
 * is held by PostgreSQL's own privilege check (`packages/ledger/src/stamp-grants.db.test.ts`).
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { globSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * The repository's root.
 */
const root = path.resolve(import.meta.dirname, "..");

/**
 * A quoted, schema-qualified name as the drafts spell one.
 */
const qualified = '"[a-z_0-9]+"\\."[a-z_0-9]+"';

/**
 * A stamp function the migrations create, by its quoted name, and the head table its body inserts
 * into: its unit's, which the stamp stamps (since grizzle 3916d0aa it returns the stamped keys and
 * instants alone, never the head's row).
 */
const createdStamp = regex.as(
  `^CREATE (?:OR REPLACE )?FUNCTION ("[a-z_0-9]+"\\."__stamp_[a-z_0-9]+")\\(.*? INSERT INTO (${qualified}) AS `,
  "iu",
);

/**
 * A head function the migrations create, by its quoted name.
 */
const createdHead = regex(
  '^CREATE (?:OR REPLACE )?FUNCTION ("[a-z_0-9]+"\\."__head_[a-z_0-9]+")',
  "iu",
);

/**
 * A function the migrations create, by its quoted name, beside its whole statement.
 */
const createdFunction = regex(`^CREATE (?:OR REPLACE )?FUNCTION (${qualified})\\(`, "iu");

/**
 * A relation's clock trigger: the relation, and the function it runs.
 */
const clockTrigger = regex(
  `^CREATE TRIGGER "__clocked" AFTER INSERT ON (${qualified}) .*EXECUTE FUNCTION (${qualified})\\(\\)$`,
  "iu",
);

/**
 * An object a folder moves to another schema (grizzle 195's `__grizzle_<root>` crossing): its
 * quoted name as created, and the schema it moves to. The object keeps its identity, so a trigger
 * or a grant that named it before the move still reaches it.
 */
const movedObject = regex(
  `^ALTER (?:FUNCTION|TABLE|TYPE|DOMAIN|SEQUENCE|VIEW|AGGREGATE) (${qualified})(?:\\(.*\\))? SET SCHEMA ("[a-z_0-9]+")$`,
  "iu",
);

/**
 * A grant of privileges on tables: the privileges, the tables, the grantees.
 */
const tableGrant = regex("^GRANT (.+?) ON TABLE (.+?) TO (.+)$", "iu");

/**
 * A grant of EXECUTE alone on functions: the functions, the grantees.
 */
const executeGrant = regex("^GRANT EXECUTE ON FUNCTION (.+) TO (.+)$", "iu");

/**
 * A statement that grants execution broadly: on every function or routine of a schema, or by
 * default privilege on functions or routines.
 */
const broadGrant = regex.as(
  "^(?:GRANT\\b.*\\bON ALL (?:FUNCTIONS|ROUTINES) IN SCHEMA\\b|ALTER DEFAULT PRIVILEGES\\b.*\\bGRANT\\b.*\\bON (?:FUNCTIONS|ROUTINES)\\b)",
  "iu",
);

/**
 * Each statement of a migration file, its white space collapsed: PostgreSQL ends a statement at a
 * semicolon outside a quoted string, a quoted name, a dollar-quoted body and a comment.
 *
 * @param sql - The file's text.
 * @returns Its statements.
 */
const statementsOf = (sql: string): readonly string[] => {
  const statements: string[] = [];
  let start = 0;
  let at = 0;
  while (at < sql.length) {
    const char = sql[at];
    if (char === "'" || char === '"') {
      const close = sql.indexOf(char, at + 1);
      at = close === -1 ? sql.length : close + 1;
    } else if (char === "-" && sql[at + 1] === "-") {
      const close = sql.indexOf("\n", at);
      at = close === -1 ? sql.length : close + 1;
    } else if (char === "$") {
      const tag = regex("^\\$[a-z_]*\\$", "iu").exec(sql.slice(at))?.[0];
      if (tag === undefined) {
        at += 1;
      } else {
        const close = sql.indexOf(tag, at + tag.length);
        at = close === -1 ? sql.length : close + tag.length;
      }
    } else if (char === ";") {
      statements.push(sql.slice(start, at));
      at += 1;
      start = at;
    } else {
      at += 1;
    }
  }
  statements.push(sql.slice(start));

  return statements
    .map((statement) =>
      statement
        .replaceAll(regex("^\\s*--.*$", "gmu"), "")
        .replaceAll(regex("\\s+", "gu"), " ")
        .trim(),
    )
    .filter((statement) => statement !== "");
};

/**
 * The grantees of a grant's `TO` list, each as written.
 *
 * @param list - The list.
 * @returns The grantees.
 */
const granteesOf = (list: string): readonly string[] =>
  list
    .replace(regex(" WITH .*$", "iu"), "")
    .split(",")
    .map((grantee) => grantee.trim());

describe("the committed installations", () => {
  it("grant a stamp to exactly the roles that insert into a relation its unit clocks, and nothing else", () => {
    const installations = globSync("packages/*/migrations/*/", { cwd: root }).toSorted();
    const read = installations.map((installation) => {
      const statements = globSync(`${installation}/*/*.sql`, { cwd: root })
        .toSorted()
        .flatMap((file) =>
          statementsOf(readFileSync(path.join(root, file), "utf8")).map(
            (statement) => [file, statement] as const,
          ),
        );
      const movedTo = new Map<string, string>(
        statements.flatMap(([, statement]) => {
          const [, from, schema] = movedObject.exec(statement) ?? [];

          return from === undefined || schema === undefined
            ? []
            : [[from, `${schema}.${from.slice(from.indexOf('"."') + 2)}`] as const];
        }),
      );
      const current = (name: string): string => {
        const next = movedTo.get(name);

        return next === undefined || next === name ? name : current(next);
      };
      const headOfStamp = new Map(
        statements.flatMap(([, statement]) => {
          const [, stamp, head] = createdStamp.exec(statement) ?? [];

          return stamp === undefined || head === undefined
            ? []
            : [[current(stamp), current(head)] as const];
        }),
      );
      const heads = new Set(
        statements.flatMap(([, statement]) => {
          const [, head] = createdHead.exec(statement) ?? [];

          return head === undefined ? [] : [current(head)];
        }),
      );
      const bodies = new Map(
        statements.flatMap(([, statement]) => {
          const [, name] = createdFunction.exec(statement) ?? [];

          return name === undefined ? [] : [[current(name), statement] as const];
        }),
      );
      const clocked = (head: string): readonly string[] =>
        statements.flatMap(([, statement]) => {
          const [, relation, guard] = clockTrigger.exec(statement) ?? [];

          return relation !== undefined &&
            guard !== undefined &&
            (bodies.get(current(guard)) ?? "").includes(`INSERT INTO ${head} `)
            ? [current(relation)]
            : [];
        });
      const inserters = (relations: readonly string[]): ReadonlySet<string> =>
        new Set(
          statements.flatMap(([, statement]) => {
            const [, privileges = "", tables = "", grantees = ""] =
              tableGrant.exec(statement) ?? [];
            const inserts = regex("\\b(?:INSERT|ALL)\\b", "iu").test(privileges);

            return inserts &&
              relations.some((relation) => tables.split(", ").map(current).includes(relation))
              ? granteesOf(grantees)
              : [];
          }),
        );
      const allowed = new Map(
        [...headOfStamp].map(([stamp, head]) => [stamp, inserters(clocked(head))] as const),
      );

      return {
        allowed,
        current,
        headOfStamp,
        heads,
        installation,
        movedTo,
        statements,
        units: clocked,
      };
    });

    assert.isNotEmpty(
      read.flatMap(({ headOfStamp }) => [...headOfStamp.keys()]),
      "the committed installations create stamp functions (Timeback's key), so the scan reads some",
    );
    assert.deepStrictEqual(
      read.flatMap(({ statements }) =>
        statements.flatMap(([file, statement]) => {
          const returns = regex
            .as(
              `^CREATE (?:OR REPLACE )?FUNCTION "[a-z_0-9]+"\\."__stamp_[a-z_0-9]+"\\(.*?\\) RETURNS (.*?) LANGUAGE `,
              "iu",
            )
            .exec(statement)?.[1];

          return returns !== undefined &&
            (returns.includes("__stamper") || returns.startsWith("SETOF"))
            ? [`${file}: ${returns.slice(0, 120)}`]
            : [];
        }),
      ),
      [],
      "a stamp returns its stamped keys and instants alone, never a head's row or its __stamper (grizzle 3916d0aa)",
    );
    assert.deepStrictEqual(
      read.flatMap(({ headOfStamp, installation, units }) =>
        [...headOfStamp]
          .filter(([, head]) => units(head).length === 0)
          .map(([stamp]) => `${installation}: ${stamp}`),
      ),
      [],
      "each stamp's unit clocks a relation, by a __clocked trigger that inserts into its head table",
    );
    assert.deepStrictEqual(
      read.flatMap(({ allowed, current, heads, movedTo, statements }) =>
        statements.flatMap(([file, statement]) => {
          const named = [...allowed.keys(), ...heads, ...movedTo.keys()]
            .filter((name) => statement.includes(`${name}(`))
            .map(current)
            .filter((name) => allowed.has(name) || heads.has(name));
          const refused =
            broadGrant.test(statement) ||
            (regex("^GRANT\\b", "iu").test(statement) &&
              named.length > 0 &&
              ((): boolean => {
                const [, , grantees = ""] = executeGrant.exec(statement) ?? [];

                return (
                  grantees === "" ||
                  named.some((name) =>
                    granteesOf(grantees).some((role) => !(allowed.get(name)?.has(role) ?? false)),
                  )
                );
              })());

          return refused ? [`${file}: ${statement.slice(0, 200)}`] : [];
        }),
      ),
      [],
      "a role may execute a stamp only where it inserts into a relation the stamp's unit clocks, and no head function (grizzle NC-HEAD-GRANT)",
    );
  });
});
