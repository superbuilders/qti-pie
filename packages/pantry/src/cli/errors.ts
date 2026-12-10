/**
 * How the program's failures are told apart: the closed roster of kinds a failure may have, the
 * exit code each kind ends the process with, {@link classifyFailure}, which reads what any failure
 * a run ends with is, once, and {@link describeFailure}, which names its kind and next step.
 */
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Match, Option, Schema } from "effect";
import type { Effect } from "effect";
import { CliError } from "effect/cli";
import type { Command } from "effect/cli";
import { BadName, TargetNotEmpty, TargetProtected } from "#pantry/cli/args.ts";
import { ConflictingOutputModes } from "#pantry/cli/output.ts";
import type { Kind } from "#pantry/cli/output.ts";
import { ConflictingVerbosity } from "#pantry/cli/verbosity.ts";
import type { importPackages } from "#pantry/import/package.ts";
import { NoPackageAt } from "#pantry/package/read.ts";
import { RefusalOrigin } from "#pantry/package/refusal-origin.ts";
import type { qtiExport } from "#pantry/qti-export.ts";
import type { qtiImport } from "#pantry/qti-import.ts";
import type { qtiRoundtrip } from "#pantry/qti-roundtrip.ts";

/**
 * The exit code each kind ({@link Kind}) ends the process with. Interrupts exit 130 and success 0;
 * neither has a kind.
 *
 * - Exit 1, refused or the work failed: `import-refused`, `roundtrip-differs`, `target-not-empty`,
 *   `database`, `not-found`.
 * - Exit 2, the command line is wrong: `cli-usage`, `cli-path-missing`, `cli-bad-argument`.
 * - Exit 70, a defect in qti: `internal`.
 * - Exit 74, reading the package or writing the output failed: `io`.
 * - Exit 78, the local set-up is missing or unreadable: `config`.
 *
 * @formatConstant The exit statuses of BSD's `sysexits.h` (70 `EX_SOFTWARE`, 74 `EX_IOERR`, 78
 *   `EX_CONFIG`), 2 for a command line its parser refuses, and 1 for any other failure: a code
 *   each kind names, no bound.
 */
export const kindExitCode = {
  "cli-bad-argument": 2,
  "cli-path-missing": 2,
  "cli-usage": 2,
  config: 78,
  database: 1,
  "import-refused": 1,
  internal: 70,
  io: 74,
  "not-found": 1,
  "roundtrip-differs": 1,
  "target-not-empty": 1,
} as const satisfies Readonly<Record<Kind, number>>;

/**
 * Every code a run ends the process with: each kind's ({@link kindExitCode}), and 0 for success
 * and 130 for an interrupt, which have no kind.
 */
export type ExitCode = (typeof kindExitCode)[Kind] | 0 | 130;

/**
 * What to do next after a failure of each kind, when the failure has no remedy of its own. Every
 * kind has one, so a failure always ends on a next step.
 */
export const kindHelp: Readonly<Record<Kind, string>> = {
  "cli-bad-argument":
    "Check the value against the command's usage: run `qti <command> --help` to see what it accepts.",
  "cli-path-missing":
    "Name the directory of an unzipped QTI package, or its .zip file, that exists.",
  "cli-usage": "Run `qti --help`, or `qti <command> --help`, to see valid usage.",
  config:
    "Fix the setting or the file the message names, then run the command again: QTI_PIE_PG_* name your lane's database on the shared server, migrated as the project's AGENTS.md describes, QTI_PIE_MEDIA its media store, and HOME the home folder no write may replace.",
  database:
    "Check that the shared database server is running (`systemctl --user status postgres`) and that the QTI_PIE_PG_* settings name it, then run the command again.",
  "import-refused":
    "Fix the package as the message says, then import it again. Nothing was written.",
  internal:
    "This is a defect in qti. Report it with the command you ran and everything it printed.",
  io: "Check that the path exists, is readable or writable, and that the disk has room, then run the command again.",
  "not-found":
    "Use the name the package was imported under (`qti-import <dir> <name>`), in the same database, or import the package first.",
  "roundtrip-differs": "Compare the package with its export by hand to see which entries differ.",
  "target-not-empty": "Choose an empty or new target, or pass --yes to replace what is there.",
};

