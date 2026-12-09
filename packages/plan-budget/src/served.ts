/**
 * What one call of each served program sends, read from what `grizzle generate` wrote and what
 * the installation holds: a login's served file (`served/<login>.json`), decoded once by the
 * engine's own served decoder (`internal/plan/serve.ts` servedFile), gives each program's
 * statements in their largest form, a single statement assembled of every unit as the engine
 * assembles it (`assembled`); and the installed judge functions' bodies (`pg_proc.prosrc`), lexed
 * by the engine's lexer (`internal/plan/migration.ts` lex), give each commit-time judge block,
 * armed for a program when a table its statements write is a table whose delta the block reads.
 * grizzle's PLANBUDGET lane wrote this reading as its standalone tool (`plan-budget.mjs`). Beside
 * it, the same decoded file gives each write program's borrowed locks ({@link borrowedLocksOf}),
 * which a test holds a write's isolation to.
 *
 * The statements are found by a walk of the decoded program's values, not by its types: a served
 * program holds its statements at every depth of its read's, page's and write's forms, and the
 * engine's facade names no list of them. Each is planned under the plan advice its call's
 * transaction is planned under, which grizzle's frame sets local to it before the statement
 * (`set_config('pg_plan_advice.advice', advice, true)`): a read's own, a page's, a change variant's
 * program's; a judge block under none, as its judge function runs (`SET pg_plan_advice.advice =
 * ''`).
 *
 * @module
 */
import { regex } from "arkregex";
import type { Regex } from "arkregex";
import path from "node:path";
import { lex } from "@bjornpagen/grizzle-engine/internal/plan/migration.ts";
import { assembled, servedFile } from "@bjornpagen/grizzle-engine/internal/plan/serve.ts";
import type {
  CutText,
  PartedUnit,
  ServedChange,
  ServedMember,
  ServedVariants,
} from "@bjornpagen/grizzle-engine/internal/plan/serve.ts";
import { Effect, Option, Result, Schema } from "effect";
import { namesIn, textIn } from "#plan-budget/store.ts";
import type { StoreFailed } from "#plan-budget/store.ts";

/**
 * A lock a served write borrows (grizzle's core/certificate.ts BorrowLock): a declared unit's at
 * its key (`unit`), a series' (`series`), or a relation's derived unit's at its primary key
 * (`rows`), which a read that binds that key whole is held under and every served write of the
 * relation's rows borrows exclusively at the written row (grizzle's
 * analysis/isolation/borrows.ts groupOf, groupPlaces).
 */
export type BorrowedLock = ServedChange["program"]["ranks"][number]["lock"];

/**
 * A served file this grizzle cannot read: its text is not JSON (`json`), or it is JSON this
 * grizzle's served decoder refuses (`form`), a file another grizzle's generate wrote, or one no
 * `grizzle generate` wrote.
 */
export class ServedUnreadable extends Schema.TaggedError<ServedUnreadable>()("ServedUnreadable", {
  detail: Schema.String,
  file: Schema.String,
  rule: Schema.Literals(["form", "json"]),
}) {
  /**
   * The file, what broke it, and what repairs it.
   */
  override get message(): string {
    return `The served file ${this.file} does not read with this grizzle (${this.rule}): ${this.detail}. Write it again with this checkout's \`grizzle generate\`, or measure it with the grizzle checkout whose generate wrote it.`;
  }
}

/**
 * A judge block a program's writes arm reads a session's temporary delta table that no capture
 * function of the installation creates: its judge and capture functions are not one migration's,
 * so the block cannot be planned as a call that commits the write meets it.
 */
export class DeltaUncreated extends Schema.TaggedError<DeltaUncreated>()("DeltaUncreated", {
  action: Schema.String,
  delta: Schema.String,
  judge: Schema.String,
}) {
  /**
   * The action, the judge block and its delta, and what repairs it.
   */
  override get message(): string {
    return `The judge block ${this.judge}, which ${this.action}'s writes arm, reads the temporary delta table ${this.delta}, which no capture function of the installation creates. Install the scratch installation again from these migrations, so its judge and capture functions are one migration's.`;
  }
}

