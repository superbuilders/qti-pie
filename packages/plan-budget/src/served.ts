/**
 * What one call of each served program sends, read from grizzle's own compile of the login under
 * the snapshot its served file is committed beside (`@bjornpagen/grizzle/compile` statementsOf):
 * each way a call of a program runs (a read's, a paged read's whole read and each window's page,
 * a ChangeSet's each variant), the advice its transaction is planned under, and the statements it
 * sends inside it, in order, a single statement by its every unit, its largest form.
 *
 * A program is one action: every statement of every way a call of it runs, each once, in the order
 * the calls first send it, each planned under its call's advice, which grizzle's frame sets local
 * to the call's transaction before its statements (`set_config('pg_plan_advice.advice', advice,
 * true)`). SET CONSTRAINTS IMMEDIATE (`immediate`), a utility statement PostgreSQL plans nothing
 * of, is run where it stands; every other statement plans.
 *
 * @module
 */
import * as gCompile from "@bjornpagen/grizzle/compile";
import { Effect, Formatter, Result, Schema } from "effect";
import { textIn } from "#plan-budget/store.ts";
import type { StoreFailed } from "#plan-budget/store.ts";

/**
 * Every kind of statement a call sends (grizzle's SentStep), as a record keeps it.
 */
const sentSteps = [
  "read",
  "page",
  "write",
  "single",
  "familyWrite",
  "carrier",
  "check",
  "held",
  "borrow",
  "guard",
  "readBack",
  "immediate",
] as const satisfies readonly gCompile.SentStep[];

/**
 * What a measured step is, as grizzle names what a call sends: a step whose kind this list lacks
 * fails the typecheck where its record is made (#plan-budget/plans.ts).
 */
export const Sent = Schema.Literals(sentSteps);

/**
 * A login measured: the login, as its application builds it, and the snapshot.json its served file
 * is committed beside, which grizzle compiles it under.
 */
export interface MeasuredLogin {
  readonly login: Parameters<typeof gCompile.statementsOf>[0];
  readonly snapshot: string;
}

/**
 * A snapshot.json whose text is not JSON.
 */
export class SnapshotUnreadable extends Schema.TaggedError<SnapshotUnreadable>()(
  "SnapshotUnreadable",
  {
    detail: Schema.String,
    file: Schema.String,
  },
) {
  /**
   * The file, what broke it, and what repairs it.
   */
  override get message(): string {
    return `The snapshot ${this.file} is not JSON: ${this.detail}. Write it again with \`grizzle generate\`.`;
  }
}

/**
 * Grizzle's refusal to compile a login's statements under its snapshot, at the place it names: the
 * login, a role of it, or one program on a role.
 */
export class StatementsRefused extends Schema.TaggedError<StatementsRefused>()(
  "StatementsRefused",
  {
    detail: Schema.String,
    login: Schema.String,
    place: Schema.String,
    snapshot: Schema.String,
  },
) {
  /**
   * The login, where grizzle refused it, why, and what repairs it.
   */
  override get message(): string {
    return `grizzle refused the statements of login ${this.login} under ${this.snapshot}, at ${this.place}: ${this.detail}. Run \`grizzle generate\` for the login's configuration, so its snapshot is the login's own, then measure again.`;
  }
}

/**
 * A step of a measured action: a statement planned by its generic plan request under the plan
 * advice its call's transaction is planned under, or one run where it stands, a statement with no
 * plan, so the statements after it plan against what it makes.
 */
export type ActionStep = {
  readonly sent: gCompile.SentStep;
  readonly name: string;
  readonly bytes: number;
  readonly sql: string;
} & ({ readonly kind: "plan"; readonly advice: string } | { readonly kind: "run" });

/**
 * One program of one role of a login, as a call of it reaches the database: its statements, named
 * `<login>.<role>.<program>`.
 */
export interface ServedAction {
  readonly action: string;
  readonly steps: readonly ActionStep[];
}

/**
 * What statementsOf gives of each program, as {@link actionsIn} reads it: each role by its name,
 * each program by its name, each way a call of it runs with its advice and its statements.
 */
