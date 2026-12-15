/**
 * A test's `toolsEnabled` as Timeback admits it: an object whose every member is a boolean, the
 * one shape the old service's write schema ever admitted (beyond-qti-2 9d08345
 * `src/routes/assessment-tests/assessment-test.ts` `toolsEnabledSchema`, `z.record(z.string(),
 * z.boolean())`), stored as one `TestTools` row and a `TestTool` row a tool. Anything else is
 * refused whole, never stored with a member dropped, so the loader's count of refusals over
 * TimeBack's tests is the count of tests whose `toolsEnabled` the store cannot hold (QTI-service's
 * ruling, 2026-12-11). A test with no `toolsEnabled` writes neither fact.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { Result, Schema } from "effect";
import type { MetadataValue } from "#qti-history/metadata.ts";
import type { TestTool, TestTools } from "#qti-history/relations.schema.ts";

/**
 * The most UTF-8 bytes of a tool's name, `ToolName`'s bound.
 */
export const toolNameMaxBytes = 255;

/**
 * Why a `toolsEnabled` cannot be stored: it is no object (`shape`), a member is no boolean
 * (`enabled`), or a tool's name is a text the store cannot hold (`name`: U+0000, an unpaired
 * surrogate, a text not in NFC, or past {@link toolNameMaxBytes}).
 */
export type ToolsRefusalReason = "enabled" | "name" | "shape";

/**
 * A test's `toolsEnabled` Timeback cannot store, refused whole: the tool it names (`""` for the
 * whole value) and why. Repair the test at its source; nothing of the write is stored.
 */
export class ToolsRefused extends Schema.TaggedError<ToolsRefused>()("ToolsRefused", {
  reason: Schema.Literals(["enabled", "name", "shape"]),
  tool: Schema.String,
}) {
  /**
   * The tool and the reason, in one sentence.
   */
  override get message(): string {
    const why: Record<ToolsRefusalReason, string> = {
      enabled: `is enabled by a value that is no boolean`,
      name: `is a name the store cannot hold (U+0000, an unpaired surrogate, a text not in NFC, or more than ${String(toolNameMaxBytes)} UTF-8 bytes)`,
      shape: "is no object of booleans",
    };

    return this.reason === "shape"
      ? `The test's toolsEnabled ${why.shape}. Write an object whose every member is true or false.`
      : `The tool "${this.tool}" of the test's toolsEnabled ${why[this.reason]}. Repair it before writing the test.`;
  }
}

/**
 * A test's key and the change that writes its tools.
 */
export interface ToolsChange {
  readonly identifier: string;
  readonly kind: "test";
  readonly seq: bigint;
}

/**
 * The facts a test's `toolsEnabled` is stored as, each its relation's own fact as a ChangeSet
 * inserts it, so a field the schema adds or drops fails this module's type, not a load.
 */
export interface ToolsFacts {
  readonly TestTool: readonly gSchema.CallerRow<typeof TestTool>[];
  readonly TestTools: readonly gSchema.CallerRow<typeof TestTools>[];
}

/**
 * The facts of a test's `toolsEnabled`: one `TestTools` row with its count of tools (an empty
 * object is a row of none) and a `TestTool` row a member, placed below that count in the object's
 * order, or the refusal of a value the store cannot hold.
 *
 * @param change - The test's key and the change's seq.
 * @param toolsEnabled - The test's `toolsEnabled` member's value.
 * @returns The facts, or {@link ToolsRefused}.
 */
export const toolsFactsOf = (
  change: ToolsChange,
  toolsEnabled: MetadataValue,
): Result.Result<ToolsFacts, ToolsRefused> => {
  if (toolsEnabled === null || typeof toolsEnabled !== "object" || Array.isArray(toolsEnabled)) {
    return Result.fail(ToolsRefused.make({ reason: "shape", tool: "" }));
  }
  const tools: { readonly enabled: boolean; readonly tool: string }[] = [];
  for (const [tool, enabled] of Object.entries(toolsEnabled)) {
    if (
      tool.includes("\u0000") ||
      !tool.isWellFormed() ||
      tool.normalize("NFC") !== tool ||
      new TextEncoder().encode(tool).length > toolNameMaxBytes
    ) {
      return Result.fail(ToolsRefused.make({ reason: "name", tool }));
    }
    if (typeof enabled !== "boolean") {
      return Result.fail(ToolsRefused.make({ reason: "enabled", tool }));
    }
    tools.push({ enabled, tool });
  }
  const count = BigInt(tools.length);

  return Result.succeed({
    TestTool: tools.map((one, place) => ({
      ...change,
      ...one,
      place: BigInt(place),
      tools: count,
    })),
    TestTools: [{ ...change, tools: count }],
  });
};
