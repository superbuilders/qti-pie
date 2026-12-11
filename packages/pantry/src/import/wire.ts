/**
 * A package's program as it crosses a thread (`#pantry/import/pool.ts`): the structured clone keeps
 * plain rows, `bigint`s and bytes but no class, so each grizzle `Sha256` crosses as its hex
 * ({@link wireOf}) and is read back by grizzle's own parse ({@link programOf}); and what a worker
 * answers for one package ({@link WorkerAnswer}).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type { PackageProgram } from "#pantry/import/program.ts";
import type { ImportRefused } from "#pantry/import/rules.ts";

/**
 * A digest as it crosses a thread: its lowercase hex.
 */
interface WireDigest {
  readonly sha256: string;
}

/**
 * What a worker answers for one package: its program on the wire, the refusal admission made of
 * it, or the defect that ended its admission.
 */
export type WorkerAnswer =
  | { readonly _tag: "Admitted"; readonly program: unknown }
  | {
      readonly _tag: "Refused";
      readonly refusal: {
        readonly detail: string;
        readonly origin: ImportRefused["origin"];
        readonly rules: ImportRefused["rules"];
      };
    }
  | { readonly _tag: "Defect"; readonly message: string };

/**
 * Whether a value is a grizzle digest: the one class a program's rows hold.
 *
 * @param value - A value of a program.
 * @returns Whether it is one.
 */
const isDigest = (value: unknown): value is g.Sha256 =>
  typeof value === "object" &&
  value !== null &&
  "toHex" in value &&
  typeof value.toHex === "function";

/**
 * Whether a value is a digest as it crossed a thread.
 *
 * @param value - A value off the wire.
 * @returns Whether it is one.
 */
const isWireDigest = (value: unknown): value is WireDigest =>
  typeof value === "object" &&
  value !== null &&
  Object.keys(value).length === 1 &&
  "sha256" in value &&
  typeof value.sha256 === "string";

/**
 * A program's value as it crosses a thread: every digest as its hex, every array and plain object
 * read the same way, every other value as it is.
 *
 * @param value - A program, or a value of one.
 * @returns It, for the structured clone.
 */
export const wireOf = (value: unknown): unknown => {
  if (isDigest(value)) {
    return { sha256: value.toHex() };
  }

  if (Array.isArray(value)) {
    return value.map(wireOf);
  }

  if (typeof value === "object" && value !== null && !(value instanceof Uint8Array)) {
    return Object.fromEntries(Object.entries(value).map(([key, held]) => [key, wireOf(held)]));
  }

  return value;
};

/**
 * A value off the wire with every digest read back by grizzle's parse.
 *
 * @param value - A value off the wire.
 * @returns It, with its digests.
 * @throws A defect where a digest's hex is none, which no worker writes.
 */
const unwired = (value: unknown): unknown => {
  if (isWireDigest(value)) {
    const read = g.Sha256.fromHex(value.sha256);
    if (!read.ok) {
      throw new Error(`an admission worker sent ${value.sha256}, which is no digest's hex`);
    }

    return read.value;
  }

  if (Array.isArray(value)) {
    return value.map(unwired);
  }

  if (typeof value === "object" && value !== null && !(value instanceof Uint8Array)) {
    return Object.fromEntries(Object.entries(value).map(([key, held]) => [key, unwired(held)]));
  }

  return value;
};

/**
 * Whether a value read back off the wire is a program: the fields every program holds.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isProgram = (value: unknown): value is PackageProgram =>
  typeof value === "object" &&
  value !== null &&
  "documents" in value &&
  "foreign" in value &&
  "insert" in value &&
  "media" in value &&
  "package" in value;

/**
 * A program off the wire.
 *
 * @param wire - What a worker sent.
 * @returns The program.
 * @throws A defect where it is none, which no worker sends.
 */
export const programOf = (wire: unknown): PackageProgram => {
  const program = unwired(wire);
  if (!isProgram(program)) {
    throw new Error("an admission worker sent no program");
  }

  return program;
};