/**
 * One statement a program sends: its prepared name (`grizzle_…`), or `assembled` for a single
 * statement whose text is every unit a call can send, as grizzle's runtime/write/parted.ts
 * assembles it; and its text.
 */
interface SentStatement {
  readonly name: string;
  readonly sql: string;
}

/**
 * A commit-time judge block: the query of one `PERFORM 1 FROM (<query>) AS "found";` in a judge
 * function's body, planned as `SELECT 1 FROM (<query>) AS "found"`, the tables whose deltas it
 * reads (through reader functions, or as the session's temporary delta tables at grizzle pins
 * before the readers), and those temporary tables; named by its judge function and its place in the
 * function's body (`__judge_attempt_x4…#12`), so a measurement's every block is found again.
 */
interface JudgeBlock {
  readonly name: string;
  readonly sql: string;
  readonly tables: ReadonlySet<string>;
  readonly deltas: ReadonlySet<string>;
}

/**
 * A step of a measured action: a statement planned by its generic plan request under the plan
 * advice its call's transaction is planned under, or one run where it stands, a statement with no
 * plan (a carrier's `DO` stand-up, a `LOCK TABLE`), so the statements after it plan against what it
 * makes.
 */
type ActionStep = {
  readonly source: "judge" | "statement";
  readonly name: string;
  readonly bytes: number;
  readonly sql: string;
} & ({ readonly kind: "plan"; readonly advice: string } | { readonly kind: "run" });

/**
 * One program of one role of a login, as a call of it reaches the database: its statements, then
 * the delta tables its judge blocks read and those judge blocks, the ones its writes arm; named
 * `<login>.<role>.<program>`.
 */
export interface ServedAction {
  readonly action: string;
  readonly steps: readonly ActionStep[];
}

/**
 * Every match of a global pattern in a text, in order, each with its pattern's named groups.
 *
 * @param pattern - The pattern, global.
 * @param text - The text.
 * @returns The matches.
 */
const matchesIn = <Pattern extends Regex>(
  pattern: Pattern,
  text: string,
): readonly Pattern["inferExecArray"][] => {
  const found: Pattern["inferExecArray"][] = [];

  for (let match = pattern.exec(text); match !== null; match = pattern.exec(text)) {
    found.push(match);
  }

  return found;
};

/**
 * Whether a value of a decoded served file is a record of its own, neither a list, a map nor a set.
 *
 * @param value - A value of the decoded file.
 * @returns True for a plain record.
 */
const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  !(value instanceof Map) &&
  !(value instanceof Set);

/**
 * Whether a value of a decoded served file is a list.
 *
 * @param value - A value of the decoded file.
 * @returns True for a list.
 */
const isList = (value: unknown): value is readonly unknown[] => Array.isArray(value);

/**
 * Whether a value of a decoded served file is a map or a set.
 *
 * @param value - A value of the decoded file.
 * @returns True for a map or a set.
 */
const isCollection = (
  value: unknown,
): value is ReadonlyMap<unknown, unknown> | ReadonlySet<unknown> =>
  value instanceof Map || value instanceof Set;

/**
 * Whether a value of a decoded served file is a cut text (runtime/write/parted.ts CutText).
 *
 * @param value - A value of the decoded file.
 * @returns True for a cut text.
 */
const isCut = (value: unknown): value is CutText =>
  isRecord(value) && typeof value["head"] === "string" && isList(value["holes"]);

/**
 * Whether a value of a decoded served file is a single statement's unit (runtime/write/parted.ts
 * PartedUnit): an always unit's arms, or a part's needs and arm, with its CTEs and parameters.
 *
 * @param value - A value of the decoded file.
 * @returns True for a unit.
 */
