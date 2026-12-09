/**
 * The hydration harness's recordings (`#specimen/ui/hydrated.ts`), held to the host each is served
 * from:
 *
 * - HN1, a recording's name: a name is its host's first label, which DNS holds to letters, digits and
 *   hyphens (RFC 1035, §2.3.1), lowercase as the harness writes its hosts, so a name holding a dot,
 *   an upper-case letter or nothing at all is refused, never served from a host it cannot be read
 *   back from.
 *
 * @module
 * @see https://www.rfc-editor.org/rfc/rfc1035#section-2.3.1
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { characterOf, string } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Effect, Result } from "effect";
import { endlessName, finiteName } from "#specimen/ui/hydrated.ts";

/**
 * The characters the search spells names of: a host label's (lowercase letters, digits, the
 * hyphen), and an upper-case letter, a dot and a space, which no label the harness writes holds.
 */
const characters = ["a", "z", "0", "9", "-", "A", ".", " "] as const satisfies readonly [
  string,
  ...string[],
];

/**
 * Draw a name of up to two of {@link characters}, the empty one among them.
 */
const names = string(characterOf(characters), { max: 2, min: 0 });

/**
 * Tell whether a name is a host label as the harness writes its hosts: one character or more, each
 * a lowercase letter, a digit or a hyphen (RFC 1035, §2.3.1).
 *
 * @param name The name.
 * @returns Whether it is one.
 */
const isLabel = (name: string): boolean =>
  name.length > 0 && name.split("").every((each) => "az09-".includes(each));

describe("the harness's recordings", () => {
  it.effect(
    `HN1: a recording's name is one host label, over ${String(names.length)} names`,
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every name of up to two of a, z, 0, 9, -, A, dot and space",
            caseHang: "1 minute",
            coverage: noCoverage,
            generator: names,
            literal: (name) => JSON.stringify(name),
            oracle: {
              kind: "specification",
              name: "RFC 1035 §2.3.1: a label is letters, digits and hyphens",
            },
            suite: "plate-ui/hydrated/recording-names",
          },
          (name) =>
            Effect.sync(() => {
              assert.strictEqual(Result.isSuccess(endlessName.result(name)), isLabel(name), name);
              assert.strictEqual(Result.isSuccess(finiteName.result(name)), isLabel(name), name);
            }),
        ),
      ),
  );
});
