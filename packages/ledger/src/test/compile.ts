/**
 * Compiles schema values with grizzle's compiler, as `grizzle generate` does, and answers its
 * refusals: descOf over the values, then a fresh `generate` request to the built engine, with no
 * database. The engine is the one built at the grizzle the harness pins (`QTI_PIE_GRIZZLE_ENGINE`,
 * by default grizzle's read-only build at de552d84); its request and answer lines are
 * grizzle-engine's protocol (`requestLine`, `readAnswer`), the ones grizzle's command line
 * exchanges with it.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import {
  type At,
  type Installed,
  readAnswer,
  requestLine,
} from "@bjornpagen/grizzle-engine/protocol";
import { descOf, type ModuleExport } from "@bjornpagen/grizzle-schema/desc-of";
import { encodeInput } from "@bjornpagen/grizzle-schema/wire";

/**
 * The built grizzle-compile the cases run.
 */
export const engine: string =
  process.env["QTI_PIE_GRIZZLE_ENGINE"] ??
  join(homedir(), ".cache/grizzle-reset/engines/de552d84/grizzle-compile");

/**
 * Where a described node was built: its file (a path from the repository's root), and a 1-based
 * line and column.
 */
export interface Span {
  readonly file: string;
  readonly line: number;
  readonly column: number;
}

/**
 * Where a refusal stands: the described node the engine names, by its preorder index over the
 * described input, with that node itself, the names of the objects enclosing it, outermost first
 * (its relation, query or law, then its attribute), and the span of the nearest spanned node from
 * it up (its own, where descOf spanned it), as the input's span table states it; descOf's own
 * refusal, at the source place descOf answers; or none.
 */
export type RefusedAt =
  | {
      readonly kind: "node";
      readonly index: number;
      readonly names: ReadonlyArray<string>;
      readonly node: unknown;
      readonly span: Span | undefined;
    }
  | {
      readonly kind: "described";
      readonly file: string;
      readonly line: number;
      readonly column: number;
    }
  | { readonly kind: "none" };

/**
 * One refusal the engine or descOf answered: its code, its message and where it stands.
 */
export interface Refused {
  readonly code: string;
  readonly message: string;
  readonly at: RefusedAt;
}

/**
 * What a compile answered: generated, or its refusals.
 */
export type Compiled =
  | { readonly kind: "generated" }
  | { readonly kind: "refused"; readonly refusals: ReadonlyArray<Refused> };

/**
 * What grizzle's descOf answers for a probe module: the compile inputs of its installations, or its
 * refusals.
 */
export type Described = ReturnType<typeof descOf>;

/**
 * One update program of a described installation, as descOf describes it.
 */
export type DescribedProgram = Extract<
  Described,
  { readonly kind: "described" }
>["inputs"][number]["description"]["schemas"][number]["updatePrograms"][number];

/**
 * Describes every value of `values` (a module's exports, by name) as grizzle's descOf does for
 * `grizzle generate`, from one probe module, with no engine: the compile inputs of the
 * installations they declare, or descOf's refusals.
 *
 * @param values - The exports.
 * @returns DescOf's answer.
 */
export const describeValues = (values: Readonly<Record<string, unknown>>): Described => {
  /**
   * The repository's root, which every span's file is a path from.
   */
  const root = resolve(import.meta.dirname, "../../../..");
  const exports: Array<ModuleExport> = Object.entries(values).map(([name, value]) => ({
    export: name,
    module: "probe.schema.ts",
    value,
  }));

  return descOf(root, exports);
};

/**
 * Compiles every value of `values` (a module's exports, by name) as one installation set, fresh.
 *
 * @param values - The exports.
 * @returns Generated, or the refusals of descOf or of the engine.
 * @throws Error The engine is absent, answered nothing, or answered what is neither generated nor
 *   refused.
 */
export const compile = async (values: Readonly<Record<string, unknown>>): Promise<Compiled> => {
  if (!existsSync(engine)) {
    throw new Error(
      `No grizzle-compile at ${engine}: build one at the harness's grizzle, or set QTI_PIE_GRIZZLE_ENGINE`,
    );
  }
  const described = describeValues(values);
  if (described.kind === "refused") {
    return {
      kind: "refused",
      refusals: described.refusals.map((r) => ({
        at: { column: r.column, file: r.file, kind: "described", line: r.line } as const,
        code: r.code,
        message: r.message,
      })),
    };
  }
  const installations = described.inputs.map((input): Installed => {
    const wire = encodeInput(input);
    if (wire.kind === "refused") {
      throw new Error(`the description does not encode: ${JSON.stringify(wire.refusal)}`);
    }

    return {
      history: { kind: "fresh" },
      input: wire.text,
      installer: "bootstrapSuperuser",
      planAdvice: "off",
    };
  });
  const [first, ...rest] = installations;
  if (first === undefined) {
    throw new Error("the values describe no installation, so there is nothing to compile");
  }
  const line = requestLine({ installations: [first, ...rest], kind: "generate" });
  const out = spawnSync(engine, [], { env: {}, input: `${line}\n`, maxBuffer: 1 << 30 });
  const text = out.stdout.toString("utf8").trim();
  if (text === "") {
    throw new Error(
      `grizzle-compile answered nothing: ${out.stderr.toString("utf8").slice(0, 2000)}`,
    );
  }
  const read = readAnswer(text);
  if (read.kind === "malformed") {
    throw new Error(
      `grizzle-compile answered no protocol line (${read.detail}): ${text.slice(0, 2000)}`,
    );
  }
  const answer = read.value;
  if (answer.kind === "generated") {
    return { kind: "generated" };
  }
  if (answer.kind === "refused") {
    const inputs = installations.map((i) => describedOf(JSON.parse(i.input)));

    return {
      kind: "refused",
      refusals: answer.refusals.map((r) => ({
        at: atOf(inputs, r.at),
        code: r.code,
        message: r.message,
      })),
    };
  }
  throw new Error(`grizzle-compile answered neither generated nor refused: ${text.slice(0, 2000)}`);
};

