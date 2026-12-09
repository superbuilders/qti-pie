/**
 * The locks each write program of a login borrows, as `grizzle generate` ranked them in the login's
 * served file (`served/<login>.json`), decoded once by the engine's own served decoder
 * (`internal/plan/serve.ts` servedFile): what a test holds a write's isolation to.
 *
 * Grizzle's public compile states no lock: statementsOf gives each way a call runs, its advice
 * and its statements, and none of the ranks its variants borrow. So this reads the served file
 * through the engine's internals, the one reading of them qti-pie keeps, until grizzle states each
 * change variant's borrowed locks in public (`docs/grizzle-findings.md`, "No public view of the
 * locks a served write borrows").
 *
 * @module
 */
import path from "node:path";
import { servedFile } from "@bjornpagen/grizzle-engine/internal/plan/serve.ts";
import type {
  ServedChange,
  ServedVariants,
} from "@bjornpagen/grizzle-engine/internal/plan/serve.ts";
import { Effect, Result, Schema } from "effect";
import { textIn } from "#plan-budget/store.ts";
import type { StoreFailed } from "#plan-budget/store.ts";

/**
 * A lock a served write borrows (grizzle's core/certificate.ts BorrowLock): a declared unit's at
 * its key (`unit`), a series' (`series`), or a relation's derived unit's at its primary key
 * (`rows`), which a read that binds that key whole is held under and every served write of the
 * relation's rows borrows exclusively at the written row (grizzle's
 * analysis/isolation/borrows.ts groupOf, groupPlaces).
 */
export type BorrowedLock = ServedChange["program"]["ranks"][number]["lock"];

/**
 * A served file this grizzle cannot read: its text is not JSON (`json`), or it is JSON this
 * grizzle's served decoder refuses (`form`), a file another grizzle's generate wrote, or one no
 * `grizzle generate` wrote.
 */
export class ServedUnreadable extends Schema.TaggedError<ServedUnreadable>()("ServedUnreadable", {
  detail: Schema.String,
  file: Schema.String,
  rule: Schema.Literals(["form", "json"]),
}) {
  /**
   * The file, what broke it, and what repairs it.
   */
  override get message(): string {
    return `The served file ${this.file} does not read with this grizzle (${this.rule}): ${this.detail}. Write it again with this checkout's \`grizzle generate\`.`;
  }
}

/**
 * A login's served file, decoded by this grizzle.
 *
 * @param file - The file.
 * @returns Its programs, role by role; refused where it cannot be read, is not JSON, or this
 *   grizzle's served decoder refuses it.
 */
const servedIn = (file: string) =>
  Effect.flatMap(textIn(file), (text) =>
    Effect.fromResult(
      Result.mapError(
        Schema.decodeUnknownResult(Schema.fromJsonString(Schema.Unknown))(text),
        (error) => new ServedUnreadable({ detail: error.message, file, rule: "json" }),
      ),
    ).pipe(
      Effect.flatMap((json) => {
        const decoded = servedFile(json);

        return decoded.ok
          ? Effect.succeed(decoded.value)
          : Effect.fail(
              new ServedUnreadable({ detail: decoded.error.message, file, rule: "form" }),
            );
      }),
    ),
  );

/**
 * Every change a change program's variants compile, each fill context's set's, holding then
 * lacking.
 *
 * @param variants - The program's variants.
 * @returns Its changes.
 */
const changesOf = (variants: ServedVariants): readonly ServedChange[] => {
  switch (variants.kind) {
    case "change": {
      return [variants.change];
    }
    case "split": {
      return [...changesOf(variants.holding), ...changesOf(variants.lacking)];
    }
  }
};

/**
 * Every lock a write program's variants borrow, each once, by rank, its place's prefix in the
 * installation's lock order (grizzle's lower/conservative/types.ts LockRank `prefix`), over every
 * change its variants compile ({@link changesOf}).
 *
 * @param variants - The program's variants.
 * @returns Its locks, in rank order.
 */
const locksIn = (variants: ServedVariants): readonly BorrowedLock[] =>
  [
    ...new Map(
      changesOf(variants).flatMap(({ program }) =>
        program.ranks.map((ranked) => [JSON.stringify(ranked.lock), ranked] as const),
      ),
    ).values(),
  ]
    .toSorted((a, b) => Number(a.prefix > b.prefix) - Number(a.prefix < b.prefix))
    .map(({ lock }) => lock);

/**
 * The locks each write program of a login borrows, by `<login>.<role>.<program>`, over every
 * variant its fill contexts compile, as generate ranked them.
 *
 * @param migrations - The schema's migrations directory.
 * @param login - The login, by its served file's name.
 * @returns Each write program's locks, each once, in rank order; refused where the file cannot be
 *   read or this grizzle cannot decode it.
 */
export const borrowedLocksOf = (
  migrations: string,
  login: string,
): Effect.Effect<ReadonlyMap<string, readonly BorrowedLock[]>, ServedUnreadable | StoreFailed> =>
  Effect.map(
    servedIn(path.join(migrations, "served", `${login}.json`)),
    (served) =>
      new Map(
        served.roles.flatMap((role) =>
          role.members.flatMap((member): readonly (readonly [string, readonly BorrowedLock[]])[] =>
            member.kind === "change"
              ? [[`${login}.${role.name}.${member.name}`, locksIn(member.variants)]]
              : [],
          ),
        ),
      ),
  );
