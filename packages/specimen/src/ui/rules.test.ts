/**
 * The UI suite's rules (`#specimen/ui/rules.ts`) held to what each says, on pages whose fault is
 * known:
 *
 * - RN1, N1 and a host's facts: plate shows a notice for a Portable Custom Interaction only where the
 *   host gives no facts of where its scripts run (`<Item>`'s `host`); an item the host gives them
 *   for runs the PCI, so a PCI notice on its page is unexpected, and N1 names it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect, Option } from "effect";
import { floorCases } from "#specimen/floor.ts";
import { opened } from "#specimen/open.ts";
import { clientExports } from "#specimen/ui/clients.ts";
import { rules, see } from "#specimen/ui/rules.ts";
import type { Seen, SourceItem } from "#specimen/ui/rules.ts";
import { itemFactsOf } from "#specimen/ui/source.ts";

describe("the UI suite's rules", () => {
  it.effect("RN1: N1 names a PCI notice on the page of an item the host gives facts for", () =>
    Effect.gen(function* hosted() {
      const held = yield* Effect.fromOption(
        Arr.findFirst(
          floorCases,
          ({ description: { interaction } }) => interaction.kind === "portable-custom",
        ),
      );

      assert.isTrue(Option.isSome(held.item.host), "the floor's PCI is hosted");

      const { accepted, configuration } = yield* opened(held.item, Option.none());
      const facts = itemFactsOf(held.item.xml);
      const source: SourceItem = {
        accepted,
        configuration,
        given: Option.none(),
        host: held.item.host,
        kinds: facts.kinds,
        location: held.item.location,
        offered: facts.offered,
        stimuli: [],
        taken: Option.none(),
      };
      const seen = see(source, { mode: "solution" }, yield* clientExports);

      assert.strictEqual(seen.outcome.kind, "rendered");

      const noticed: Seen = {
        ...seen,
        outcome:
          seen.outcome.kind === "rendered"
            ? {
                kind: "rendered",
                page: {
                  ...seen.outcome.page,
                  facts: {
                    ...seen.outcome.page.facts,
                    notices: ["This item's qti-portable-custom-interaction cannot be shown."],
                  },
                },
              }
            : seen.outcome,
      };

      assert.deepStrictEqual(
        rules.N1.check(noticed).map((offence) => offence.text),
        ["an unexpected notice: This item's qti-portable-custom-interaction cannot be shown."],
      );
    }).pipe(Effect.orDie),
  );
});
