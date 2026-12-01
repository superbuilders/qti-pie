/**
 * Writes `#checks/registry.generated.ts` from this repository's tree (`#checks/registry.ts`),
 * formatted by oxfmt's own API under the repository's `.oxfmtrc.json`, so the generator starts no
 * process. With `--check`, it exits 1 where the committed file is not what it would write, which
 * the package's test runs first, so a rule, or a parser under it, changed without its digest
 * fails.
 *
 * @module
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, Schema } from "effect";
import { format } from "oxfmt";
import { RegistryStale, ResolverUnparented, registryTextOf } from "#checks/registry.ts";

/**
 * The repository's root.
 */
const root = fileURLToPath(new URL("../../../", import.meta.url));

/**
 * The tree the digest reads: the rules, and the file the generator writes, which it leaves out.
 */
const tree = {
  generated: "packages/checks/src/registry.generated.ts",
  root,
  start: "packages/checks/src/check.ts",
} as const;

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
 * A formatting oxfmt refused.
 */
class FormatRefused extends Schema.TaggedError<FormatRefused>()("FormatRefused", {
  errors: Schema.String,
}) {}

const program = Effect.gen(function* generate() {
  const flag = "--experimental-import-meta-resolve";

  if (!process.execArgv.includes(flag)) {
    return yield* new ResolverUnparented({ flag });
  }

  const settings = yield* Schema.decodeUnknownEffect(OxfmtSettings)(
    readFileSync(path.join(root, ".oxfmtrc.json"), "utf8"),
  );
  const generated = path.join(root, tree.generated);
  const text = yield* registryTextOf(tree);
  const result = yield* Effect.promise(async () => format(generated, text, settings));

  if (result.errors.length > 0) {
    return yield* new FormatRefused({ errors: JSON.stringify(result.errors) });
  }

  if (process.argv.includes("--check")) {
    if (readFileSync(generated, "utf8") !== result.code) {
      yield* new RegistryStale({ file: tree.generated });
    }

    return;
  }

  writeFileSync(generated, result.code);
});

if (import.meta.main) {
  await Effect.runPromise(program);
}