/**
 * One spanned node of a described input: its preorder index, its file's index in the span table's
 * files, its place.
 */
interface NodeSpan {
  readonly node: number;
  readonly file: number;
  readonly line: number;
  readonly column: number;
}

/**
 * A compile input's canonical text, parsed, as far as a refusal's place reads it: its description
 * and its span table.
 */
interface DescribedInput {
  readonly description: unknown;
  readonly files: ReadonlyArray<string>;
  readonly spans: ReadonlyMap<number, NodeSpan>;
}

/**
 * Whether a value is a span table's entry.
 *
 * @param v - The value.
 * @returns Whether it holds a node, a file index, a line and a column, each a number.
 */
const isNodeSpan = (v: unknown): v is NodeSpan =>
  v !== null &&
  typeof v === "object" &&
  "node" in v &&
  typeof v.node === "number" &&
  "file" in v &&
  typeof v.file === "number" &&
  "line" in v &&
  typeof v.line === "number" &&
  "column" in v &&
  typeof v.column === "number";

/**
 * The description and span table of a compile input's canonical text, parsed: its members in the
 * canonical (name) order the engine's preorder index counts, and each spanned node's place by its
 * index.
 *
 * @param parsed - The parsed text.
 * @returns Its description (undefined where it holds none) and its spans.
 */
const describedOf = (parsed: unknown): DescribedInput => {
  const input = parsed !== null && typeof parsed === "object" ? parsed : {};
  const table =
    "spans" in input && input.spans !== null && typeof input.spans === "object" ? input.spans : {};
  const files =
    "files" in table && Array.isArray(table.files)
      ? table.files.filter((f) => typeof f === "string")
      : [];
  const entries =
    "spans" in table && Array.isArray(table.spans) ? table.spans.filter(isNodeSpan) : [];

  return {
    description: "description" in input ? input.description : undefined,
    files,
    spans: new Map(entries.map((e) => [e.node, e] as const)),
  };
};

/**
 * The object at a preorder index of a described input (the index of its `{` among every object's in
 * the description's canonical text, as the engine's `at: {kind: "node", node}` counts it), with the
 * names of the objects enclosing it, itself among them, outermost first: the relation, query or law
 * the node stands in, then its attribute; and the preorder indexes of the objects enclosing it,
 * itself first, outermost last.
 *
 * @param description - The described input's `description`.
 * @param index - The preorder index.
 * @returns The object, its enclosing names and its enclosing indexes, or undefined past the last.
 */
const nodeAt = (
  description: unknown,
  index: number,
):
  | {
      readonly node: unknown;
      readonly names: ReadonlyArray<string>;
      readonly up: ReadonlyArray<number>;
    }
  | undefined => {
  let seen = -1;
  const walk = (
    v: unknown,
    enclosing: ReadonlyArray<string>,
    above: ReadonlyArray<number>,
  ):
    | {
        readonly node: unknown;
        readonly names: ReadonlyArray<string>;
        readonly up: ReadonlyArray<number>;
      }
    | undefined => {
    if (Array.isArray(v)) {
      for (const x of v) {
        const found = walk(x, enclosing, above);
        if (found !== undefined) {
          return found;
        }
      }
    } else if (v !== null && typeof v === "object") {
      seen += 1;
      const own = "name" in v ? v.name : undefined;
      const names = typeof own === "string" ? [...enclosing, own] : enclosing;
      const up = [seen, ...above];
      if (seen === index) {
        return { names, node: v, up };
      }
      for (const x of Object.values(v)) {
        const found = walk(x, names, up);
        if (found !== undefined) {
          return found;
        }
      }
    }

    return undefined;
  };

  return walk(description, [], []);
};

/**
 * A refusal's place, resolved over the described input it names (the first, the one installation a
 * probe compiles): the node, the names it stands in, and the span of the nearest spanned node from
 * it up, as grizzle's own refusal locator reads the input's span table.
 *
 * @param inputs - Each installation's described input, in request order.
 * @param at - The engine's `at`.
 * @returns The node, the names it stands in and its span, or none.
 */
const atOf = (inputs: ReadonlyArray<DescribedInput>, at: At): RefusedAt => {
  if (at.kind !== "node") {
    return { kind: "none" };
  }
  const input = inputs[0];
  const found = input === undefined ? undefined : nodeAt(input.description, at.node);
  const spanned = (found?.up ?? []).map((i) => input?.spans.get(i)).find((s) => s !== undefined);
  const file = spanned === undefined ? undefined : input?.files[spanned.file];
  const span =
    spanned === undefined || file === undefined
      ? undefined
      : { column: spanned.column, file, line: spanned.line };

  return { index: at.node, kind: "node", names: found?.names ?? [], node: found?.node, span };
};
