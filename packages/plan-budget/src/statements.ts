/**
 * How many entries pg_stat_statements must hold while one call of a login is measured, bounded from
 * above by the installation alone, so a cluster sized by it never evicts what the call's sums read.
 *
 * The measurement resets the extension's entries before each measured call
 * (`#plan-budget/actions.ts` measurePrepared), so what must fit is one call's queries, never a
 * run's: a run's are unbounded by the installation, since grizzle assembles each parted write's
 * text from the units its call sends (runtime/write/parted.ts), one queryid per subset of them.
 * With the database tracking every level (`pg_stat_statements.track = all`) and its planning
 * (`track_planning`), PostgreSQL makes an entry for each query it plans or runs, at any level, so
 * one call's are at most:
 *
 * - The runtime's own texts, every one its served file holds ({@link runtimeTextsOf});
 * - The most statements one program sends, each in the one form its call assembles;
 * - Every query a function of the installation can plan: each statement of a `sql` body (a
 *   SQL-standard one's `RETURN` one, and a `BEGIN ATOMIC` one's each), and in a `plpgsql` body
 *   every expression and statement its compiler plans through SPI, bounded by the tokens that open
 *   one ({@link plpgsqlQueriesOf});
 * - And the referential integrity triggers' queries, {@link referentialPlans} kinds per foreign key.
 *
 * The harness's own statements take none: its superuser sessions on the measured database track
 * nothing (`#ledger/budget/work.ts`). Every body is read from the installation's committed
 * migration by grizzle's own lexer, which reads a dollar-quoted body as one token and a long body
 * as one run of escaped string constants, decoded here as PostgreSQL decodes them, so a comment or
 * a quote in a body is read where the server reads it.
 *
 * @module
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { lex, splitStatements } from "@bjornpagen/grizzle-engine/internal/plan/migration.ts";
import type { Token } from "@bjornpagen/grizzle-engine/internal/plan/migration.ts";
import { regex } from "arkregex";
import { Effect, Schema } from "effect";
import type pg from "pg";
import { actionsOf, runtimeTextsOf } from "#plan-budget/served.ts";

/**
 * The kinds of query PostgreSQL's referential integrity triggers plan for one foreign key.
 *
 * @limitKind derived
 * @owner the planning budget's statement bound (#plan-budget/statements.ts)
 * @unit queries per foreign key
 * @scope every foreign key of a measured installation
 * @derivation PostgreSQL's src/backend/utils/adt/ri_triggers.c, RI_PLAN_CHECK_LOOKUPPK through
 *   RI_PLAN_SETDEFAULT_ONUPDATE, its ten plan kinds, of which a key's triggers plan some
 */
export const referentialPlans = 10;

/**
 * A body of the installation's functions the bound cannot read.
 */
export class BodyUnreadable extends Schema.TaggedError<BodyUnreadable>()("BodyUnreadable", {
  file: Schema.String,
  reason: Schema.String,
}) {
  /**
   * The migration file and why.
   */
  override get message(): string {
    return `A function body of ${this.file} is unreadable to the statement bound (${this.reason}): its queries cannot be bounded.`;
  }
}

/**
 * A cluster whose pg_stat_statements holds fewer entries than one measured call can make.
 */
export class StatementsUndersized extends Schema.TaggedError<StatementsUndersized>()(
  "StatementsUndersized",
  {
    bound: Schema.Number,
    max: Schema.Number,
  },
) {
  /**
   * The setting and the bound it must reach.
   */
  override get message(): string {
    return `The cluster's pg_stat_statements.max is ${String(this.max)}, below the ${String(this.bound)} entries one measured call of the installation can make: set it to the installation's bound (statementBoundOf) at the cluster's start.`;
  }
}

/**
 * The bound, by its parts, and their sum.
 */
export interface StatementBound {
  readonly runtime: number;
  readonly program: number;
  readonly functions: number;
  readonly foreignKeys: number;
  readonly total: number;
}

/**
 * The words that each open at most one expression of a plpgsql body: a condition (`IF`, `ELSIF`,
 * `WHILE`, `WHEN`, `UNTIL`, `ASSERT`), a `CASE` statement's selector, a `RETURN`'s value, an
 * `EXECUTE`'s command and a `USING` list's first member.
 */
const openingWords: ReadonlySet<string> = new Set([
  "ASSERT",
  "CASE",
  "ELSIF",
  "EXECUTE",
  "IF",
  "RETURN",
  "UNTIL",
  "USING",
  "WHEN",
  "WHILE",
]);

/**
 * The loops, each of whose headers opens at most three expressions: a `FOR`'s query, or its range's
 * two ends and its step; a `FOREACH`'s array and its slice.
 */
