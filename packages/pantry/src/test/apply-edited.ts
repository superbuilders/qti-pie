/**
 * A package applied through the uploader login as the database tests apply one: its import program
 * read, one edit of its inputs, and the login's `insertWrite` member called on its facts and its
 * item refs' traits as the import states them (`foreignTraitsOf`), its
 * refusal by the schema's laws an answer beside its outcome; and the laws a refusal is matched
 * against, read back through the author login. A test judges its own package by its manifest
 * identifier ({@link packageStored}), never by a count of every stored package, so it holds beside
 * another file's imports.
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import type * as g from "@bjornpagen/grizzle";
import { Duration, Effect } from "effect";
import { AuthorLogin, UploaderLogin } from "#pantry/db/served.ts";
import type { Qti } from "#pantry/qti/schema.ts";
import { foreignTraitsOf, readProgram } from "#pantry/import/program.ts";
import { lawsOfRefusal } from "#pantry/import/refusal.ts";
import { packageFactsOf } from "#pantry/import/write.ts";
import type { PackageInputs } from "#pantry/import/write.ts";
import type { QtiPackage } from "#pantry/import/read.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * What applying a package answers: grizzle's outcome of the write, or the `refused` call error the
 * schema's laws refused it with.
 */
export type Applied =
  | gRuntime.WriteOutcome<unknown, string>
  | Extract<gRuntime.CallError<g.LawNameOf<typeof Qti>>, { readonly _tag: "refused" }>;

/**
 * Build a package's ChangeSet with one edit of its inputs and apply it, logging the apply's time.
 *
 * @param dir - The package.
 * @param edit - The edit of its inputs.
 * @returns The apply's outcome or its refusal, and the package's name, its directory's base name
 *   (`nameOf`).
 */
export const applyEdited = (dir: string, edit: (inputs: PackageInputs) => PackageInputs) =>
  Effect.gen(function* appliesEdited() {
    const name = nameOf(dir);
    const program = yield* readProgram(PackageLocation.Directory({ path: dir }), name);
    const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
    const written = packageFactsOf(edit(program.inputs));
    const foreign = yield* foreignTraitsOf(written.PackageItemRef, new Set([name]), (itemPackage) =>
      db.workload.itemTraitsOf.once({ facts: {}, params: { package: itemPackage } }),
    );
    const [applied, outcome] = yield* Effect.timed(
      db.workload.insertWrite
        .once({
          facts: { insert: { ...written, ItemRefTrait: foreign } },
          params: { packages: [{ package: name }] },
        })
        .pipe(
          Effect.catchIf(
            (error): error is Extract<typeof error, { readonly _tag: "refused" }> =>
              error._tag === "refused",
            (refusal): Effect.Effect<Applied> => Effect.succeed(refusal),
          ),
        ),
    );

    yield* Effect.log("import apply", { applyMillis: Duration.toMillis(applied), dir });

    return { outcome, package: program.package };
  });

/**
 * Whether a package is stored, read back by its name through the author login's `packageOf`.
 *
 * @param name - The package's name.
 * @returns Whether its row is stored.
 */
export const packageStored = (name: QtiPackage["name"]) =>
  Effect.gen(function* storedByName() {
    const db = yield* gRuntime.Db.open((yield* AuthorLogin).roles.author, {});

    return (yield* db.workload.packageOf.once({ facts: {}, params: { package: name } })).size > 0;
  });

/**
 * Pick a check of one relation by its name.
 *
 * @param relation - The relation.
 * @param name - The check's name.
 * @returns The predicate.
 */
export const checkNamed =
  (relation: string, name: string) =>
  (law: g.Law): boolean =>
    law.kind === "check" && law.relation === relation && law.name === name;

/**
 * Pick a key by its relation and the fields it reads, in order.
 *
 * @param relation - The relation.
 * @param fields - The key's fields.
 * @returns The predicate.
 */
export const keyOn =
  (relation: string, ...fields: readonly string[]) =>
  (law: g.Law): boolean =>
    law.kind === "key" &&
    law.side.relation === relation &&
    law.side.terms.map(({ field }) => field).join(" ") === fields.join(" ");

/**
 * Whether an apply was `refused` with a law among the laws it names ({@link lawsOfRefusal}: its own
 * laws, or an `above` refusal's laws above and then its own) one of the predicates picks.
 *
 * @param outcome - The apply's outcome or refusal.
 * @param picks - The laws the case may be refused under.
 * @returns Whether it is.
 */
export const rejectedBy = (
  outcome: Applied,
  picks: readonly ((law: g.Law) => boolean)[],
): boolean =>
  outcome._tag === "refused" &&
  lawsOfRefusal(outcome.refused).some(({ law }) => picks.some((pick) => pick(law)));
