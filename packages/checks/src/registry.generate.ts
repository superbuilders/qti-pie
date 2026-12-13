/**
 * Writes `#checks/registry.generated.ts`: the closure of `#checks/check.ts`, every file and package
 * that decides a verdict, as the toolchain's one resolver gives it (`@bjornpagen/testing/closure`
 * closuresAt, the runner's, held to Node's own loader), formatted by oxfmt's own API under the
 * repository's `.oxfmtrc.json`, so the generator starts no process. The closure's hash is its
 * files' bytes, its packages' lockfile entries, its built-ins and the Node runtime it runs on, so a
 * Node upgrade is a new rules version and reruns every check (Bjorn, 2026-12-01, sweep R33 (a):
 * Node's semantics are part of what judged). The root's `land:generated` (`tools/landing.ts`) holds
 * the committed file to the closure on every landing.
 *
 * @module
 */
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, FileSystem, Schema } from "effect";
import { format } from "oxfmt";
import { rulesClosureAt } from "#checks/registry.closure.ts";

/**
 * The repository's root.
 */
const root = fileURLToPath(new URL("../../../", import.meta.url));

/**
 * The file the generator writes, by path from the repository's root.
 */
const generated = "packages/checks/src/registry.generated.ts";

/**
 * The repository's formatter settings, as oxfmt's API takes them: `.oxfmtrc.json` but its ignore
 * patterns, which name files, not settings.
 */
const OxfmtSettings = Schema.fromJsonString(
  Schema.Struct({
    jsdoc: Schema.Struct({
      commentLineStrategy: Schema.Literals(["singleLine", "multiline", "keep"]),
      lineWrappingStyle: Schema.Literals(["greedy", "balance"]),
    }),
  }),
);

/**
 * Oxfmt could not format the generated text: it reported errors, or its formatting failed.
 */
class FormatRefused extends Schema.TaggedError<FormatRefused>()("FormatRefused", {
  detail: Schema.String,
}) {
  /**
   * What oxfmt reported, and the repair: the text is this generator's own template.
   */
  override get message(): string {
    return `oxfmt could not format ${generated}: ${this.detail}. The text is the template in packages/checks/src/registry.generate.ts; repair it so oxfmt formats it under .oxfmtrc.json, then run pnpm run generate again.`;
  }
}

const program = Effect.gen(function* generate() {
  const fs = yield* FileSystem.FileSystem;
  const settings = yield* Schema.decodeUnknownEffect(OxfmtSettings)(
    yield* fs.readFileString(path.join(root, ".oxfmtrc.json")),
  );
  const { digest, files, packages } = yield* rulesClosureAt(root);
  const text = `/**
 * The rules the check ETL runs, written by \`#checks/registry.generate.ts\`: the closure of
 * \`#checks/check.ts\` (the toolchain's \`closuresAt\`), its files by path from the repository's root,
 * the packages it names, and its hash. Do not edit; run \`pnpm run generate\`.
 *
 * @module
 */

/**
 * The files the closure holds, by path from the repository's root, vendored ones among them.
 */
export const rulesFiles = ${JSON.stringify(files)} as const;

/**
 * The installed packages the closure names, each its name and version; the hash covers their
 * lockfile entries.
 */
export const rulesPackages = ${JSON.stringify(packages)} as const;

/**
 * The closure's hash, 32 bytes: its files, packages, built-ins and Node runtime.
 */
export const rulesDigest: readonly number[] = ${JSON.stringify(digest)};
`;
  const result = yield* Effect.tryPromise({
    catch: (cause) => new FormatRefused({ detail: String(cause) }),
    try: async () => format(path.join(root, generated), text, settings),
  });

  if (result.errors.length > 0) {
    return yield* new FormatRefused({
      detail: result.errors.map(({ message }) => message).join("; "),
    });
  }

  yield* fs.writeFileString(path.join(root, generated), result.code);
});

NodeRuntime.runMain(program.pipe(Effect.provide(NodeServices.layer)));
