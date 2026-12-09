import { Config, Effect, FileSystem, Option, Path, Schema } from "effect";
import { Flag } from "effect/cli";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * What `--zip`, `--yes` and `--dry-run`, and their variables, are when nothing sets them: off, as
 * each one's help says.
 */
const switchDefault = false;

/**
 * The flag that makes an export a zip file instead of a directory.
 */
export const zipFlag = Flag.Boolean("zip").pipe(
  Flag.withFallbackConfig(Config.Boolean("QTI_ZIP")),
  Flag.withDefault(switchDefault),
  Flag.withDescription(
    `Write the export as a .zip file, adding .zip to the path when it lacks it [env: QTI_ZIP] [default: ${String(switchDefault)}]`,
  ),
);

/**
 * Parse where an export goes, once, from its path and `--zip` ({@link zipFlag}): under `--zip` the
 * zip file at the path, `.zip` added when the path lacks it; otherwise the directory at the path,
 * whatever its name ends with. The flag alone decides the form, so a path ending `.zip` without it
 * is a directory's.
 *
 * @param path - The path the export is written to.
 * @param zip - Whether `--zip` was given.
 * @returns The location the export writes.
 */
export const exportTo = (path: string, zip: boolean): PackageLocation =>
  zip
    ? PackageLocation.Zip({ path: path.endsWith(".zip") ? path : `${path}.zip` })
    : PackageLocation.Directory({ path });

/**
 * The flag that lets a command replace something already on disk.
 */
export const yesFlag = Flag.Boolean("yes").pipe(
  Flag.withFallbackConfig(Config.Boolean("QTI_YES")),
  Flag.withDefault(switchDefault),
  Flag.withDescription(
    `Replace a target that already has something in it [env: QTI_YES] [default: ${String(switchDefault)}]`,
  ),
);

/**
 * The flag that makes a write command show what it would write and write nothing.
 */
export const dryRunFlag = Flag.Boolean("dry-run").pipe(
  Flag.withFallbackConfig(Config.Boolean("QTI_DRY_RUN")),
  Flag.withDefault(switchDefault),
  Flag.withDescription(
    `Show what the command would write, and write nothing [env: QTI_DRY_RUN] [default: ${String(switchDefault)}]`,
  ),
);

/**
 * The target already has something in it, and `--yes` was not given.
 */
export class TargetNotEmpty extends Schema.TaggedError<TargetNotEmpty>()("TargetNotEmpty", {
  target: Schema.String,
}) {
  /**
   * What is in the way.
   */
  override get message(): string {
    return `${this.target} already has something in it, so nothing was written.`;
  }
}

/**
 * The target is the folder the person is in, a folder above it, their home folder or the
 * filesystem root, which no command replaces, `--yes` or not.
 */
export class TargetProtected extends Schema.TaggedError<TargetProtected>()("TargetProtected", {
  target: Schema.String,
}) {
  /**
   * The target and what the command never replaces.
   */
  override get message(): string {
    return `${this.target} is the folder you are in, a folder above it, your home folder or the root. The command never replaces those, so nothing was written.`;
  }
}

/**
 * The name the person gave is no package's name: no package can be stored under it, so no import
 * can store one and no export name one by it.
 */
export class BadName extends Schema.TaggedError<BadName>()("BadName", {
  name: Schema.String,
}) {
  /**
   * The text and what a package's name is.
   */
  override get message(): string {
    return `${JSON.stringify(this.name)} is not a package name. A package's name is the key \`qti-import\` stores it under: an XML name with no colon and no space (an NCName) of at most 255 bytes, like simple or MANIFEST-1.`;
  }
}

/**
 * The folder `target` would be written into, with symlinks in its parents resolved, so a path that
 * reaches the current folder by another route is still recognised. The last name is kept, so a
 * target that is itself a symlink is judged as the link and never as what it points to.
 */
const resolvedTarget = Effect.fn("cli.resolvedTarget")(function* resolvedTarget(target: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const absolute = path.resolve(target);
  const parent = yield* fs.realPath(path.dirname(absolute));

  return path.join(parent, path.basename(absolute));
});

/**
 * Whether no replacement may take `target`, which exists: it is the current folder, one of its
 * parents, the home folder, or the filesystem root. A home folder that is not there is judged as
 * `HOME` names it.
 */
const isProtected = Effect.fn("cli.isProtected")(function* isProtected(target: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const here = yield* fs.realPath(process.cwd());
  const home = yield* Config.String("HOME");
  const homeReal = yield* fs
    .realPath(home)
    .pipe(
      Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed(path.resolve(home))),
    );
  const place = yield* resolvedTarget(target);

  return (
    place === path.parse(place).root ||
    place === homeReal ||
    here === place ||
    here.startsWith(place.endsWith(path.sep) ? place : `${place}${path.sep}`)
  );
});