/**
 * The next step after each of grizzle's call errors, by its `kind`: the help of the kind it has
 * here ({@link callErrorKinds}), except for the two whose kind is `database` but whose cause is no
 * server that is down or misnamed, so that kind's check of the server would send the reader to the
 * wrong place: a `transient` refusal, which a concurrent transaction's work met and which changed
 * nothing, and a `commitUnknown`, a COMMIT that got no answer, which may have committed, and which
 * grizzle's README says to read back before running it again ("Errors and outcomes"). It is held
 * total over grizzle's `CallErrorKind`, so a kind grizzle adds fails to compile here until it has
 * its next step.
 *
 * @see https://github.com/bjornpagen/grizzle/blob/71d2d91b41111cb719715d195d25b5a196040b6f/README.md#L3765-L3766
 */
const callErrorHelp = {
  commitUnknown:
    "The commit got no answer, so the outcome is unknown: it may have committed. Read back what you wrote before running it again: look for the package by its name (`qti-export --dry-run <dir> <name>`); the same package imported again under its name is unchanged, never a second copy.",
  credentialRefused: kindHelp.config,
  failed: kindHelp.database,
  input: kindHelp.internal,
  outsideWorld: kindHelp.internal,
  paramRejected: kindHelp.internal,
  refused: kindHelp.internal,
  route: kindHelp.internal,
  stale: kindHelp.database,
  tokenExpired: kindHelp.internal,
  tokenRefused: kindHelp.internal,
  transient:
    "The database refused this attempt, which changed nothing: a concurrent transaction's work met it. Run the command again.",
  transport: kindHelp.database,
  unavailable: kindHelp.database,
} as const satisfies Readonly<Record<gRuntime.CallErrorKind, string>>;

/**
 * The tags of grizzle's public errors (`adapter/public/errors.ts`), written out so the program
 * starts without loading grizzle. `run.test.ts` holds them to grizzle's classes. `OpenError` and
 * `TokenRefused` are `database`; a bare `CredentialRefused` is `config`: grizzle raises none itself
 * (it is an `OpenError`'s reason), and the only one that reaches the command line is
 * `primedConnection`'s (`#pantry/db/connection.ts`), a role name the installation's prefix cannot
 * make, the local set-up's fault, never the server's.
 */
const grizzleKinds = {
  CredentialRefused: "config",
  OpenError: "database",
  TokenRefused: "database",
} as const satisfies Readonly<Record<string, Kind>>;

/**
 * The tags of grizzle's public errors, {@link grizzleKinds}'s keys.
 */
export const grizzleErrorTags: ReadonlySet<string> = new Set(Object.keys(grizzleKinds));

/**
 * The kind of each of grizzle's call errors, the one failure a workload member's call ends with, a
 * record of a closed `kind` with its `retry` and `message`, by that `kind`: a connection that was
 * not authenticated, a password that could not be read or that the server refused among its
 * reasons, is `config`, the local set-up missing or unreadable; the database's own failures are
 * `database`; and a call qti made wrong, an input the codec refuses, a write outside the role's
 * world, a refusal of a read's parameter, a route or a token no qti program has, is `internal`. A
 * write the schema's laws refuse never reaches the command line as a call error: the import names
 * it (`ImportRefused`). The table is held total over grizzle's `CallErrorKind`, so a kind grizzle
 * adds fails to compile here until it has a kind of this program.
 */
const callErrorKinds = {
  commitUnknown: "database",
  credentialRefused: "config",
  failed: "database",
  input: "internal",
  outsideWorld: "internal",
  paramRejected: "internal",
  refused: "internal",
  route: "internal",
  stale: "database",
  tokenExpired: "internal",
  tokenRefused: "internal",
  transient: "database",
  transport: "database",
  unavailable: "database",
} as const satisfies Readonly<Record<gRuntime.CallErrorKind, Kind>>;

