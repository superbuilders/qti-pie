/**
 * A package's entries and its program as they cross a thread (`#qti/import/pool.ts`): the
 * structured clone keeps plain rows, `bigint`s and bytes but no class, so each grizzle `Sha256`
 * crosses as its hex and each `Option` as its value or `null` ({@link wireOf}), read back by
 * grizzle's own parse and `Option`'s ({@link entriesOf}, {@link programOf}); what a worker answers
 * for one package ({@link WorkerAnswer}); and the request and reply each carry, under one id
 * ({@link WorkerRequest}, {@link WorkerReply}).
 *
 * @module
 */
import { Option } from "effect";
import { Sha256 } from "@bjornpagen/grizzle/run";
import { admittedProgram } from "#qti/import/admitted.ts";
import type { PackageProgram } from "#qti/import/admitted.ts";
import type { PackageProgramFields } from "#qti/import/program.ts";
import type { ImportRefused } from "#qti/import/rules.ts";
import type { PackageFile } from "#qti/package/read.ts";

/**
 * An `Option` as it crosses a thread: its value, or `null` for none.
 */
interface WireOption {
  readonly option: unknown;
}

/**
 * Whether a value is an `Option` as it crossed a thread.
 *
 * @param value - A value off the wire.
 * @returns Whether it is one.
 */
const isWireOption = (value: unknown): value is WireOption =>
  typeof value === "object" &&
  value !== null &&
  Object.keys(value).length === 1 &&
  "option" in value;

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
 * A job the pool posts to a worker: one package's entries on the wire, under the request's id,
 * which no other request of the pool holds.
 */
export interface WorkerRequest {
  readonly entries: unknown;
  readonly id: number;
}

/**
 * A worker's reply to one request: its answer, under the id of the request it answers, so the pool
 * pairs an answer only with its own request and a reply to any other is a defect, never a pairing.
 */
export interface WorkerReply {
  readonly answer: WorkerAnswer;
  readonly id: number;
}

/**
 * Whether a value is a grizzle digest: the one class a program's rows hold. Bytes are none, though
 * a `Uint8Array` has a `toHex` of its own (ES2026), so bytes are told apart first.
 *
 * @param value - A value of a program.
 * @returns Whether it is one.
 */
const isDigest = (value: unknown): value is Sha256 =>
  typeof value === "object" &&
  value !== null &&
  !(value instanceof Uint8Array) &&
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

  if (Option.isOption(value)) {
    return { option: Option.getOrNull(Option.map(value, wireOf)) };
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
  if (isWireOption(value)) {
    return Option.map(Option.fromNullishOr(value.option), unwired);
  }

  if (isWireDigest(value)) {
    const read = Sha256.fromHex(value.sha256);
    if (read.tag === "Refused") {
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
 * Whether a value read back off the wire holds a program's fields: the fields every program holds.
 *
 * @param value - The value.
 * @returns Whether it does.
 */
const isProgram = (value: unknown): value is PackageProgramFields =>
  typeof value === "object" &&
  value !== null &&
  "documents" in value &&
  "foreign" in value &&
  "insert" in value &&
  "media" in value &&
  "package" in value;

/**
 * A program off the wire: what an admission worker's `admitPackage` built
 * (`#qti/import/answer.ts`), admitted again, since the structured clone keeps no class
 * (`#qti/import/admitted.ts`). Only the pool calls it, on a worker's `Admitted` answer.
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

  return admittedProgram(program);
};

/**
 * Whether a value read back off the wire is a package's entries: an array of entries, each with its
 * kind and path.
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isEntries = (value: unknown): value is readonly PackageFile[] =>
  Array.isArray(value) &&
  value.every(
    (entry: unknown) =>
      typeof entry === "object" && entry !== null && "kind" in entry && "path" in entry,
  );

/**
 * A package's entries off the wire, every media entry's digest and root read back.
 *
 * @param wire - What the pool sent.
 * @returns The entries.
 * @throws A defect where they are none, which the pool never sends.
 */
export const entriesOf = (wire: unknown): readonly PackageFile[] => {
  const entries = unwired(wire);
  if (!isEntries(entries)) {
    throw new Error("the admission pool sent no package's entries");
  }

  return entries;
};
