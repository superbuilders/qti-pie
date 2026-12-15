/**
 * A section's CAT 1.0 registration calls as the result suite makes them
 * (`#ledger/cat/registrations.db.test.ts`): a scripted engine, which answers each operation, a
 * section's or a candidate session's (`#ledger/cat-sessions.db.test.ts`), with the next answer its
 * script gives and records every call it was handed, and a registration call
 * on the suite's role, which reads the section's registrations, plans the call's one write around
 * the engine (`registerSection`, `verifySection`, `retireSection`) and writes it (`catRecord`), as
 * an application's registration of a section does.
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect } from "effect";
import type {
  CatRegistrationOutcome,
  CatRegistrationPlan,
  CatRegistrationRefused,
  CatEngineUnbound,
  CatRegistrationState,
  CatSectionKey,
} from "#ledger/cat/registrations.ts";
import { CatEngines } from "#ledger/cat/seam.ts";
import type {
  CatEngine,
  CatOperationTerm,
  CreateSectionOut,
  CreateSessionOut,
  AckAnswer,
  EngineAnswer,
  GetSectionOut,
  SubmitResultsOut,
} from "#ledger/cat/seam.ts";
import { SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The answers a scripted engine gives, by operation, each in turn; a call its script holds no
 * answer for is answered `failure` with `unscripted` as its description.
 */
export interface Script {
  readonly createSection?: ReadonlyArray<EngineAnswer<CreateSectionOut>>;
  readonly getSection?: ReadonlyArray<EngineAnswer<GetSectionOut>>;
  readonly endSection?: ReadonlyArray<AckAnswer>;
  readonly createSession?: ReadonlyArray<EngineAnswer<CreateSessionOut>>;
  readonly submitResults?: ReadonlyArray<EngineAnswer<SubmitResultsOut>>;
  readonly endSession?: ReadonlyArray<AckAnswer>;
}

/**
 * A call a scripted engine was handed: its operation and its in parameters.
 */
export interface ScriptedCall {
  readonly operation: CatOperationTerm;
  readonly input: unknown;
}

/**
 * The answer to a call a script holds none for.
 */
const unscripted = {
  kind: "failure",
  status: {
    codeMinor: [],
    description: { kind: "stated", value: "unscripted" },
    severity: "error",
  },
} as const satisfies EngineAnswer<never> & AckAnswer;

/**
 * An engine that answers each operation with its script's next answer for it, recording every call
 * in `calls`.
 *
 * @param script - The answers, by operation.
 * @returns The engine and the calls it was handed, in order.
 */
export const scriptedEngine = (script: Script) => {
  const calls: ScriptedCall[] = [];
  const creates = [...(script.createSection ?? [])];
  const gets = [...(script.getSection ?? [])];
  const ends = [...(script.endSection ?? [])];
  const sessions = [...(script.createSession ?? [])];
  const submits = [...(script.submitResults ?? [])];
  const sessionEnds = [...(script.endSession ?? [])];

  const engine: CatEngine = {
    createSection: (input) => {
      calls.push({ input, operation: "createSection" });
      return creates.shift() ?? unscripted;
    },
    createSession: (input) => {
      calls.push({ input, operation: "createSession" });
      return sessions.shift() ?? unscripted;
    },
    endSection: (input) => {
      calls.push({ input, operation: "endSection" });
      return ends.shift() ?? unscripted;
    },
    endSession: (input) => {
      calls.push({ input, operation: "endSession" });
      return sessionEnds.shift() ?? unscripted;
    },
    getSection: (input) => {
      calls.push({ input, operation: "getSection" });
      return gets.shift() ?? unscripted;
    },
    submitResults: (input) => {
      calls.push({ input, operation: "submitResults" });
      return submits.shift() ?? unscripted;
    },
  };

  return { calls, engine } as const;
};

/**
 * A section's registrations as the suite's reads return them, what a call is planned from.
 *
 * @param key - The section.
 * @returns Its registrations' state.
 */
export const catStateOf = (key: CatSectionKey) =>
  Effect.gen(function* catState() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const read = { facts: {}, params: key } as const;

    return {
      ends: [...(yield* db.workload.catSectionEndsOf.once(read))],
      identifiers: [...(yield* db.workload.catSectionIdentifiersOf.once(read))],
      incidents: [...(yield* db.workload.catSectionIncidentsOf.once(read))],
      metadata: [...(yield* db.workload.catSectionRequestMetadataOf.once(read))],
      reads: [...(yield* db.workload.catSectionReadsOf.once(read))],
      requests: [...(yield* db.workload.catSectionRequestsOf.once(read))],
      usagedata: [...(yield* db.workload.catSectionRequestUsagedataOf.once(read))],
      writes: [...(yield* db.workload.catSectionWritesOf.once(read))],
    } satisfies CatRegistrationState;
  });

/**
 * Whether a registration already holds an engine's section identifier (`catSectionLuidOf`), what
 * a `createSection` answer is checked against (`luidReused`).
 *
 * @param engine - The engine's roster name.
 * @param identifier - The identifier it returned.
 * @returns Whether a registration holds it.
 */
export const luidTakenOf = (engine: string, identifier: string) =>
  Effect.gen(function* luidTaken() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const holders = yield* db.workload.catSectionLuidOf.once({
      facts: {},
      params: { engine, identifier },
    });

    return [...holders].length > 0;
  });

/**
 * A registration call: the section's state read, the call's write planned around the engines given,
 * and the plan's rows written in one write (`catRecord`).
 *
 * @param engines - The engines, by roster name.
 * @param plan - The call's plan, from the section's state.
 * @returns The plan and the write's outcome, or the plan's refusal.
 */
export const registrationCall = <O extends CatRegistrationOutcome, E, R>(
  engines: ReadonlyMap<string, CatEngine>,
  plan: (
    state: CatRegistrationState,
  ) => Effect.Effect<
    CatRegistrationPlan<O>,
    E | CatRegistrationRefused | CatEngineUnbound,
    R | CatEngines
  >,
  key: CatSectionKey,
) =>
  Effect.gen(function* registration() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const planned = yield* plan(yield* catStateOf(key)).pipe(
      Effect.provideService(CatEngines, engines),
    );
    const written = yield* db.workload.catRecord.once({
      facts: { insert: planned.facts },
      params: {},
    });

    return { planned, written } as const;
  });