/**
 * Test whether a tag is one of grizzle's call error kinds, a key of {@link callErrorKinds}.
 *
 * @param tag - A failure's tag.
 * @returns Whether it names a call error's kind.
 */
const isCallErrorKind = (tag: string): tag is gRuntime.CallErrorKind =>
  Object.hasOwn(callErrorKinds, tag);

/**
 * The kind of each failure {@link classifyFailure} names by its tag alone, without importing the
 * module that defines it, so the program starts without loading grizzle, the layer or the engine:
 * grizzle's public errors as {@link grizzleKinds} gives them; the layer's own (`db/connection.ts`'s
 * cluster settings and the password command's four failures, `db/pool.ts`'s process share, and
 * `db/served.ts`'s) and Effect's `ConfigError`, which a missing or malformed setting raises, are
 * `config`, the set-up missing or unreadable; an absent package and the file system's failure have
 * a kind each. A refused import is not among them: every `ImportRefused` reads as one, with its
 * rules ({@link classifyFailure}).
 */
const kindByTag = {
  ...grizzleKinds,
  ClusterConfigError: "config",
  ConfigError: "config",
  PackageNotFound: "not-found",
  PasswordCommandFailed: "config",
  PasswordCommandNotRun: "config",
  PasswordCommandSilent: "config",
  PasswordCommandTimedOut: "config",
  PlatformError: "io",
  PoolShareRefused: "config",
} as const satisfies Readonly<Record<string, Kind>>;

/**
 * The error a program's command fails with, its handler's and its layers' together.
 */
type ProgramError<P extends { readonly command: unknown }> = Command.Error<P["command"]>;

/**
 * The tags the three engine programs (`qti-import`, `qti-export`, `qti-roundtrip`) can fail with,
 * their layers' failures among them, that no arm of {@link classifyFailure} names: not the
 * program's own ({@link OwnErrors}), a kinded tag ({@link kindByTag}), an import defect, a refused
 * import, a media failure or a call error by its kind. It is `never`: {@link ownKinds} is checked
 * to name each of its tags too, which none of its keys is, so a failure a program gains fails to
 * compile there, naming its tag, until a table gives it a kind, rather than printing as a defect
 * of qti.
 */
type UnclassifiedTag = Exclude<
  TagOf<
    | ProgramError<typeof qtiImport>
    | ProgramError<typeof qtiExport>
    | ProgramError<typeof qtiRoundtrip>
  >,
  | OwnError["_tag"]
  | KindedTag
  | ImportDefectTag
  | MediaTag
  | (typeof ImportRefusedFields.Type)["_tag"]
  | gRuntime.CallErrorKind
>;

/**
 * The tags of the failures {@link kindByTag} gives a kind of their own.
 */
type KindedTag = keyof typeof kindByTag;

/**
 * Test whether a tag is one {@link kindByTag} gives a kind.
 *
 * @param tag - A failure's tag.
 * @returns Whether {@link kindByTag} names it.
 */
const isKindedTag = (tag: string): tag is KindedTag => Object.hasOwn(kindByTag, tag);

/**
 * The media store's failures of a package's media (`#pantry/package/media.ts`), each with its
 * kind and its next step: an export that met a digest the store does not hold, and an import whose
 * media bytes the store could not take.
 */
const mediaFailures = {
  MediaMissing: {
    help: "The database names a media file the local media store does not hold, so the export cannot write it, and nothing was exported. Set QTI_PIE_MEDIA to the store the package was imported into, or import the package again from its source into this store, then export it again.",
    kind: "not-found",
  },
  MediaUnstored: {
    help: "Check that the local media store's folder, the one QTI_PIE_MEDIA names, is writable and the disk has room, then import the package again. Nothing was written to the database.",
    kind: "io",
  },
} as const satisfies Readonly<Record<string, { readonly help: string; readonly kind: Kind }>>;

/**
 * The tags of the media store's failures, {@link mediaFailures}'s keys.
 */
type MediaTag = keyof typeof mediaFailures;

