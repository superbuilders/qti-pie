/**
 * The second of the catalogue's four shards (`#specimen/ui/frame-catalogue-shard.ts`), a file of
 * its own so Vitest lays it out beside the others: every fourth page of the catalogue's floor and
 * of the pages drawn from it, and every fourth declaration of each of its lists, the second on.
 *
 * @module
 */
import { describe, it } from "@effect/vitest";
import { catalogued } from "#specimen/ui/frame-catalogue-shard.ts";

describe("plate's PCI frame page in Chrome", () => {
  it.live(
    "holds the frame to what a PCI drew, all of it shown, on the second of the catalogue's four shards, every fourth page of its floor, each longhand's values declared on the root, the body and the body's div, and of the pages drawn from it; and on every fourth declaration the catalogue lists as unheld, laid out alone, or as held alone, laid out beside its partner, it does not, where the content grows later or where it shrinks",
    () => catalogued(2),
  );
});