const loopWords: ReadonlySet<string> = new Set(["FOR", "FOREACH"]);

/**
 * The expressions a loop header opens, at most.
 *
 * @limitKind derived
 * @owner the planning budget's statement bound (#plan-budget/statements.ts)
 * @unit expressions per loop header
 * @scope every FOR and FOREACH of a plpgsql body
 * @derivation PL/pgSQL's FOR over an integer range, `FOR i IN lower .. upper BY step`, three
 *   expressions, the most of any loop header
 */
const loopExpressions = 3;

/**
 * The words after which each comma opens one more expression, up to the statement's end: a
 * `RAISE`'s parameters, an `ASSERT`'s message and a `USING` list's members.
 */
const listWords: ReadonlySet<string> = new Set(["ASSERT", "RAISE", "USING"]);

/**
 * Every query PL/pgSQL can plan through SPI for one body, at most: each statement ends at a `;` and
 * runs at most one query of its own, each opening word ({@link openingWords}) opens one expression,
 * each loop header {@link loopExpressions}, and each comma of a list ({@link listWords}) one more.
 * A token opens one expression at most, so their count bounds every expression and statement the
 * compiler plans, whichever a call reaches.
 *
 * @param tokens - The body's tokens.
 * @returns The bound.
 */
const plpgsqlQueriesOf = (tokens: readonly Token[]): number => {
  let queries = 0;
  let listing = false;

  for (const token of tokens) {
    if (token.kind === "punct" && token.text === ";") {
      queries += 1;
      listing = false;
    } else if (token.kind === "punct" && token.text === "," && listing) {
      queries += 1;
    } else if (token.kind === "word") {
      queries +=
        Number(openingWords.has(token.upper)) +
        Number(loopWords.has(token.upper)) * loopExpressions;
      listing ||= listWords.has(token.upper);
    }
  }

  return queries;
};

/**
 * PostgreSQL's single-character escapes of an escape string constant.
 */
const namedEscapes = new Map([
  ["b", "\b"],
  ["f", "\f"],
  ["n", "\n"],
  ["r", "\r"],
  ["t", "\t"],
]);

/**
 * An escape sequence of an escape string constant: octal, hexadecimal, a Unicode code point in four
 * or eight digits, or any other character after the backslash.
 */
const escapeSequence = regex(
  "\\\\(?:([0-7]{1,3})|x([0-9A-Fa-f]{1,2})|u([0-9A-Fa-f]{4})|U([0-9A-Fa-f]{8})|([\\s\\S]))",
  "gu",
);

/**
 * An escape string constant's content as PostgreSQL decodes it: its octal, hexadecimal and Unicode
 * escapes, its named ones, and any other character after a backslash as itself. grizzle's lexer
 * keeps every escape as written.
 *
 * @param content - The constant's content, its doubled quotes already one.
 * @returns The decoded text.
 */
const decodedEscapes = (content: string): string =>
  content.replaceAll(
    escapeSequence,
    (
      _sequence: string,
      octal: string | undefined,
      hex: string | undefined,
      short: string | undefined,
      long: string | undefined,
      other: string | undefined,
    ) => {
      const code =
        octal === undefined
          ? Number.parseInt(hex ?? short ?? long ?? "", 16)
          : Number.parseInt(octal, 8);

      return Number.isNaN(code)
        ? (namedEscapes.get(other ?? "") ?? other ?? "")
        : String.fromCodePoint(code);
    },
  );

/**
 * A function's body as a `CREATE FUNCTION` statement's tokens hold it: the dollar-quoted body after
 * `AS`, or the string constant there, an escape string's decoded.
 *
 * @param tokens - The statement's tokens.
 * @returns The body, or nothing where no `AS` is followed by one: a SQL-standard body (`RETURN`,
 *   `BEGIN ATOMIC`), which the statement's own tokens hold.
 */
const bodyOf = (tokens: readonly Token[]): string | undefined => {
  for (const [at, token] of tokens.entries()) {
    const body = tokens[at + 1];

    if (token.kind === "word" && token.upper === "AS" && body?.kind === "dollar") {
      return body.body;
    }

    if (token.kind === "word" && token.upper === "AS" && body?.kind === "string") {
      return body.prefix?.toUpperCase() === "E" ? decodedEscapes(body.text) : body.text;
    }
  }

  return undefined;
};

/**
 * Whether a statement's tokens create a routine: `CREATE [OR REPLACE] FUNCTION | PROCEDURE`.
 *
 * @param tokens - The statement's tokens.
 * @returns True for a routine.
 */
