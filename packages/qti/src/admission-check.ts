/**
 * The offline admission check: a candidate package judged by exactly the admission of the qti-pie
 * tree this file stands in, writing nothing, so a correction is proven admissible before any
 * publish. It imports the tree's own admission (`readPackage` and `admitPackage` of `@qti-pie/qti`,
 * through its `#qti/*` alias) and copies none of it. Production's tag, whose admission also holds a
 * package's rows to their columns' domains before the write, is checked by that tag's own form of
 * this file, dropped at the same path of its export.
 *
 * Each package is read from its directory or `.zip`, its other entries' bytes held in the tree's
 * own memory store (`memoryMediaStore`, which writes no file), admitted, and its facts extracted
 * (`admitPackage`). What it does not judge is the database's alone, the one judge of a write
 * (Bjorn, B21): each value held to its column's domain, the stored laws, the traits of item refs
 * that name another package's item, and the laws of the levels above `Qti`, all judged at COMMIT.
 * The output's first line says so. A TimeBack version's publish (`publishFactsOf` of
 * `@qti-pie/qti-history/publish.ts`) is itself write-free, and is that publish's check.
 *
 * Usage: `node packages/qti/src/admission-check.ts [--approved <digests file>] <package directory
 * or .zip>...`. Given a file of approved module digests (one SHA-256 a line, as hex), it also holds
 * every PCI module file of each package to them, as the law "PCI module approved" does at COMMIT.
 * Each package's verdict is one line, as the corpus verdict files write it
 * (`packages/qti/verdicts/`): its path, `accepted` or `refused`, the rules joined by `|`, and the
 * refusal's detail. Exit code 0 when every package is accepted, 1 when one is refused, 2 for a
 * command line naming no package, 74 when a package cannot be read.
 *
 * @module
 */
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { regex } from "arkregex";
import { Effect, FileSystem, Layer, Option, Schema } from "effect";
import { readPackage } from "#qti/import/admit.ts";
import { admitPackage } from "#qti/import/program.ts";
import { packageNameOf } from "#qti/import/extract.ts";
import { memoryMediaStore } from "#qti/package/media.ts";
import { locatePackage } from "#qti/package/read.ts";
import { lawTable } from "#qti/vocab/laws.ts";

/**
 * A package's verdict: accepted, or refused under its rules, with the refusal's detail.
 */
export type Verdict =
  | { readonly kind: "accepted" }
  | { readonly detail: string; readonly kind: "refused"; readonly rules: readonly string[] };

/**
 * The approved module digests a check is given, by their 64 lowercase hex digits; or none, where
 * the database alone judges the law "PCI module approved" at COMMIT.
 */
export type Approved = Option.Option<ReadonlySet<string>>;

/**
 * Judge one package by the tree's admission, writing nothing: read, admitted and its facts
 * extracted; and, given the approved module digests, each PCI module file its facts state
 * (`PciModuleFile`) held to them, as the law "PCI module approved" holds it at COMMIT, under the
 * law's rule.
 *
 * @param path - The package's directory or `.zip`.
 * @param approved - The approved module digests, or none.
 * @returns Its verdict. Fails with the platform's error, or `NoPackageAt`, where it cannot be read.
 */
export const verdictOf = Effect.fn("admissionCheck.verdictOf")(function* verdictOf(
  path: string,
  approved: Approved,
) {
  const location = yield* locatePackage(path);
  const judged = yield* Effect.result(
    Effect.gen(function* admitted() {
      const pkg = yield* readPackage(location);

      return yield* admitPackage(pkg, packageNameOf(pkg));
    }).pipe(Effect.provide(memoryMediaStore)),
  );
  if (judged._tag === "Success") {
    const unapproved = Option.match(approved, {
      onNone: () => [],
      onSome: (digests) =>
        judged.success.insert.PciModuleFile.filter((row) => !digests.has(row.digest.toHex())),
    });

    return unapproved.length === 0
      ? ({ kind: "accepted" } satisfies Verdict)
      : ({
          detail: unapproved
            .map(
              ({ digest, path: document, target }) =>
                `${document}: its PCI module file ${target} (SHA-256 ${digest.toHex()}) is no approved module. Have the module reviewed and approved, or name an approved module`,
            )
            .join("; "),
          kind: "refused",
          rules: [lawTable["PCI module approved"].rule],
        } satisfies Verdict);
  }

  const refusal = judged.failure;

  return refusal._tag === "ImportRefused"
    ? ({ detail: refusal.detail, kind: "refused", rules: refusal.rules } satisfies Verdict)
    : yield* Effect.fail(refusal);
});