type LoginStatements = ReadonlyMap<
  string,
  ReadonlyMap<
    string,
    readonly {
      readonly advice: string;
      readonly statements: readonly {
        readonly name: string;
        readonly sql: string;
        readonly step: gCompile.SentStep;
      }[];
    }[]
  >
>;

/**
 * Each statement's first step, in the order of the steps: a statement a later call sends again
 * keeps the place and the advice of its first.
 *
 * @param steps - The steps, in the order the calls send them.
 * @returns The first step of each statement.
 */
const firstOfEach = (steps: readonly ActionStep[]): readonly ActionStep[] => {
  const first = new Map<string, ActionStep>();

  for (const step of steps) {
    if (!first.has(step.sql)) {
      first.set(step.sql, step);
    }
  }

  return [...first.values()];
};

/**
 * Every action of a login's statements: each program of each role, its calls' statements each
 * once, in the order the calls first send it, `immediate` run and every other planned under its
 * call's advice.
 *
 * @param login - The login's name.
 * @param statements - Its statements, as statementsOf gives them.
 * @returns The actions, role by role, program by program, in statementsOf's order.
 */
export const actionsIn = (login: string, statements: LoginStatements): readonly ServedAction[] =>
  [...statements].flatMap(([role, programs]) =>
    [...programs].map(([program, calls]) => ({
      action: `${login}.${role}.${program}`,
      steps: firstOfEach(
        calls.flatMap(({ advice, statements: sent }) =>
          sent.map(({ name, sql, step }): ActionStep => {
            const shared = { bytes: Buffer.byteLength(sql), name, sent: step, sql } as const;

            return step === "immediate"
              ? { ...shared, kind: "run" }
              : { ...shared, advice, kind: "plan" };
          }),
        ),
      ),
    })),
  );

/**
 * A snapshot.json, as the JSON value an import of it yields.
 *
 * @param file - The file.
 * @returns Its value; refused where it cannot be read or is not JSON.
 */
export const snapshotIn = (
  file: string,
): Effect.Effect<unknown, SnapshotUnreadable | StoreFailed> =>
  Effect.flatMap(textIn(file), (text) =>
    Effect.fromResult(
      Result.mapError(
        Schema.decodeUnknownResult(Schema.fromJsonString(Schema.Unknown))(text),
        (error) => new SnapshotUnreadable({ detail: error.message, file }),
      ),
    ),
  );

/**
 * A place of grizzle's refusal, in words.
 *
 * @param place - The place.
 * @returns The words.
 */
const placeText = (place: gCompile.ServedRefusal["place"]): string => {
  switch (place.kind) {
    case "login": {
      return "the login";
    }
    case "role": {
      return `role ${place.role}`;
    }
    case "program": {
      return `program ${place.program} of role ${place.role}`;
    }
  }
};

/**
 * Grizzle's reason for a refusal, in words: a compile error's own message, and every other reason
 * by its tag and its fields.
 *
 * @param error - The reason.
 * @returns The words.
 */
const refusalText = (error: gCompile.ServedRefusal["error"]): string => {
  switch (error._tag) {
    case "CompileError": {
      return error.message;
    }
    case "UncoveredRead":
    case "UninstalledRole":
    case "UnrecordedWrite":
    case "UnservedMember":
    case "UnsourcedLogin": {
      return `${error._tag}: ${Formatter.format(error)}`;
    }
  }
};

/**
 * Every action of a login: each program of each of its roles, compiled with the login's own
 * workloads under its snapshot.
 *
 * @param measured - The login and its snapshot.
 * @returns The actions; refused where the snapshot cannot be read or grizzle refuses the compile.
 */
export const actionsOf = (
  measured: MeasuredLogin,
): Effect.Effect<readonly ServedAction[], SnapshotUnreadable | StatementsRefused | StoreFailed> =>
  Effect.gen(function* actionsOfLogin() {
    const { login } = measured;
    const snapshot = yield* snapshotIn(measured.snapshot);
    const statements = yield* Effect.mapError(
      gCompile.statementsOf(login, snapshot, login.workload),
      (refusal) =>
        new StatementsRefused({
          detail: refusalText(refusal.error),
          login: login.name,
          place: placeText(refusal.place),
          snapshot: measured.snapshot,
        }),
    );

    return actionsIn(login.name, statements);
  });
