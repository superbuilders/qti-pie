/**
 * The closure the check ETL's rules version is: `#checks/check.ts`'s, every file and package that
 * decides a verdict, as the toolchain's one resolver gives it (`@bjornpagen/testing/closure`
 * closuresAt, the runner's, held to Node's own loader). `#checks/registry.generate.ts` writes it to
 * `#checks/registry.generated.ts`, and the root's `land:generated` (`tools/landing.ts`) holds that
 * file to it.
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
 * The toolchain's resolver gave no closure of the rules' root in a checkout.
 */
class RulesUnclosed extends Schema.TaggedError<RulesUnclosed>()("RulesUnclosed", {
  checkout: Schema.String,
}) {
  /**
   * The root and checkout it gave none of, and the repair: the toolchain reads the root's path and
   * keys a closure by each root it is given, so a toolchain that does not is the one to replace.
   */
  override get message(): string {
    return `The toolchain's resolver gave no closure of ${rulesRoot} in the checkout at ${this.checkout}; its repoPathOf reads that path and its closuresAt keys a closure by each root it is given. Update vendor/toolchain to a release that does, then run pnpm run generate again.`;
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
      onNone: () => Effect.fail(new RulesUnclosed({ checkout })),
      onSome: Effect.succeed,
    });
    const closures = yield* closuresAt(checkout, [root], []);
    const closure = yield* Option.match(Option.fromNullishOr(closures.get(root)), {
      onNone: () => Effect.fail(new RulesUnclosed({ checkout })),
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
