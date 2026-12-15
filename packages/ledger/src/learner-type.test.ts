/**
 * A learner type's byte bound (`#ledger/ledger.schema.ts` LearnerType, learnerKeyBytes): an application's learner is a
 * named refinement over a text whose stated bound is at most `learnerKeyBytes` bytes, and the bound is the room the
 * ledger's widest learner key leaves the learner. tsc admits a learner of 255 bytes (metis's TimebackUser) and of
 * exactly 803, and refuses one of no stated bound and one of 804, at ledgerOf; grizzle's engine, compiling the chain up
 * to the ledger, finds no key past PostgreSQL's B-tree entry at 803 bytes and refuses SnapshotRecord's key at 804
 * (GZ0301), so the stated count is the room the engine sizes, not a second opinion of it.
 *
 * The oracles are tsc (each `@ts-expect-error` must meet an error, or the typecheck fails) and grizzle's compiler built
 * at the harness's grizzle (`#ledger/test/compile.ts`). No database.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { rootLevel } from "@qti-pie/qti/level.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { learnerKeyBytes, ledgerOf } from "#ledger/ledger.schema.ts";
import { registryOf } from "#ledger/registry/levels.schema.ts";
import { customOperators } from "#ledger/registry/operators.schema.ts";
import { rubricsOf } from "#ledger/rubrics.schema.ts";
import { compile } from "#ledger/test/compile.ts";

/** One rubric grader of the roster, as an application's would name one: a registry of no grader describes no roster. */
const grader = {
  class: "rubric-score",
  criteria: "{{rubric}}",
  effort: "high",
  endpoint: "https://gateway.invalid/v1",
  instructions: "Score from 0 to {{maximum}}.",
  maxOutputTokens: 128_000,
  vendor: "vercel-ai-gateway",
  version: "rubric-score-1",
} as const;
/** Printable ASCII of 1 to 255 characters, a OneRoster sourcedId: metis's TimebackUser's pattern. */
const sourcedId = gSchema.regex("^[\\x20-\\x7E]{1,255}$");
/** A Clerk user's id, the stand-in's. */
const ClerkUser = gSchema.str.matchingWithin(gSchema.regexDotAll("^.+$"), 255);
/** The stand-in session: the verified Clerk user. */
const Session = gSchema.claims("Session", { sub: ClerkUser }, gSchema.fromToken);

/**
 * The chain up to the ledger under `root`, its learner of type `type` through a Clerk account of its own; `type` is
 * whatever the caller passes, its admission at ledgerOf the caller's typecheck.
 *
 * @param root - The installation's root.
 * @param type - The learner type.
 * @returns The ledger level, and every declaration the chain's installation needs.
 */
const chainOf = <const Root extends string, const T extends gSchema.Refinement<string, gSchema.Text, string>>(root: Root, type: T) => {
  const Account = gSchema.relation(`${root}Account`, { clerk: ClerkUser, person: type }, (r) => [r.clerk]);
  const access = rootLevel(`${root}_access`, [Account], [Session]);
  const registry = registryOf(root, rubricsOf(root, qtiOf(root, qtiStoredOf(root))), {
    catEngines: [{ engine: "probe-engine", hrefs: ["https://engine.invalid/cat"] }],
    graders: [grader],
    operators: customOperators,
  });
  const binding = {
    claimKey: "sub",
    claims: Session,
    columns: (a: typeof Account.row) => [a.clerk, a.person] as const,
    layer: access.layer,
    mapping: Account,
  } as const;

  return { access, binding, registry };
};

/** metis's TimebackUser: 255 bytes, admitted. */
const TimebackUser = gSchema.refinement("TimebackUser", gSchema.str.matchingWithin(sourcedId, 255));
/** The widest learner the ledger's keys hold: exactly {@link learnerKeyBytes} bytes, admitted. */
const Widest = gSchema.refinement("Widest", gSchema.str.matchingWithin(sourcedId, learnerKeyBytes));
/** One byte past the room: refused at ledgerOf. */
const Past = gSchema.refinement("Past", gSchema.str.matchingWithin(sourcedId, 804));
/** A refinement of a text of no stated bound: refused at ledgerOf. */
const Unbounded = gSchema.refinement("Unbounded", gSchema.str.matching(sourcedId));

const timeback = chainOf("timeback", TimebackUser);
export const timebackLedger = ledgerOf("timeback", timeback.registry, { ...timeback.binding, type: TimebackUser });
const widest = chainOf("widest", Widest);
const widestLedger = ledgerOf("widest", widest.registry, { ...widest.binding, type: Widest });
const past = chainOf("past", Past);
const pastLedger = ledgerOf("past", past.registry, {
  ...past.binding,
  // @ts-expect-error a learner of 804 bytes, past the 803 the ledger's widest learner key leaves it
  type: Past,
});
const unbounded = chainOf("unbounded", Unbounded);
export const unboundedLedger = () =>
  ledgerOf("unbounded", unbounded.registry, {
    ...unbounded.binding,
    // @ts-expect-error a learner of a text of no stated bound
    type: Unbounded,
  });

/**
 * What a compile of the chain up to the ledger refused that bears on its keys: any refusal of descOf (a chain the engine
 * never judged, which would hold no key to anything), and each GZ0301, a key past PostgreSQL's B-tree entry.
 *
 * @param declarations - The installation's declarations.
 * @returns descOf's refusals, and each GZ0301 refusal's relation and message.
 */
const keyRefusals = async (
  declarations: ReadonlyArray<unknown>,
): Promise<{ readonly described: ReadonlyArray<string>; readonly keys: ReadonlyArray<string> }> => {
  const compiled = await compile({ all: declarations });
  const refusals = compiled.kind === "refused" ? compiled.refusals : [];

  return {
    described: refusals.filter((r) => r.at.kind === "described").map((r) => `${r.code} ${r.message}`),
    keys: refusals
      .filter((r) => r.code === "GZ0301")
      .map((r) => `${r.at.kind === "node" ? r.at.names.join(".") : ""} ${r.message}`),
  };
};

/** The one GZ0301 an 804-byte learner meets: SnapshotRecord's key, past the B-tree entry because of its learner. */
const snapshotRecordPastChild = regex("^past_ledger\\.SnapshotRecord .* because of `child`");

describe("a learner type's byte bound", () => {
  it("is the room the ledger's widest key leaves: no key is past the B-tree entry at 803 bytes", async () => {
    assert.deepStrictEqual(await keyRefusals([widest.access.layer, ...widestLedger.declarations]), {
      described: [],
      keys: [],
    });
  });

  it("is the room the ledger's widest key leaves: SnapshotRecord's key is past the B-tree entry at 804 bytes", async () => {
    const { described, keys } = await keyRefusals([past.access.layer, ...pastLedger.declarations]);
    assert.deepStrictEqual(described, []);
    assert.deepStrictEqual(
      keys.map((m) => snapshotRecordPastChild.test(m)),
      [true],
      keys.join("\n"),
    );
  });
});
