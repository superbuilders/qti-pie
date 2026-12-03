/**
 * The profile in force (IG §5.5), against the guide's own account of its bulk file example: the
 * appointment's record overrides the universal one wholesale in its context, a record of several
 * appointments applies in each, and a person is the pair of source system and id. The records are
 * this file's own, in the shape of the guide's example.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import type { AccessForAllPnp, AccessForAllPnpRecords } from "#afa-pnp/model.ts";
import { profileFor } from "#afa-pnp/profile.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import { everyRecord } from "#afa-pnp/test/fixtures.ts";

/**
 * The records of {@link everyRecord}.
 */
const file = (): AccessForAllPnpRecords => {
  const document = Effect.runSync(readPnpDocument(new TextEncoder().encode(everyRecord)));

  assert.strictEqual(document._tag, "access-for-all-pnp-records");

  return document._tag === "access-for-all-pnp-records"
    ? document.file
    : assert.fail("the records fixture reads as a single profile");
};

/**
 * The supports a profile assigns, by what each reads: keyword translation, the line reader, the
 * additional testing time, the spoken support and answer masking.
 *
 * @param profile The profile.
 * @returns Which it assigns.
 */
const assigned = (profile: Option.Option<AccessForAllPnp>): readonly string[] =>
  Option.match(profile, {
    onNone: () => ["no profile"],
    onSome: (held) => [
      ...(Option.isSome(held.languages["keyword-translation"]) ? ["keyword-translation"] : []),
      ...(Option.isSome(held.lineReader) ? ["line-reader"] : []),
      ...(Option.isSome(held.additionalTestingTime) ? ["additional-testing-time"] : []),
      ...(Option.isSome(held.spoken) ? ["spoken"] : []),
      ...(Option.isSome(held.replacing["answer-masking"]) ? ["answer-masking"] : []),
    ],
  });

describe("profileFor", () => {
  const person = { sourceSystem: "sis", sourcedId: "1000001" };

  it("gives the appointment's record in its context, replacing the universal one wholesale", () => {
    assert.deepStrictEqual(assigned(profileFor(file(), person, Option.some("g8ela5678"))), [
      "additional-testing-time",
    ]);
  });

  it("gives the universal record in the universal context and in an appointment it has no record for", () => {
    assert.deepStrictEqual(assigned(profileFor(file(), person, Option.none())), [
      "keyword-translation",
      "line-reader",
    ]);
    assert.deepStrictEqual(assigned(profileFor(file(), person, Option.some("g8alg12345"))), [
      "keyword-translation",
      "line-reader",
    ]);
  });

  it("applies a record of two appointments in each, and nowhere else", () => {
    const other = { sourceSystem: "sis", sourcedId: "2000002" };

    assert.deepStrictEqual(assigned(profileFor(file(), other, Option.some("g8alg112346"))), [
      "spoken",
    ]);
    assert.deepStrictEqual(assigned(profileFor(file(), other, Option.some("g8science876"))), [
      "spoken",
    ]);
    assert.deepStrictEqual(assigned(profileFor(file(), other, Option.some("g8ela5678"))), [
      "no profile",
    ]);
    assert.deepStrictEqual(assigned(profileFor(file(), other, Option.none())), ["no profile"]);
  });

  it("tells two persons of one id apart by their source systems", () => {
    assert.deepStrictEqual(
      assigned(
        profileFor(
          file(),
          { sourceSystem: "another-sis", sourcedId: "1000001" },
          Option.some("g8ela5678"),
        ),
      ),
      ["answer-masking"],
    );
    assert.deepStrictEqual(
      assigned(
        profileFor(file(), { sourceSystem: "unknown", sourcedId: "1000001" }, Option.none()),
      ),
      ["no profile"],
    );
  });
});
