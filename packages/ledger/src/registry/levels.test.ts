/**
 * The registry's grader roster against a real fixture with a known answer: metis's AlphaTest grader
 * version 1 (`@metis/alphatest-operators` roster), whose prompt digest metis states as the SHA-256
 * of the UTF-8 JSON array `[instructions, criteria]`, `073e20fb…`, and node's own SHA-256 of that
 * text: the `Grader` row `registryOf` installs carries that digest, computed from the version's
 * text, never a caller's.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { Rubrics } from "#ledger/rubrics.ts";
import { registryOf } from "#ledger/registry/levels.schema.ts";
import { rubricsOf } from "#ledger/rubrics.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { customOperators } from "#ledger/registry/operators.schema.ts";

/**
 * Metis's AlphaTest grader version 1, its text as metis's roster writes it.
 */
const alphaTest = {
  class: "rubric-score",
  criteria:
    "You are a grading assistant. Evaluate the student's response using the rubric below.\n\nRUBRIC AND SCORING CRITERIA:\n{{rubric}}\n\n{{passage}}QUESTION:\n{{question}}\n\nSTUDENT'S RESPONSE:\n\"{{response}}\"\n\nScore range: 0 to {{maximum}}. Provide a numeric score and constructive feedback.\nFollow the scoring logic and feedback guidelines in the rubric exactly.\nNever provide a model answer. Focus feedback on how the student can improve.",
  effort: "high",
  endpoint: "https://gateway.invalid/v1",
  instructions:
    "You are a grading assistant. Provide detailed feedback and assign a score from 0 to {{maximum}}. Always respond with valid JSON containing 'feedback' and 'score' fields.",
  maxOutputTokens: 128_000,
  vendor: "vercel-ai-gateway",
  version: "rubric-score-1",
} as const;

/**
 * The digest metis's roster states for {@link alphaTest}.
 */
const metisDigest = "073e20fb8d88fa6f92d076daf15016a6c86c7acaa4a3cb39f2e4bebe5192ea6c";

describe("the grader roster", () => {
  it("stores each grader version's prompt digest computed from its instructions and criteria", () => {
    const registry = registryOf("probe", rubricsOf("probe", qtiOf("probe", qtiStoredOf("probe"))), {
      catEngines: [],
      graders: [alphaTest, { ...alphaTest, criteria: "{{rubric}}", version: "rubric-score-2" }],
      operators: customOperators,
    });
    const digestOf = (instructions: string, criteria: string) =>
      createHash("sha256")
        .update(JSON.stringify([instructions, criteria]), "utf8")
        .digest("hex");

    assert.strictEqual(digestOf(alphaTest.instructions, alphaTest.criteria), metisDigest);
    assert.deepStrictEqual(
      registry.relations.Grader.rows.map(({ prompt, version }) => [version, prompt]),
      [
        ["rubric-score-1", metisDigest],
        ["rubric-score-2", digestOf(alphaTest.instructions, "{{rubric}}")],
      ],
    );
  });
});

/**
 * Grizzle's refusal of a closed relation's rows, as far as the test reads it: a `CompileError`
 * whose reason is `Refused`, at the relation and rows it names.
 */
const RowsRefused = Schema.Struct({
  _tag: Schema.Literal("CompileError"),
  reason: Schema.Struct({
    _tag: Schema.Literal("Refused"),
    at: Schema.Struct({ label: Schema.String }),
  }),
});

describe("the operator roster", () => {
  it.effect(
    "refuses two classes registered under one definition URI, which identifies one operator (ASI Table 5.37.2)",
    () =>
      Effect.gen(function* refusesSharedDefinition() {
        const [first, second] = customOperators;
        assert.isDefined(first);
        assert.isDefined(second);
        const shared = yield* Effect.flip(
          Effect.try({
            catch: (error) => error,
            try: () =>
              registryOf(Rubrics, {
                catEngines: [],
                graders: [],
                operators: [first, { ...second, definition: first.definition }],
              }),
          }),
        );
        const refused = yield* Schema.decodeUnknownEffect(RowsRefused)(shared);

        assert.strictEqual(refused.reason.at.label, "closed.relation DefinitionClass rows 0 and 1");
        assert.doesNotThrow(() =>
          registryOf(Rubrics, { catEngines: [], graders: [], operators: [first, second] }),
        );
      }),
  );
});