/**
 * Test whether a tag is one {@link mediaFailures} names.
 *
 * @param tag - A failure's tag.
 * @returns Whether it is a media failure's.
 */
const isMediaTag = (tag: string): tag is MediaTag => Object.hasOwn(mediaFailures, tag);

/**
 * The tags of the tagged failures among `E`.
 */
type TagOf<E> = Extract<E, { readonly _tag: string }>["_tag"];

/**
 * Every other way the import ends (`#pantry/import/package.ts`), besides a refusal
 * ({@link ImportRefusedFields}, a batch's `PackagesRefused` read as the refusal it carries), a
 * kinded tag, a media failure and a call error: a batch naming one package twice, which the command
 * line, importing one package, never sends. It is a defect of qti, never of the package; the codec
 * refusing a value the extractor wrote is grizzle's `input` call error, `internal` by its kind.
 */
export type ImportDefectTag = Exclude<
  TagOf<Effect.Error<ReturnType<typeof importPackages>>>,
  | KindedTag
  | MediaTag
  | (typeof ImportRefusedFields.Type)["_tag"]
  | "PackagesRefused"
  | gRuntime.CallErrorKind
>;

/**
 * What to do next after an import that ended on a defect of qti.
 */
const importDefectHelp =
  "This is a defect in qti, not in the package, and nothing was written. Report it with the command you ran and everything it printed.";

/**
 * The help of each import defect, by its tag: every one's is {@link importDefectHelp}. It is checked
 * against the import's error union both ways, so a failure it gains fails to compile here until it
 * is named, and one it loses until its row goes. Each such failure's kind is `internal`.
 */
const importDefectHelps = {
  RepeatedPackageNames: importDefectHelp,
} as const satisfies Readonly<Record<ImportDefectTag, string>>;

/**
 * Test whether a tag is one {@link importDefectHelps} names.
 *
 * @param tag - A failure's tag.
 * @returns Whether it is an import defect's.
 */
const isImportDefectTag = (tag: string): tag is ImportDefectTag =>
  Object.hasOwn(importDefectHelps, tag);

/**
 * The fields of an `ImportRefused` (`#pantry/import/refusal.ts`) the command line reads: its rules
 * and its origin, the reader's, the container's or the codec's, or the database's with how grizzle
 * decided the laws its `invariant-rejected` outcome named, the laws, where each law is stated, and
 * the kind of witness that names the row that broke them. They are read from the refusal's fields
 * and never from its message, so this module imports neither the importer nor the law table: the
 * refusal carries its origin (`#pantry/package/refusal-origin.ts`), and a database refusal's laws
 * already parsed into the facts the command line prints.
 */
const ImportRefusedFields = Schema.Struct({
  _tag: Schema.Literal("ImportRefused"),
  origin: RefusalOrigin,
  rules: Schema.Array(Schema.String),
});

/**
 * The database's account of a refusal it gave: how grizzle decided the laws its outcome named, the
 * laws, their sources and its witness's kind.
 */
export type DatabaseRefusal = Extract<
  (typeof ImportRefusedFields.Type)["origin"],
  { readonly _tag: "Database" }
>;

/**
 * What to do next after a refusal the database gave, by the kind of its witness: it names the law
 * and where the law is stated, and names the failing row only when its witness holds one, the key
 * grizzle reported; an `unreproduced` one says why no row is named.
 */
const databaseRefusalHelp = {
  drawn:
    "Find what the law describes in the package, at the row the message names by its key's written fields (the fields the database draws, an instant or a place, are named by what draws them), fix it, then import the package again. Nothing was written.",
  key: "Find what the law describes in the package, at the row the message names, fix it, then import the package again. Nothing was written.",
  unreported:
    "The database names no row for this law, so find what the law describes in the package by the law's source, fix it, then import the package again. Nothing was written.",
  unreproduced:
    "The database names no row for this law: it refused the write, and another write committed beside this one changed the row it refused before that row could be read. Find what the law describes in the package by the law's source, fix it, then import the package again. Nothing was written.",
} as const satisfies Readonly<Record<DatabaseRefusal["witness"], string>>;

