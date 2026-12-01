/**
 * The reader's and the writer's cost, against the bound first principles give: one pass over the
 * document, each element read in constant work beside its text, so the time grows linearly with
 * the elements. A profile of many repeated children and a records file of many records each read
 * and write in time that grows linearly (crust's `growthRatio`, thread CPU time), as do a
 * profile's supports and their JSON form (`supports.ts`), and a reader
 * that compared each child or record with those before it would grow quadratically and fail.
 *
 * @module
 */
import { growthFactor, growthLimit, growthRatio } from "@qti-pie/crust/test/growth.ts";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Result } from "effect";
import { readPnpDocument } from "#afa-pnp/read.ts";
import { pnpSupportsFromJson, pnpSupportsJson, pnpSupportsOf } from "#afa-pnp/supports.ts";
import { profile, record, recordsFile } from "#afa-pnp/test/fixtures.ts";
import { writePnpDocument } from "#afa-pnp/write.ts";

/**
 * How many children or records the smaller input holds.
 */
const fewer = 1250;

/**
 * A profile of `count` `hazard-avoidance` children and as many `language-of-interface` ones.
 *
 * @param count How many of each.
 * @returns Its bytes.
 */
const repeated = (count: number): Uint8Array =>
  new TextEncoder().encode(
    profile(
      Array.from({ length: count }, (_, at) =>
        at % 2 === 0
          ? "<hazard-avoidance>ext:strobe_light</hazard-avoidance>"
          : '<language-of-interface xml:lang="de"/>',
      ).join(""),
    ),
  );

/**
 * A records file of `count` records, each a person of its own with a universal profile and an
 * appointment.
 *
 * @param count How many records.
 * @returns Its bytes.
 */
const manyRecords = (count: number): Uint8Array =>
  new TextEncoder().encode(
    recordsFile(
      Array.from({ length: count }, (_, at) =>
        record(String(at), [`a${String(at)}`], "<tactile/>", "sis"),
      ).join(""),
    ),
  );

/**
 * One read and one write of a document, as a computation to time.
 *
 * @param bytes The document.
 * @returns The computation.
 */
const roundTrip = (bytes: Uint8Array) => () => {
  Result.getOrThrow(writePnpDocument(Effect.runSync(Effect.orDie(readPnpDocument(bytes)))));
};

/**
 * One read of a profile into its supports and their JSON form and back, as a computation to time.
 *
 * @param bytes The profile.
 * @returns The computation.
 */
const supportsTrip = (bytes: Uint8Array) => () => {
  const document = Effect.runSync(Effect.orDie(readPnpDocument(bytes)));

  if (document._tag === "access-for-all-pnp") {
    Result.getOrThrow(pnpSupportsFromJson(pnpSupportsJson(pnpSupportsOf(document.profile))));
  }
};

describe("the reader's and the writer's cost", () => {
  it.effect("grows linearly with a profile's repeated children, from 1,250 to 10,000", () =>
    Effect.gen(function* linearChildren() {
      const growth = yield* growthRatio(
        roundTrip(repeated(fewer)),
        roundTrip(repeated(fewer * growthFactor)),
      );

      assert.isBelow(
        growth,
        growthLimit,
        `8 times the children took ${growth.toFixed(1)} times the thread CPU`,
      );
    }),
  );

  it.effect(
    "reads a profile's supports and their JSON form in time linear in its repeated children, from 1,250 to 10,000",
    () =>
      Effect.gen(function* linearSupports() {
        const growth = yield* growthRatio(
          supportsTrip(repeated(fewer)),
          supportsTrip(repeated(fewer * growthFactor)),
        );

        assert.isBelow(
          growth,
          growthLimit,
          `8 times the children took ${growth.toFixed(1)} times the thread CPU`,
        );
      }),
  );

  it.effect("grows linearly with a records file's records, from 1,250 to 10,000", () =>
    Effect.gen(function* linearRecords() {
      const growth = yield* growthRatio(
        roundTrip(manyRecords(fewer)),
        roundTrip(manyRecords(fewer * growthFactor)),
      );

      assert.isBelow(
        growth,
        growthLimit,
        `8 times the records took ${growth.toFixed(1)} times the thread CPU`,
      );
    }),
  );
});