/**
 * What is at `target`: nothing, an empty directory, or something (a directory with an entry, a
 * file, or a symlink, which counts as present whatever it points to).
 */
const contentOf = Effect.fn("cli.contentOf")(function* contentOf(target: string) {
  const fs = yield* FileSystem.FileSystem;
  const info = yield* fs.lstat(target).pipe(
    Effect.map(Option.some),
    Effect.catchReason("PlatformError", "NotFound", () => Effect.succeedNone),
  );

  if (Option.isNone(info)) {
    return "nothing";
  }

  return info.value.type === "Directory" && (yield* fs.readDirectory(target)).length === 0
    ? "empty"
    : "something";
});

/**
 * What a write does to its target: `create` it where nothing is, or `replace` what is there, an
 * empty directory, a file or a symlink included. A dry run prints it under `--output json`.
 */
export const TargetAction = Schema.Literals(["create", "replace"]);

/**
 * What a write does to its target, {@link TargetAction}'s literals.
 */
export type TargetAction = typeof TargetAction.Type;

/**
 * What a dry run says about the database.
 */
export const databaseNotChecked = "the database's own checks did not run";

/**
 * Decide what writing `target` does, refusing to write over something already on disk unless the
 * person said `--yes`, and refusing the current folder, its parents, the home folder and the
 * filesystem root even then. Removes nothing.
 *
 * Existence decides the action: a target that exists, an empty directory among them, is replaced,
 * because the write takes its place; only where nothing is is it created. An empty directory needs
 * no `--yes`, since nothing in it is lost. Every command that writes a target reports this action.
 *
 * @param target - The directory or file the command will write.
 * @param yes - Whether the person passed `--yes`.
 * @returns The action the write takes; a {@link TargetProtected} or {@link TargetNotEmpty} when it
 *   may not take it.
 */
export const requireReplaceable = Effect.fn("cli.requireReplaceable")(function* requireReplaceable(
  target: string,
  yes: boolean,
) {
  const content = yield* contentOf(target);

  if (content === "nothing") {
    return "create" satisfies TargetAction;
  }

  if (yield* isProtected(target)) {
    return yield* new TargetProtected({ target });
  }

  if (content === "something" && !yes) {
    return yield* new TargetNotEmpty({ target });
  }

  return "replace" satisfies TargetAction;
});

/**
 * Write to a private staging folder beside `target`, and only when that succeeds take the place
 * of `target`.
 *
 * The target's path is resolved to an absolute path first. `write` is handed a location of the
 * target's kind at `<staging>/<name>`, where the staging folder is made fresh beside the target
 * (random name, owner-only), so nothing a process left at a guessable name is ever followed. When
 * `write` succeeds, the old target, where there is one, is moved into the staging folder (a symlink
 * as a link, never what it points to), the written item is renamed onto its place, and the old
 * target is moved back where that rename fails. The staging folder, the old target in it, is
 * removed on every exit, so a failure of `write` or of the swap, a defect or an interruption leaves
 * the old target as it was, or the new one in its place: never neither. The swap runs
 * uninterruptibly.
 *
 * @param target - The directory or zip file being replaced.
 * @param write - Writes the new content at the location it is given, of the target's kind.
 * @returns What `write` returns, once its content has taken the target's place.
 */
export const replaceWith = Effect.fn("cli.replaceWith")(function* replaceWith<A, E, R>(
  target: PackageLocation,
  write: (staged: PackageLocation) => Effect.Effect<A, E, R>,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const absolute = path.resolve(target.path);
  const folder = path.dirname(absolute);
  const name = path.basename(absolute);

  yield* fs.makeDirectory(folder, { recursive: true });

  return yield* Effect.acquireUseRelease(
    fs.makeTempDirectory({ directory: folder, prefix: `.${name}.qti-` }),
    (staging) =>
      Effect.gen(function* swap() {
        const written = path.join(staging, name);
        const previous = path.join(staging, `${name}.previous`);
        const result = yield* write(PackageLocation[target._tag]({ path: written }));

        yield* Effect.uninterruptible(
          Effect.gen(function* swapIn() {
            const held = yield* fs.lstat(absolute).pipe(
              Effect.as(true),
              Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed(false)),
            );

            if (held) {
              yield* fs.rename(absolute, previous);
            }

            yield* fs
              .rename(written, absolute)
              .pipe(
                Effect.tapError(() =>
                  held ? Effect.ignore(fs.rename(previous, absolute)) : Effect.void,
                ),
              );
          }),
        );

        return result;
      }),
    (staging) =>
      fs.remove(staging, { force: true, recursive: true }).pipe(
        Effect.ignore({
          log: "Warn",
          message: `The staging folder ${staging} could not be removed, so it is left beside the target. Remove it by hand.`,
        }),
      ),
  );
});