/**
 * A round trip whose export differs from its source in at least one entry.
 */
export class RoundtripDiffers extends Schema.TaggedError<RoundtripDiffers>()("RoundtripDiffers", {
  differing: Schema.Int,
  exportDir: Schema.String,
}) {
  /**
   * How many entries differ and where the export is, for comparing by hand.
   */
  override get message(): string {
    return `${this.differing} entries differ between the package and its export in ${this.exportDir}.`;
  }
}

/**
 * The program's own errors, each the refusal of what the person gave it or of what it found: a
 * name or a target the command line refuses (`#pantry/cli/args.ts`), a package path that holds no
 * package (`NoPackageAt`, raised by `locatePackage` of `#pantry/package/read.ts`, which parses the
 * path), two settings of the run that disagree (`#pantry/cli/output.ts`,
 * `#pantry/cli/verbosity.ts`), and a round trip whose export differs.
 */
const OwnErrors = Schema.Union([
  BadName,
  ConflictingOutputModes,
  ConflictingVerbosity,
  NoPackageAt,
  RoundtripDiffers,
  TargetNotEmpty,
  TargetProtected,
]);

/**
 * An error of the program's own, one {@link OwnErrors} names.
 */
type OwnError = typeof OwnErrors.Type;

/**
 * Test whether a failure is an error of the program's own, an instance of one of
 * {@link OwnErrors}' classes.
 */
const isOwnError = Schema.is(OwnErrors);

/**
 * The kind of each error of the program's own, by its tag: a name the person gave that is no
 * package's (`BadName`) or a target no command replaces (`TargetProtected`) is `cli-bad-argument`;
 * two settings that disagree are `cli-usage`; a package path that is neither a directory nor a
 * `.zip` file (`NoPackageAt`) is `cli-path-missing`; a target with something in it is
 * `target-not-empty`; and a round trip whose export differs is `roundtrip-differs`. It is held
 * total over {@link OwnError}'s tags, so an error the program gains fails to compile here until it
 * has a kind.
 */
const ownKinds = {
  BadName: "cli-bad-argument",
  ConflictingOutputModes: "cli-usage",
  ConflictingVerbosity: "cli-usage",
  NoPackageAt: "cli-path-missing",
  RoundtripDiffers: "roundtrip-differs",
  TargetNotEmpty: "target-not-empty",
  TargetProtected: "cli-bad-argument",
} as const satisfies Readonly<Record<OwnError["_tag"], Kind>> & {
  readonly [Tag in UnclassifiedTag]: Kind;
};

/**
 * What to do next after an error of the program's own, from its tag and its fields: one handler
 * per tag of {@link OwnError}, so an error the program gains fails to compile here until it has its
 * next step.
 *
 * @param error - The error.
 * @returns What to do next.
 */
const ownHelpOf = (error: OwnError): string =>
  Match.valueTags(error, {
    BadName: () =>
      "Name the package with at most 255 bytes of letters, digits, '-', '_' and '.', starting with a letter or '_'; to export, use the name it was imported under.",
    ConflictingOutputModes: () => kindHelp["cli-usage"],
    ConflictingVerbosity: () => kindHelp["cli-usage"],
    NoPackageAt: () => "Name the directory of an unzipped QTI package, or its .zip file.",
    RoundtripDiffers: ({ exportDir }) =>
      `Run \`diff -r <dir> ${exportDir}\`, with the package you named for <dir>, to see which entries differ.`,
    TargetNotEmpty: () => "Pass --yes to replace it, or name a new or empty directory.",
    TargetProtected: () => "Name a new or empty directory instead, even with --yes.",
  });

/**
 * A failure that carries a string `_tag`, read by its tag alone.
 */
const Tagged = Schema.Struct({ _tag: Schema.String });

/**
 * One of grizzle's call errors, read by its members, so this module loads no grizzle: a record
 * whose `_tag` is its kind, with a `retry` and a `message`.
 */
const CallErrorFields = Schema.Struct({
  _tag: Schema.String,
  message: Schema.String,
  retry: Schema.Unknown,
});