/**
 * A tab, carriage return or line feed: what would break a verdict line's columns or rows.
 */
const lineBreaking = regex("[\\t\\r\\n]", "gu");

/**
 * A verdict as one line of a verdict file: path, verdict, rules, detail, tab-separated, the
 * detail's own tabs and line breaks written as spaces.
 *
 * @param path - The package's path, as named.
 * @param verdict - Its verdict.
 * @returns The line.
 */
export const verdictLine = (path: string, verdict: Verdict): string =>
  verdict.kind === "accepted"
    ? `${path}\taccepted\t\t`
    : `${path}\trefused\t${verdict.rules.join("|")}\t${verdict.detail.replaceAll(lineBreaking, " ")}`;

/**
 * The output's first line: what the check leaves to the database, which judges it at COMMIT,
 * "PCI module approved" among it where the check is given no approved digests.
 *
 * @param approved - The approved module digests, or none.
 * @returns The line.
 */
export const databaseJudged = (approved: Approved): string =>
  `# domains, stored laws${Option.isNone(approved) ? ", PCI module approval" : ""}, foreign item refs and the levels above Qti: judged at commit by the database`;

/**
 * An approved-digests file holds a line that is no module digest.
 */
export class ApprovedDigestsInvalid extends Schema.TaggedError<ApprovedDigestsInvalid>()(
  "ApprovedDigestsInvalid",
  { file: Schema.String, line: Schema.String },
) {
  /**
   * The file, the line, and the repair.
   */
  override get message(): string {
    return `${this.file}: "${this.line}" is no module digest. Write one SHA-256 a line, its 64 lowercase hex digits`;
  }
}

/**
 * A line of an approved-digests file: 64 lowercase hex digits.
 */
const digestLine = regex("^[0-9a-f]{64}$", "u");

/**
 * Read an approved-digests file: one module digest a line, its 64 lowercase hex digits, blank lines
 * passed over.
 *
 * @param file - The file's path.
 * @returns The digests. Fails naming the first line that is no digest, or with the platform's
 *   error.
 */
const approvedOf = Effect.fn("admissionCheck.approvedOf")(function* approvedOf(file: string) {
  const fs = yield* FileSystem.FileSystem;
  const lines = (yield* fs.readFileString(file)).split("\n").map((line) => line.trim());
  const [stray] = lines.filter((line) => line !== "" && !digestLine.test(line));
  if (stray !== undefined) {
    return yield* new ApprovedDigestsInvalid({ file, line: stray });
  }

  const digests: ReadonlySet<string> = new Set(lines.filter((line) => line !== ""));

  return digests;
});

/**
 * Judge each package the command line names, printing each verdict, and exit as the module states.
 *
 * @param paths - The packages.
 * @returns Completes with the exit code.
 */
const check = Effect.fn("admissionCheck.check")(function* check(line: readonly string[]) {
  const flag = line.indexOf("--approved");
  const approvedFile = flag === -1 ? Option.none<string>() : Option.fromUndefinedOr(line[flag + 1]);
  const paths = flag === -1 ? line : [...line.slice(0, flag), ...line.slice(flag + 2)];
  if (paths.length === 0 || (flag !== -1 && Option.isNone(approvedFile))) {
    yield* Effect.logError(
      "Name at least one package: node packages/qti/src/admission-check.ts [--approved <digests file>] <package directory or .zip>...",
    );

    return 2;
  }

  const approved: Approved = Option.isSome(approvedFile)
    ? Option.some(yield* approvedOf(approvedFile.value))
    : Option.none();
  yield* Effect.sync(() => process.stdout.write(`${databaseJudged(approved)}\n`));
  let refused = false;
  for (const path of paths) {
    const verdict = yield* verdictOf(path, approved);
    refused ||= verdict.kind === "refused";
    yield* Effect.sync(() => process.stdout.write(`${verdictLine(path, verdict)}\n`));
  }

  return refused ? 1 : 0;
});

if (import.meta.main) {
  NodeRuntime.runMain(
    check(process.argv.slice(2)).pipe(
      Effect.catch((unread) =>
        Effect.as(Effect.logError(`A package could not be read: ${unread.message}`), 74),
      ),
      Effect.flatMap((code) => Effect.sync(() => (process.exitCode = code))),
      Effect.provide(Layer.mergeAll(NodeServices.layer)),
    ),
  );
}
