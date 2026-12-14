/**
 * Opening a case's item as a host serving it would, `@qti-pie/specimen/open`: plate opens the
 * document as content the database admitted, through plate's one admission helper (`admitted`,
 * `@qti-pie/plate/test/admitted`), which fails where the admission run has not admitted it, and
 * decodes its configuration. It loads plate's reader and the XSD tables securing reads, so it
 * stays apart from the generator.
 *
 * @module
 */
import { acceptedItem, configure, previewSeed } from "@qti-pie/plate";
import type {
  Accepted,
  Configuration,
  InvalidConfiguration,
  ShuffleSeed,
  Verdict,
} from "@qti-pie/plate";
import { admitted } from "@qti-pie/plate/test/admitted";
import { Data, Effect, Option } from "effect";
import type { Item } from "#specimen/write.ts";

/**
 * Plate did not accept a case's item as it is: left it unchecked, or accepted it with a feature it
 * does not render. Each is a defect of the writer or of plate, never a case to skip.
 */
export class SpecimenRefused extends Data.TaggedError("SpecimenRefused")<{
  readonly verdict: Verdict;
}> {
  /**
   * What plate said of the item.
   */
  override get message(): string {
    const { verdict } = this;

    switch (verdict.kind) {
      case "unchecked": {
        return `plate left the specimen unchecked: ${verdict.reasons
          .map((reason) => `${reason.reason} at ${reason.path}`)
          .join("; ")}`;
      }
      case "item": {
        return `plate accepted the specimen with features it does not render: ${verdict.item.unsupported
          .map((feature) => `${feature.feature} at ${feature.path}`)
          .join("; ")}`;
      }
      case "section":
      case "stimulus":
      case "test": {
        return `plate accepted the specimen as a ${verdict.kind}, not an item`;
      }
    }
  }
}

/**
 * A case's item as plate opened it: the accepted document and its configuration.
 */
export interface Opened {
  readonly accepted: Accepted;
  readonly configuration: Configuration;
}

/**
 * Open a case's item: open its XML through plate's `admitted`, which must accept it as an item
 * with nothing unsupported, and only then decode its configuration with `configure`, under the
 * host's shuffle seed where it gives one and the case's own otherwise, so an item plate refuses is
 * reported as refused whatever its configuration holds.
 *
 * @param item The item.
 * @param seed The host's shuffle seed, none to keep the case's own.
 * @returns The opened item, {@link SpecimenRefused} when plate does not accept it as it is, or
 *   plate's `InvalidConfiguration` when its configuration does not decode.
 */
export const opened = Effect.fn("specimen.opened")(function* opened(
  item: Item,
  seed: Option.Option<ShuffleSeed>,
): Effect.fn.Return<Opened, InvalidConfiguration | SpecimenRefused> {
  const verdict = yield* admitted(item.location, new TextEncoder().encode(item.xml));
  const accepted = yield* Option.match(
    Option.filter(acceptedItem(verdict), (held) => held.item.unsupported.length === 0),
    {
      onNone: () => Effect.fail(new SpecimenRefused({ verdict })),
      onSome: (held) => Effect.succeed(held),
    },
  );
  const configuration = yield* configure({
    assets: item.configuration.assets,
    seed: Option.getOrElse(seed, () => previewSeed(item.configuration.seed)),
  });

  return { accepted, configuration };
});
