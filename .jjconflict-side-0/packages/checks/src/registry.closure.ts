/**
 * The closure the check ETL's rules version is: `#checks/check.ts`'s, every file and package that
 * decides a verdict, as the toolchain's one resolver gives it (`@bjornpagen/testing/closure`
 * closuresAt, the runner's, held to Node's own loader). `#checks/registry.generate.ts` writes it
 * to `#checks/registry.generated.ts`, and `#checks/registry.test.ts` holds that file to it.
 *
 * @module
 */
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem";
import { closuresAt, repoPathOf } from "@bjornpagen/testing/closure";
import { Effect, Option, Schema } from "effect";
import { Hex } from "effect/encoding";

/**
 * The module whose closure the rules are, by path from the repository's root.
 */
const rulesRoot = "packages/checks/src/check.ts";

/**
 * The resolver gave no closure of the rules' root.
 */
export class RulesUnclosed extends Schema.TaggedError<RulesUnclosed>()("RulesUnclosed", {
  root: Schema.String,
}) {
  /**
   * The root.
   */
  override get message(): string {
    return `no closure of ${this.root}`;
  }
}

/**
 * The rules' closure in the checkout at `checkout` (absolute): its files and packages, and its
 * hash's 32 bytes, the files' bytes, the packages' lockfile entries, its built-ins and the Node
 * runtime it runs on.
 *
 * @param checkout - The repository's root, absolute.
 * @returns The closure's files, packages and digest.
 */
export const rulesClosureAt = (checkout: string) =>
  Effect.gen(function* rulesClosure() {
    const root = yield* Option.match(repoPathOf(rulesRoot), {
      onNone: () => Effect.fail(new RulesUnclosed({ root: rulesRoot })),
      onSome: Effect.succeed,
    });
    const closures = yield* closuresAt(checkout, [root], []);
    const closure = yield* Option.match(Option.fromNullishOr(closures.get(root)), {
      onNone: () => Effect.fail(new RulesUnclosed({ root: rulesRoot })),
      onSome: Effect.succeed,
    });
    const digest = yield* Effect.fromResult(Hex.decode(closure.hash));

    const rules: {
      readonly digest: readonly number[];
      readonly files: readonly string[];
      readonly packages: readonly string[];
    } = { digest: [...digest], files: closure.files, packages: closure.packages };

    return rules;
  }).pipe(Effect.provide(NodeFileSystem.layer));