const isUnit = (value: unknown): value is PartedUnit<unknown> => {
  if (!(isRecord(value) && isCut(value["ctes"]) && isList(value["params"]))) {
    return false;
  }

  const { arm, arms, kind, needs } = value;

  return (
    (kind === "always" && isList(arms) && arms.every((each) => isCut(each))) ||
    (kind === "part" && isCut(arm) && isList(needs))
  );
};

/**
 * Whether a value of a decoded served file is a single statement's units.
 *
 * @param value - A value of the decoded file.
 * @returns True for a non-empty list of units.
 */
const isUnits = (value: unknown): value is readonly PartedUnit<unknown>[] =>
  isList(value) && value.length > 0 && value.every((unit) => isUnit(unit));

/**
 * Whether a value of a decoded served file is a named statement: a `grizzle_…` name and its text.
 *
 * @param value - A value of the decoded file.
 * @returns True for a named text.
 */
const isNamedText = (value: unknown): value is SentStatement =>
  isRecord(value) &&
  typeof value["name"] === "string" &&
  value["name"].startsWith("grizzle_") &&
  typeof value["sql"] === "string";

/**
 * Every statement a value of a served file holds, in the order a depth-first walk meets them: each
 * named text, and each single statement's whole text, every unit sent, as grizzle assembles it
 * (runtime/write/parted.ts assembled), its largest form.
 *
 * @param value - A value of the decoded file: a program, or any value within one.
 * @returns Its statements, a statement held twice twice.
 */
const statementsIn = (value: unknown): readonly SentStatement[] => {
  if (isCollection(value)) {
    return [...value.values()].flatMap((each) => statementsIn(each));
  }

  if (isUnits(value)) {
    return [{ name: "assembled", sql: assembled(value).text }];
  }

  if (isList(value)) {
    return value.flatMap((each) => statementsIn(each));
  }

  if (isNamedText(value)) {
    return [{ name: value.name, sql: value.sql }];
  }

  if (isRecord(value)) {
    return Object.values(value).flatMap((each) => statementsIn(each));
  }

  return [];
};

/**
 * Every change a change program's variants compile, each fill context's set's, holding then
 * lacking.
 *
 * @param variants - The program's variants.
 * @returns Its changes.
 */
const changesOf = (variants: ServedVariants): readonly ServedChange[] => {
  switch (variants.kind) {
    case "change": {
      return [variants.change];
    }
    case "split": {
      return [...changesOf(variants.holding), ...changesOf(variants.lacking)];
    }
  }
};

/**
 * Each part of a served program a call's transaction is planned under one advice for: a read's or a
 * key's read; a paged read's read and its page; each variant of a change, its program's.
 *
 * @param member - The decoded program.
 * @returns Its parts, each with its advice.
 */
const advisedParts = (
  member: ServedMember,
): readonly { readonly advice: string; readonly part: unknown }[] => {
  switch (member.kind) {
    case "read":
    case "key": {
      return [{ advice: member.read.advice, part: member.read }];
    }
    case "paged": {
      return [
        { advice: member.read.advice, part: member.read },
        { advice: member.page.advice, part: member.page },
      ];
    }
    case "change": {
      return changesOf(member.variants).map((change) => ({
        advice: change.program.advice,
        part: change,
      }));
    }
  }
};

/**
 * Every statement a served program sends, each once, in the order a depth-first walk first meets
 * it, with the advice its part is planned under.
 *
 * @param member - The decoded program.
 * @returns Its statements.
 */
const sentBy = (member: ServedMember): readonly (SentStatement & { readonly advice: string })[] => [
  ...new Map(
    advisedParts(member).flatMap(({ advice, part }) =>
      statementsIn(part).map((statement) => [statement.sql, { ...statement, advice }] as const),
    ),
  ).values(),
];

/**
 * The statements that plan: every other head (a `DO` block, a `LOCK`) is run where it stands.
 */
