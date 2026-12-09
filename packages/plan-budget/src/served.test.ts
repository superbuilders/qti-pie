/**
 * What a login sends, read from grizzle's statementsOf: each program one action named
 * `<login>.<role>.<program>`, every statement of every way a call of it runs once, in the order the
 * calls first send it, SET CONSTRAINTS IMMEDIATE run where it stands and every other statement
 * planned under its call's advice; and a snapshot.json that cannot be read, or is not JSON,
 * refused with the rule it breaks, never thrown.
 *
 * @module
 */
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { actionsIn, snapshotIn } from "#plan-budget/served.ts";
import type { ActionStep } from "#plan-budget/served.ts";

/**
 * The statements the programs here send: a write, a family's write and SET CONSTRAINTS IMMEDIATE,
 * which a ChangeSet's variants share or not, and a read's two pages.
 */
const sent = {
  family: { name: "grizzle_f", sql: 'INSERT INTO "s"."f" VALUES ($1)', step: "familyWrite" },
  immediate: { name: "grizzle_i", sql: "SET CONSTRAINTS ALL IMMEDIATE", step: "immediate" },
  page: { name: "grizzle_p", sql: 'SELECT * FROM "s"."t" WHERE "k" > $1', step: "page" },
  read: { name: "grizzle_r", sql: 'SELECT * FROM "s"."t"', step: "read" },
  write: { name: "grizzle_w", sql: 'INSERT INTO "s"."t" VALUES ($1)', step: "write" },
} as const;

/**
 * A statement of {@link sent} planned under `advice`, as the specification states its step.
 *
 * @param statement - The statement.
 * @param advice - Its call's advice.
 * @returns Its step.
 */
const planned = (statement: (typeof sent)[keyof typeof sent], advice: string): ActionStep => ({
  advice,
  bytes: Buffer.byteLength(statement.sql),
  kind: "plan",
  name: statement.name,
  sent: statement.step,
  sql: statement.sql,
});

/**
 * SET CONSTRAINTS IMMEDIATE, run where it stands.
 */
const ran: ActionStep = {
  bytes: Buffer.byteLength(sent.immediate.sql),
  kind: "run",
  name: sent.immediate.name,
  sent: "immediate",
  sql: sent.immediate.sql,
};

describe("a login's statements, as actions", () => {
  it.effect(
    "are one action a program, each statement once in the order first sent, immediate run and every other planned under its call's advice",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a role's paged read and its ChangeSet of one variant or two, sharing its write and its SET CONSTRAINTS IMMEDIATE, with or without one",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"immediate" | "none" | "one" | "two">([
              "immediate",
              "none",
              "one",
              "two",
            ] as const),
            generator: (source) => ({
              immediate: source.draw(element([false, true] as const)),
              variants: source.draw(element(["one", "two"] as const)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "grizzle program/statements.ts: SentStep `immediate` is a utility statement PostgreSQL plans nothing of, every other a statement it plans, each under its call's advice (CallStatements advice)",
            },
            suite: "plan-budget/served-actions",
          },
          ({ immediate, variants }, c) =>
            Effect.sync(() => {
              c.note(variants);
              c.note(immediate ? "immediate" : "none");
              const closing = immediate ? [sent.immediate] : [];
              const actions = actionsIn(
                "app",
                new Map([
                  [
                    "writer",
                    new Map([
                      [
                        "pages",
                        [
                          { advice: "SEQ_SCAN(t)", statements: [sent.read] },
                          { advice: "INDEX_SCAN(t t_key)", statements: [sent.page] },
                        ],
                      ],
                      [
                        "change",
                        [
                          { advice: "A", statements: [sent.write, ...closing] },
                          ...(variants === "two"
                            ? [{ advice: "B", statements: [sent.write, sent.family, ...closing] }]
                            : []),
                        ],
                      ],
                    ]),
                  ],
                ]),
              );

              assert.deepStrictEqual(actions, [
                {
                  action: "app.writer.pages",
                  steps: [
                    planned(sent.read, "SEQ_SCAN(t)"),
                    planned(sent.page, "INDEX_SCAN(t t_key)"),
                  ],
                },
                {
                  action: "app.writer.change",
                  steps: [
                    planned(sent.write, "A"),
                    ...(immediate ? [ran] : []),
                    ...(variants === "two" ? [planned(sent.family, "B")] : []),
                  ],
                },
              ]);
            }),
        ),
      ),
  );
});

describe("a snapshot.json", () => {
  it.effect("reads as its JSON value, and one missing or not JSON is refused naming it", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a snapshot.json missing, not JSON, or a JSON record",
          caseHang: Duration.seconds(30),
          coverage: requiredInSpace<"json" | "read" | "value">(["json", "read", "value"] as const),
          generator: (source) => ({
            text: source.draw(element(["missing", "not json", '{"roles":', "{}"] as const)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "grizzle compile.ts statementsOf: the snapshot is the JSON value of the snapshot.json the login's served file is committed beside, as an import of it yields it",
          },
          suite: "plan-budget/served-snapshot",
        },
        ({ text }, c) =>
          Effect.gen(function* snapshotRead() {
            const file = path.join(
              mkdtempSync(path.join(os.tmpdir(), "plan-budget-snapshot-")),
              "snapshot.json",
            );

            if (text !== "missing") {
              writeFileSync(file, text);
            }

            const read = yield* Effect.result(snapshotIn(file));

            if (read._tag === "Success") {
              c.note("value");
              assert.deepStrictEqual({ text, value: read.success }, { text: "{}", value: {} });

              return;
            }

            switch (read.failure._tag) {
              case "StoreFailed": {
                c.note("read");
                assert.deepStrictEqual(
                  { rule: read.failure.rule, text },
                  { rule: "read", text: "missing" },
                );
                break;
              }
              case "SnapshotUnreadable": {
                c.note("json");
                assert.deepStrictEqual(
                  { file: read.failure.file, json: text === "not json" || text === '{"roles":' },
                  { file, json: true },
                );
                break;
              }
            }
          }),
      ),
    ),
  );
});