/**
 * Grizzle refusing one of qti's programs as uncompiled, before any SQL is sent: an `OpenError` (the
 * served file `DbLayer.make` loads and the role `Db.open` opens) whose `reason` is a
 * `CompileError`, such as a program outside the login's served workload, which a served `Db`
 * refuses. It is read by its tags, so this module imports neither grizzle nor its engine.
 */
const UncompiledFields = Schema.Struct({
  _tag: Schema.Literal("OpenError"),
  reason: Schema.Struct({ _tag: Schema.Literal("CompileError") }),
});

const tagOf = Schema.decodeUnknownOption(Tagged);
const callErrorOf = Schema.decodeUnknownOption(CallErrorFields);
const uncompiledOf = Schema.decodeUnknownOption(UncompiledFields);
const importRefusedOf = Schema.decodeUnknownOption(ImportRefusedFields);

/**
 * The fields of a batch's refusal (`PackagesRefused` of `#pantry/import/package.ts`) the command
 * line reads: the refusal it carries.
 */
const packagesRefusedOf = Schema.decodeUnknownOption(
  Schema.Struct({ _tag: Schema.Literal("PackagesRefused"), refusal: Schema.Unknown }),
);

/**
 * Read a refused import's fields from a failure: an `ImportRefused`, or the one a batch's
 * `PackagesRefused` carries.
 *
 * @param failure - The failure.
 * @returns The refusal's fields, none for any other failure.
 */
const refusalOf = (failure: unknown) =>
  Option.orElse(importRefusedOf(failure), () =>
    Option.flatMap(packagesRefusedOf(failure), ({ refusal }) => importRefusedOf(refusal)),
  );

/**
 * What a failure is, read once, at the one place a run's failure enters the command line's
 * account of it ({@link classifyFailure}). Each arm carries exactly what its kind, its next step
 * and its printed facts are read from:
 *
 * - `Own`: an error of the program's own ({@link OwnErrors}).
 * - `Usage`: one of Effect's CLI errors.
 * - `Call`: one of grizzle's call errors, by its kind.
 * - `Uncompiled`: grizzle refusing one of qti's programs before any SQL was sent. The cause is qti's
 *   schema or program, the same for every package, so retrying or checking the cluster cannot
 *   help.
 * - `ImportDefect`: one of the import's defects, a defect of qti that it names by its tag.
 * - `Refused`: a refused import, with the rules it was refused under and its origin, the reader's or
 *   the database's account.
 * - `Media`: the media store's failure of a package's media.
 * - `Tagged`: a failure whose tag alone gives its kind ({@link kindByTag}).
 * - `Unnamed`: anything else, a defect included.
 */
export type Classified =
  | { readonly _tag: "Call"; readonly kind: gRuntime.CallErrorKind }
  | { readonly _tag: "ImportDefect"; readonly tag: ImportDefectTag }
  | { readonly _tag: "Media"; readonly tag: MediaTag }
  | { readonly _tag: "Own"; readonly error: OwnError }
  | {
      readonly _tag: "Refused";
      readonly origin: (typeof ImportRefusedFields.Type)["origin"];
      readonly rules: readonly string[];
    }
  | { readonly _tag: "Tagged"; readonly tag: KindedTag }
  | { readonly _tag: "Uncompiled" }
  | { readonly _tag: "Unnamed" }
  | { readonly _tag: "Usage" };

/**
 * Read what a run's failure is, once ({@link Classified}). A run can fail with any value, so the
 * failure is read through the schemas of the shapes this program names, in order: an error it
 * defines, a CLI usage error, a call error, an uncompiled program, then by its tag an import
 * defect, a refused import, a media failure or a kinded tag, else unnamed.
 *
 * @param failure - What a run failed or died with: the squashed cause of its exit.
 * @returns What it is.
 */