const plannable: ReadonlySet<string> = new Set([
  "DELETE",
  "INSERT",
  "MERGE",
  "SELECT",
  "TABLE",
  "UPDATE",
  "VALUES",
  "WITH",
]);

/**
 * A statement's first word, upper-cased, by grizzle's own lexer.
 *
 * @param sql - The statement.
 * @returns Its head; none where it begins with no word.
 */
const headOf = (sql: string): Option.Option<string> => {
  const [first] = lex(sql).tokens;

  return first?.kind === "word" ? Option.some(first.upper) : Option.none();
};

/**
 * The tables a program's statements write: each INSERT INTO, UPDATE and DELETE FROM target, by its
 * own name.
 *
 * @param statements - The program's statements.
 * @returns Their targets' names.
 */
const writtenBy = (statements: readonly SentStatement[]): ReadonlySet<string> =>
  new Set(
    statements.flatMap(({ sql }) =>
      matchesIn(
        regex('(?:INSERT INTO|UPDATE|DELETE FROM) "[^"]+"\\."(?<table>[^"]+)"', "gu"),
        sql,
      ).map((match) => match.groups.table),
    ),
  );

/**
 * The judge blocks one judge function's body holds: each `PERFORM 1 FROM (<query>) AS "found";`
 * (grizzle physical/ddl/rules.ts whenFound), the block's query with the tables whose deltas its
 * readers (`__reader_news_<table>_<digest>`, `__reader_olds_…`) read. The body is the installed
 * one, `pg_proc.prosrc`, so however the migration quoted it (a dollar quote, or the run of escaped
 * string literals grizzle writes for a body past a size) it reads the same.
 *
 * @param judge - The judge function's name.
 * @param body - Its body.
 * @returns Its blocks.
 */
export const judgeBlocksOf = (judge: string, body: string): readonly JudgeBlock[] => {
  const { tokens } = lex(body);
  const blocks: JudgeBlock[] = [];

  for (let at = 0; at < tokens.length; at += 1) {
    const head = tokens[at];
    const from = tokens[at + 1];
    const keyword = tokens[at + 2];

    if (!(
      head?.kind === "word" &&
      head.upper === "PERFORM" &&
      from?.kind === "number" &&
      keyword?.kind === "word" &&
      keyword.upper === "FROM"
    )) {
      continue;
    }

    let depth = 0;
    let end = at + 1;

    for (
      let next = tokens[end];
      next !== undefined && !(depth === 0 && next.kind === "punct" && next.text === ";");
      next = tokens[end]
    ) {
      if (next.kind === "punct" && next.text === "(") {
        depth += 1;
      } else if (next.kind === "punct" && next.text === ")") {
        depth -= 1;
      }

      end += 1;
    }

    const sql = `SELECT ${body.slice(from.start, tokens[end]?.start ?? body.length).trimEnd()}`;
    const tables = new Set(
      matchesIn(
        regex('__(?:reader|delta)_(?:news|olds)_(?<table>[a-z0-9_]+)_[a-z0-9]{10}"', "gu"),
        sql,
      ).map((match) => match.groups.table),
    );
    const deltas = new Set(
      matchesIn(regex('"pg_temp"\\."(?<delta>__delta_(?:news|olds)_[a-z0-9_]+)"', "gu"), sql).map(
        (match) => match.groups.delta,
      ),
    );

    blocks.push({ deltas, name: `${judge}#${String(blocks.length)}`, sql, tables });
    at = end;
  }

  return blocks;
};

/**
 * The delta tables a capture function's body creates, each by its name with the statement that
 * creates it: where a judge block reads a delta as a session's temporary table
 * (`"pg_temp"."__delta_news_<table>_<digest>"`) rather than through a reader function, which a
 * session has only after it wrote the table, the measurement creates it first, as the write's
 * capture trigger would.
 *
 * @param body - A capture function's body.
 * @returns Its delta tables' statements, by name.
 */
