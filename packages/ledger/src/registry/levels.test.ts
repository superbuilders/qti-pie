/**
 * The registry's grader roster against a real fixture with a known answer: metis's AlphaTest grader
 * version 1 (`@metis/alphatest-operators` roster), whose prompt digest metis states as the SHA-256
 * of the UTF-8 JSON array `[instructions, criteria]`, `073e20fb…`, and node's own SHA-256 of that
 * text: `promptDigestOf`, which `registryOf` writes as each `Grader` tuple's `prompt`, computes
 * that digest from the version's text, never a caller's. grizzle Next reads no constant relation's
 * tuples on the host, so the digest is held where it is computed.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { assert, describe, it } from "@effect/vitest";
import { promptDigestOf } from "#ledger/registry/levels.schema.ts";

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
  it("computes each grader version's prompt digest from its instructions and criteria", () => {
    const digestOf = (instructions: string, criteria: string) =>
      createHash("sha256")
        .update(JSON.stringify([instructions, criteria]), "utf8")
        .digest("hex");

    assert.strictEqual(digestOf(alphaTest.instructions, alphaTest.criteria), metisDigest);
    assert.strictEqual(promptDigestOf(alphaTest), metisDigest);
    assert.strictEqual(
      promptDigestOf({ ...alphaTest, criteria: "{{rubric}}" }),
      digestOf(alphaTest.instructions, "{{rubric}}"),
    );
  });
});
