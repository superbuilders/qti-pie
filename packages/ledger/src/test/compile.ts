/**
 * Compiles schema values with grizzle's compiler, as `grizzle generate` does, and answers its refusals: descOf over the
 * values, then a fresh `generate` request to the built engine, with no database. The engine is the one built at the
 * grizzle the harness pins (`QTI_PIE_GRIZZLE_ENGINE`, by default grizzle's read-only build at 5aedc70d); its request
 * protocol is read through grizzle's own dependency on it, so no path of grizzle's tree is named here.
 *
 * @module
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { descOf, type ModuleExport } from "@bjornpagen/grizzle-schema/desc-of";
import { encodeInput } from "@bjornpagen/grizzle-schema/wire";

/** The built grizzle-compile the cases run. */
export const engine: string =
  process.env["QTI_PIE_GRIZZLE_ENGINE"] ?? join(homedir(), ".cache/grizzle-reset/engines/5aedc70d/grizzle-compile");

/**
 * Where a refusal stands: the described node the engine names, by its preorder index over the described input, with that
 * node itself and the names of the objects enclosing it, outermost first (its relation, query or law, then its
 * attribute); descOf's own refusal, at the source place descOf answers; or none.
 */
export type RefusedAt =
  | { readonly kind: "node"; readonly index: number; readonly names: ReadonlyArray<string>; readonly node: unknown }
  | { readonly kind: "described"; readonly file: string; readonly line: number; readonly column: number }
  | { readonly kind: "none" };

/** One refusal the engine or descOf answered: its code, its message and where it stands. */
export interface Refused {
  readonly code: string;
  readonly message: string;
  readonly at: RefusedAt;
}

/** What a compile answered: generated, or its refusals. */
export type Compiled = { readonly kind: "generated" } | { readonly kind: "refused"; readonly refusals: ReadonlyArray<Refused> };

/** grizzle's engine request writer, read through grizzle's own dependency on its engine package. */
const requestLineOf = async (): Promise<(request: unknown) => string> => {
  const grizzle = createRequire(import.meta.resolve("@bjornpagen/grizzle/package.json"));
  const protocol: { readonly requestLine: (request: unknown) => string } = await import(
    pathToFileURL(grizzle.resolve("@bjornpagen/grizzle-engine/protocol")).href
  );

  return protocol.requestLine;
};

/**
 * Compiles every value of `values` (a module's exports, by name) as one installation set, fresh.
 *
 * @param values - The exports.
 * @returns Generated, or the refusals of descOf or of the engine.
 * @throws Error The engine is absent, answered nothing, or answered what is neither generated nor refused.
 */
export const compile = async (values: Readonly<Record<string, unknown>>): Promise<Compiled> => {
  if (!existsSync(engine)) {
    throw new Error(`No grizzle-compile at ${engine}: build one at the harness's grizzle, or set QTI_PIE_GRIZZLE_ENGINE`);
  }
  /** The repository's root, which every span's file is a path from. */
  const root = resolve(import.meta.dirname, "../../../..");
  const exports: Array<ModuleExport> = Object.entries(values).map(([name, value]) => ({
    export: name,
    module: "probe.schema.ts",
    value,
  }));
  const described = descOf(root, exports);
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
  const installations = described.inputs.map((input) => {
    const wire = encodeInput(input);
    if (wire.kind === "refused") {
      throw new Error(`the description does not encode: ${JSON.stringify(wire.refusal)}`);
    }

    return { history: { kind: "fresh" }, input: wire.text, installer: "bootstrapSuperuser", planAdvice: "off" };
  });
  const line = (await requestLineOf())({ installations, kind: "generate" });
  const out = spawnSync(engine, [], { env: {}, input: `${line}\n`, maxBuffer: 1 << 30 });
  const text = out.stdout.toString("utf8").trim();
  if (text === "") {
    throw new Error(`grizzle-compile answered nothing: ${out.stderr.toString("utf8").slice(0, 2000)}`);
  }
  const parsed: { readonly answer?: unknown } = JSON.parse(text);
  const answer = (parsed.answer ?? parsed) as {
    readonly kind?: string;
    readonly refusals?: ReadonlyArray<{
      readonly at?: { readonly kind: string; readonly node?: number };
      readonly code: string;
      readonly message: string;
    }>;
  };
  const inputs = installations.map((i) => JSON.parse(i.input).description as unknown);
  if (answer.kind === "generated") {
    return { kind: "generated" };
  }
  if (answer.kind === "refused" && answer.refusals !== undefined) {
    return {
      kind: "refused",
      refusals: answer.refusals.map((r) => ({ at: atOf(inputs, r.at), code: r.code, message: r.message })),
    };
  }
  throw new Error(`grizzle-compile answered neither generated nor refused: ${text.slice(0, 2000)}`);
};

/**
 * The object at a preorder index of a described input (the index of its `{` among every object's in the description's
 * canonical text, as the engine's `at: {kind: "node", node}` counts it), with the names of the objects enclosing it,
 * itself among them, outermost first: the relation, query or law the node stands in, then its attribute.
 *
 * @param description - The described input's `description`.
 * @param index - The preorder index.
 * @returns The object and its enclosing names, or undefined past the last.
 */
const nodeAt = (description: unknown, index: number): { readonly node: unknown; readonly names: ReadonlyArray<string> } | undefined => {
  let seen = -1;
  const walk = (v: unknown, enclosing: ReadonlyArray<string>): { readonly node: unknown; readonly names: ReadonlyArray<string> } | undefined => {
    if (Array.isArray(v)) {
      for (const x of v) {
        const found = walk(x, enclosing);
        if (found !== undefined) {
          return found;
        }
      }
    } else if (v !== null && typeof v === "object") {
      seen += 1;
      const own = (v as { readonly name?: unknown }).name;
      const names = typeof own === "string" ? [...enclosing, own] : enclosing;
      if (seen === index) {
        return { names, node: v };
      }
      for (const x of Object.values(v)) {
        const found = walk(x, names);
        if (found !== undefined) {
          return found;
        }
      }
    }

    return undefined;
  };

  return walk(description, []);
};

/**
 * A refusal's place, resolved over the described input it names (the first, the one installation a probe compiles).
 *
 * @param inputs - Each installation's description, in request order.
 * @param at - The engine's `at`.
 * @returns The node and the names it stands in, or none.
 */
const atOf = (inputs: ReadonlyArray<unknown>, at: { readonly kind: string; readonly node?: number } | undefined): RefusedAt => {
  if (at?.kind !== "node" || at.node === undefined) {
    return { kind: "none" };
  }
  const found = nodeAt(inputs[0], at.node);

  return { index: at.node, kind: "node", names: found?.names ?? [], node: found?.node };
};