export const deltaTablesOf = (body: string): ReadonlyMap<string, string> =>
  new Map(
    matchesIn(
      regex(
        'CREATE TEMPORARY TABLE "pg_temp"\\."(?<delta>__delta_(?:news|olds)_[a-z0-9_]+)" \\((?<columns>[^;]*?)\\)(?<tail> ON COMMIT [A-Z ]+)?;',
        "gu",
      ),
      body,
    ).map((match) => [match.groups.delta, match[0]] as const),
  );

/**
 * The installed capture functions' bodies, which create the delta tables a write's judge reads.
 */
export const captureBodiesQuery = `SELECT p.prosrc AS body FROM pg_catalog.pg_proc AS p WHERE p.proname LIKE '\\_\\_capture\\_%' AND p.prosrc LIKE '%CREATE TEMPORARY TABLE "pg_temp"."__delta_%' ORDER BY p.oid`;

/**
 * The installed judge functions' bodies: every `__judge_<table>_<digest>` function of the
 * installation, the parts its commit-time dispatcher runs where their deltas hold rows.
 */
export const judgeBodiesQuery = `SELECT p.proname AS name, p.prosrc AS body FROM pg_catalog.pg_proc AS p WHERE p.proname LIKE '\\_\\_judge\\_%' AND p.prosrc LIKE '%PERFORM 1 FROM%' ORDER BY p.oid`;

/**
 * The logins a migrations directory serves: each `served/<login>.json`.
 *
 * @param migrations - The schema's migrations directory.
 * @returns The logins' names, in order.
 */
export const loginsIn = (migrations: string): Effect.Effect<readonly string[], StoreFailed> =>
  Effect.map(namesIn(path.join(migrations, "served"), ".json"), (files) =>
    files.map((file) => file.slice(0, -".json".length)),
  );

/**
 * A login's served file, decoded by this grizzle.
 *
 * @param file - The file.
 * @returns Its programs, role by role; refused where it cannot be read, is not JSON, or this
 *   grizzle's served decoder refuses it.
 */
const servedIn = (file: string) =>
  Effect.flatMap(textIn(file), (text) =>
    Effect.fromResult(
      Result.mapError(
        Schema.decodeUnknownResult(Schema.fromJsonString(Schema.Unknown))(text),
        (error) => new ServedUnreadable({ detail: error.message, file, rule: "json" }),
      ),
    ).pipe(
      Effect.flatMap((json) => {
        const decoded = servedFile(json);

        return decoded.ok
          ? Effect.succeed(decoded.value)
          : Effect.fail(
              new ServedUnreadable({ detail: decoded.error.message, file, rule: "form" }),
            );
      }),
    ),
  );

/**
 * One program's action: its statements, each planned or run by its head, then the delta tables
 * its armed judge blocks read as temporary tables, created as the write's capture trigger would,
 * then those judge blocks.
 *
 * @param action - The action's name, `<login>.<role>.<program>`.
 * @param member - The decoded program.
 * @param judges - The installation's judge blocks.
 * @param deltaTables - The installation's temporary delta tables, by name.
 * @returns The action; refused where an armed block reads a delta table no capture function
 *   creates.
 */