export const classifyFailure = (failure: unknown): Classified => {
  if (isOwnError(failure)) {
    return { _tag: "Own", error: failure };
  }

  if (CliError.isCliError(failure)) {
    return { _tag: "Usage" };
  }

  const call = Option.filter(
    Option.map(callErrorOf(failure), ({ _tag }) => _tag),
    isCallErrorKind,
  );
  if (Option.isSome(call)) {
    return { _tag: "Call", kind: call.value };
  }

  if (Option.isSome(uncompiledOf(failure))) {
    return { _tag: "Uncompiled" };
  }

  const refused = refusalOf(failure);
  if (Option.isSome(refused)) {
    const { origin, rules } = refused.value;

    return { _tag: "Refused", origin, rules };
  }

  return Option.match(
    Option.map(tagOf(failure), ({ _tag }) => _tag),
    {
      onNone: (): Classified => ({ _tag: "Unnamed" }),
      onSome: (tag): Classified => {
        if (isImportDefectTag(tag)) {
          return { _tag: "ImportDefect", tag };
        }

        if (isMediaTag(tag)) {
          return { _tag: "Media", tag };
        }

        return isKindedTag(tag) ? { _tag: "Tagged", tag } : { _tag: "Unnamed" };
      },
    },
  );
};

/**
 * What kind a failure is, the exit code that kind ends the process with, and what to do next.
 */
export interface FailureDescription {
  readonly exitCode: number;
  readonly help: string;
  readonly kind: Kind;
}

/**
 * What to do next after grizzle refused to compile one of qti's programs.
 */
const uncompiledHelp =
  "This is a defect in qti, not in the package or the database: grizzle refused to compile qti's program before sending any SQL, so the database is as it was. Report it with the command you ran and everything it printed.";

/**
 * A description of `kind` with `help` as its next step.
 *
 * @param kind - The failure's kind.
 * @param help - What to do next.
 * @returns The description, with the kind's exit code.
 */
const described = (kind: Kind, help: string): FailureDescription => ({
  exitCode: kindExitCode[kind],
  help,
  kind,
});

/**
 * The kind of a classified failure, the exit code of that kind, and what to do next, one handler
 * per arm of {@link Classified}: an error of the program's own has its tag's kind ({@link ownKinds})
 * and its next step from its tag and fields ({@link ownHelpOf}); Effect's CLI errors are
 * `cli-usage`; a call error is its kind's ({@link callErrorKinds}, {@link callErrorHelp}); a program
 * grizzle refused to compile and an import defect are `internal`, each with a help of its own; a
 * refused import is `import-refused`, its help the database's by its witness where the database
 * refused it; a media failure is its own ({@link mediaFailures}); a kinded tag is
 * {@link kindByTag}'s; anything else is `internal`.
 *
 * @param classified - What the failure is.
 * @returns Its kind, the exit code of that kind, and what to do next.
 */
export const describeClassified = (classified: Classified): FailureDescription =>
  Match.valueTags(classified, {
    Call: ({ kind }) => described(callErrorKinds[kind], callErrorHelp[kind]),
    ImportDefect: ({ tag }) => described("internal", importDefectHelps[tag]),
    Media: ({ tag }) => described(mediaFailures[tag].kind, mediaFailures[tag].help),
    Own: ({ error }) => described(ownKinds[error._tag], ownHelpOf(error)),
    Refused: ({ origin }) =>
      described(
        "import-refused",
        origin._tag === "Database"
          ? databaseRefusalHelp[origin.witness]
          : kindHelp["import-refused"],
      ),
    Tagged: ({ tag }) => described(kindByTag[tag], kindHelp[kindByTag[tag]]),
    Uncompiled: () => described("internal", uncompiledHelp),
    Unnamed: () => described("internal", kindHelp.internal),
    Usage: () => described("cli-usage", kindHelp["cli-usage"]),
  });

/**
 * The kind of a failure, the exit code of that kind, and what to do next: the failure read once
 * ({@link classifyFailure}) and described ({@link describeClassified}).
 *
 * @param failure - What a run failed with: the squashed cause of its exit.
 * @returns The kind, the exit code of that kind, and what to do next.
 */
export const describeFailure = (failure: unknown): FailureDescription =>
  describeClassified(classifyFailure(failure));