const createsRoutine = (tokens: readonly Token[]): boolean => {
  const words = tokens
    .slice(0, 4)
    .flatMap((token) => (token.kind === "word" ? [token.upper] : []))
    .filter((word) => word !== "OR" && word !== "REPLACE");

  return words[0] === "CREATE" && (words[1] === "FUNCTION" || words[1] === "PROCEDURE");
};

/**
 * The word after `LANGUAGE` among a statement's tokens.
 *
 * @param tokens - The statement's tokens.
 * @returns The language, upper-cased, or nothing.
 */
const languageOf = (tokens: readonly Token[]): string | undefined => {
  const at = tokens.findIndex((token) => token.kind === "word" && token.upper === "LANGUAGE");
  const language = tokens[at + 1];

  return at !== -1 && language?.kind === "word" ? language.upper : undefined;
};

/**
 * What one statement of a migration adds to the bound: its function's queries, and its foreign
 * keys.
 */
interface StatementShare {
  readonly functions: number;
  readonly foreignKeys: number;
}

/**
 * The queries one statement of a migration adds to the bound: a routine's body's, its language's
 * bound; and every `REFERENCES` of any other, a foreign key's or a grant's.
 *
 * @param file - The migration file, for a refusal.
 * @param statement - The statement.
 * @returns Its function queries and its foreign keys.
 */
const statementShare = (file: string, statement: string): StatementShare => {
  const { error, tokens } = lex(statement);

  if (error !== undefined) {
    throw new BodyUnreadable({ file, reason: `the statement does not lex: ${error.message}` });
  }

  if (!createsRoutine(tokens)) {
    return {
      foreignKeys: tokens.filter((token) => token.kind === "word" && token.upper === "REFERENCES")
        .length,
      functions: 0,
    };
  }

  const body = bodyOf(tokens);
  const language = languageOf(tokens);

  if (language === "SQL") {
    return {
      foreignKeys: 0,
      functions:
        body === undefined
          ? 1 + tokens.filter((token) => token.kind === "punct" && token.text === ";").length
          : Math.max(1, splitStatements(body).length),
    };
  }

  if (body === undefined || language === undefined) {
    throw new BodyUnreadable({ file, reason: "a routine with no language, or no body after AS" });
  }

  const lexed = lex(body);

  if (lexed.error !== undefined || language !== "PLPGSQL") {
    throw new BodyUnreadable({
      file,
      reason: lexed.error?.message ?? `a routine in ${language}, whose queries are not bounded`,
    });
  }

  return { foreignKeys: 0, functions: plpgsqlQueriesOf(lexed.tokens) };
};

/**
 * The bound of one measured call of `login` over the installation whose schema folder is
 * `migrations` (its migration folders `NNNNNNNNNNNNNN_<name>/` and its `served/`), from that folder
 * alone (see the module's header).
 *
 * @param migrations - The installation's schema folder.
 * @param login - The measured login, by its served file's name.
 * @returns The bound and its parts; a body it cannot read fails as {@link BodyUnreadable}.
 */
export const statementBoundOf = (migrations: string, login: string): StatementBound => {
  const files = readdirSync(migrations, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && regex("^\\d{14}_").test(entry.name))
    .flatMap((folder) =>
      readdirSync(path.join(migrations, folder.name))
        .filter((name) => name.endsWith(".sql"))
        .map((name) => path.join(migrations, folder.name, name)),
    );
  let functions = 0;
  let foreignKeys = 0;

  for (const file of files) {
    for (const statement of splitStatements(readFileSync(file, "utf-8"))) {
      const share = statementShare(file, statement);

      functions += share.functions;
      foreignKeys += share.foreignKeys;
    }
  }

  const runtime = runtimeTextsOf(migrations, login);
  const program = Math.max(
    0,
    ...actionsOf(migrations, login, [], new Map()).map(({ statements }) => statements),
  );

  return {
    foreignKeys,
    functions,
    program,
    runtime,
    total: runtime + program + functions + foreignKeys * referentialPlans,
  };
};

/**
 * Refuses a cluster whose pg_stat_statements holds fewer entries than `bound`, read over a
 * superuser's session.
 *
 * @param client - The superuser's session.
 * @param bound - The installation's bound ({@link statementBoundOf}).
 * @returns Completes where the cluster holds the bound; fails as {@link StatementsUndersized}.
 */
export const holdsStatements = (client: pg.Client, bound: StatementBound) =>
  Effect.gen(function* holds() {
    const shown = yield* Effect.promise(() =>
      client.query<{ readonly max: string }>(
        "SELECT current_setting('pg_stat_statements.max') AS max",
      ),
    );
    const max = Number(shown.rows[0]?.max ?? 0);

    if (max < bound.total) {
      return yield* new StatementsUndersized({ bound: bound.total, max });
    }
  });