const actionOf = (
  action: string,
  member: ServedMember,
  judges: readonly JudgeBlock[],
  deltaTables: ReadonlyMap<string, string>,
): Effect.Effect<ServedAction, DeltaUncreated> => {
  const statements = sentBy(member);
  const written = writtenBy(statements);
  const armed = judges.filter(({ tables }) => [...tables].some((table) => written.has(table)));

  return Effect.map(
    Effect.forEach(
      armed.flatMap(({ deltas, name }) => [...deltas].map((delta) => ({ delta, judge: name }))),
      ({ delta, judge }) =>
        Effect.fromOption(Option.fromUndefinedOr(deltaTables.get(delta))).pipe(
          Effect.mapError(() => new DeltaUncreated({ action, delta, judge })),
        ),
    ),
    (created): ServedAction => ({
      action,
      steps: [
        ...statements.map(({ advice, name, sql }): ActionStep => {
          const step = { bytes: Buffer.byteLength(sql), name, source: "statement", sql } as const;

          return Option.exists(headOf(sql), (head) => plannable.has(head))
            ? { ...step, advice, kind: "plan" }
            : { ...step, kind: "run" };
        }),
        ...[...new Set(created)].map((sql): ActionStep => ({
          bytes: Buffer.byteLength(sql),
          kind: "run",
          name: "delta table",
          source: "judge",
          sql,
        })),
        ...armed.map(({ name, sql }): ActionStep => ({
          advice: "",
          bytes: Buffer.byteLength(sql),
          kind: "plan",
          name,
          source: "judge",
          sql,
        })),
      ],
    }),
  );
};

/**
 * Every action of a login: each program of each of its roles, its statements and the judge blocks
 * its writes arm.
 *
 * @param migrations - The schema's migrations directory.
 * @param login - The login, by its served file's name.
 * @param judges - The installation's judge blocks ({@link judgeBlocksOf}).
 * @param deltaTables - The installation's temporary delta tables ({@link deltaTablesOf}).
 * @returns The actions, in the file's order; refused where the file cannot be read, this grizzle
 *   cannot decode it, or a judge block a program's writes arm reads a delta table no capture
 *   function creates.
 */
export const actionsOf = (
  migrations: string,
  login: string,
  judges: readonly JudgeBlock[],
  deltaTables: ReadonlyMap<string, string>,
): Effect.Effect<readonly ServedAction[], DeltaUncreated | ServedUnreadable | StoreFailed> =>
  Effect.flatMap(servedIn(path.join(migrations, "served", `${login}.json`)), (served) =>
    Effect.forEach(
      served.roles.flatMap((role) =>
        role.members.map((member) => ({ action: `${login}.${role.name}.${member.name}`, member })),
      ),
      ({ action, member }) => actionOf(action, member, judges, deltaTables),
    ),
  );

/**
 * Every lock a write program's variants borrow, each once, by rank, its place's prefix in the
 * installation's lock order (grizzle's lower/conservative/types.ts LockRank `prefix`), over every
 * change its variants compile
 * ({@link changesOf}).
 *
 * @param variants - The program's variants.
 * @returns Its locks, in rank order.
 */
const locksIn = (variants: ServedVariants): readonly BorrowedLock[] =>
  [
    ...new Map(
      changesOf(variants).flatMap(({ program }) =>
        program.ranks.map((ranked) => [JSON.stringify(ranked.lock), ranked] as const),
      ),
    ).values(),
  ]
    .toSorted((a, b) => Number(a.prefix > b.prefix) - Number(a.prefix < b.prefix))
    .map(({ lock }) => lock);

/**
 * The locks each write program of a login borrows, by action (ServedAction `action`), over every
 * variant its fill contexts compile, as generate ranked them: what a test holds a write's isolation
 * to, as the served file states it.
 *
 * @param migrations - The schema's migrations directory.
 * @param login - The login, by its served file's name.
 * @returns Each write program's locks, each once, in rank order; refused where the file cannot be
 *   read or this grizzle cannot decode it.
 */
export const borrowedLocksOf = (
  migrations: string,
  login: string,
): Effect.Effect<ReadonlyMap<string, readonly BorrowedLock[]>, ServedUnreadable | StoreFailed> =>
  Effect.map(
    servedIn(path.join(migrations, "served", `${login}.json`)),
    (served) =>
      new Map(
        served.roles.flatMap((role) =>
          role.members.flatMap((member): readonly (readonly [string, readonly BorrowedLock[]])[] =>
            member.kind === "change"
              ? [[`${login}.${role.name}.${member.name}`, locksIn(member.variants)]]
              : [],
          ),
        ),
      ),
  );
