/**
 * The writer and the model's laws. The model's Schema refuses a value that breaks any law the
 * reader holds, and a value of the model's types is made only by reading or by decoding, so the
 * writer writes any document whole and checks nothing. Each law is broken once, in the encoded form
 * of the profile and the records file that hold every class, and the Schema refuses the result;
 * the unbroken documents decode, and are written and read back as themselves.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result, Schema } from "effect";
import {
  AccessForAllPnp,
  AccessForAllPnpRecords,
  PnpDocument,
  assignmentOf,
} from "#afa-pnp/model.ts";
import type { Features, ForeignElementEncoded, Listing } from "#afa-pnp/model.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import { everyClass, everyRecord } from "#afa-pnp/test/fixtures.ts";
import { extensionNamespace } from "#afa-pnp/test/xsd.ts";
import { writePnpDocument } from "#afa-pnp/write.ts";

/**
 * Read a document.
 *
 * @param text The document.
 * @returns Its value.
 */
const documentOf = (text: string): PnpDocument =>
  Effect.runSync(Effect.orDie(readPnpDocument(new TextEncoder().encode(text))));

/**
 * The encoded profile of {@link everyClass}.
 */
const base = (): typeof AccessForAllPnp.Encoded => {
  const document = documentOf(everyClass);

  return document._tag === "access-for-all-pnp"
    ? Schema.encodeSync(AccessForAllPnp)(document.profile)
    : assert.fail("not a profile");
};

/**
 * The encoded records of {@link everyRecord}.
 */
const baseRecords = (): typeof AccessForAllPnpRecords.Encoded => {
  const document = documentOf(everyRecord);

  return document._tag === "access-for-all-pnp-records"
    ? Schema.encodeSync(AccessForAllPnpRecords)(document.file)
    : assert.fail("not records");
};

/**
 * A listing that assigns an element and names the feature in no set.
 *
 * @param held The element.
 * @returns The listing.
 */
const assignedTo = <Held>(held: Held): Listing<Held> => ({
  _tag: "permitted",
  asOption: false,
  assigned: { _tag: "assigned", element: held },
  atInitialization: false,
});

/**
 * The element a listing assigns; a listing that assigns none fails the test.
 *
 * @param listing The listing.
 * @returns Its element.
 */
const elementOf = <Held>(listing: Listing<Held>): Held => {
  const assignment = assignmentOf(listing);

  return assignment._tag === "assigned" ? assignment.element : assert.fail("no element assigned");
};

/**
 * An extension element in the fixtures' extension namespace, with some of its parts given.
 *
 * @param fields The parts given.
 * @returns The element.
 */
const extension = (fields: Partial<ForeignElementEncoded>): ForeignElementEncoded => ({
  attributes: [],
  children: [],
  local: "any-content",
  namespace: extensionNamespace,
  ...fields,
});

/**
 * The encoded profile with one law broken, by the law's name: a value of every kind the Schema
 * checks.
 *
 * @param pnp The encoded profile.
 * @returns The broken profiles.
 */
const brokenProfiles = (
  pnp: typeof AccessForAllPnp.Encoded,
): Readonly<Record<string, typeof AccessForAllPnp.Encoded>> => {
  const spoken = elementOf(pnp.features.spoken);
  const text = elementOf(pnp.features["text-appearance"]);
  const withFeatures = (
    features: Partial<typeof Features.Encoded>,
  ): typeof AccessForAllPnp.Encoded => ({
    ...pnp,
    features: { ...pnp.features, ...features },
  });

  return {
    "a NUL in a font name": withFeatures({
      "text-appearance": assignedTo({
        ...text,
        fontFace: Option.some({ fontNames: ["a\u0000"], genericFontFace: "serif" }),
      }),
    }),
    "a U+FFFE in a font name": withFeatures({
      "text-appearance": assignedTo({
        ...text,
        fontFace: Option.some({ fontNames: ["a\uFFFE"], genericFontFace: "serif" }),
      }),
    }),
    "a hex colour that is no hex": withFeatures({
      "line-reader": assignedTo({
        highlightColor: Option.some("red"),
        replacesAccessModes: new Set(),
      }),
    }),
    "a language that is empty": withFeatures({
      "language-of-interface": assignedTo([{ language: "", replacesAccessModes: new Set() }]),
    }),
    "a multiplier under 1": withFeatures({
      "additional-testing-time": assignedTo({
        allowance: { _tag: "time-multiplier", multiplier: 0.5 },
        replacesAccessModes: new Set(),
      }),
    }),
    "a pitch that is no binary32": withFeatures({
      spoken: assignedTo({ ...spoken, pitch: Option.some(0.1) }),
    }),
    "a tab in a normalized string": {
      ...pnp,
      environment: Option.map(pnp.environment, (held) => ({
        ...held,
        description: Option.some("a\tb"),
      })),
    },
    "a volume above 1": withFeatures({
      spoken: assignedTo({ ...spoken, volume: Option.some(2) }),
    }),
    "an extension in no namespace": { ...pnp, extensions: [extension({ namespace: "" })] },
    "an extension in the PNP namespace": {
      ...pnp,
      extensions: [
        extension({ namespace: "http://www.imsglobal.org/xsd/qti/qtiv3p0/imsafa3p0pnp_v1p0" }),
      ],
    },
    "an extension named with a space": { ...pnp, extensions: [extension({ local: "a b" })] },
    "an extension whose namespace holds a control character": {
      ...pnp,
      extensions: [extension({ namespace: "urn:a\u0001" })],
    },
    "an extension with a namespace declaration as an attribute": {
      ...pnp,
      extensions: [extension({ attributes: [{ local: "xmlns", namespace: "", value: "urn:x" }] })],
    },
    "an extension with an empty run of text": {
      ...pnp,
      extensions: [extension({ children: [{ _tag: "text", text: "" }] })],
    },
    "an extension with one attribute twice": {
      ...pnp,
      extensions: [
        extension({
          attributes: [
            { local: "x", namespace: extensionNamespace, value: "1" },
            { local: "x", namespace: extensionNamespace, value: "2" },
          ],
        }),
      ],
    },
    "an extension with two runs of text side by side": {
      ...pnp,
      extensions: [
        extension({
          children: [
            { _tag: "text", text: "a" },
            { _tag: "text", text: "b" },
          ],
        }),
      ],
    },
    "an infinite multiplier": withFeatures({
      "additional-testing-time": assignedTo({
        allowance: { _tag: "time-multiplier", multiplier: Number.POSITIVE_INFINITY },
        replacesAccessModes: new Set(),
      }),
    }),
    "fractional minutes": withFeatures({
      "additional-testing-time": assignedTo({
        allowance: { _tag: "fixed-minutes", minutes: 1.5 },
        replacesAccessModes: new Set(),
      }),
    }),
    "negative minutes": withFeatures({
      "additional-testing-time": assignedTo({
        allowance: { _tag: "fixed-minutes", minutes: -5 },
        replacesAccessModes: new Set(),
      }),
    }),
  };
};

describe("writePnpDocument", () => {
  it("writes the documents that hold every class, which read back as themselves", () => {
    const profile = documentOf(everyClass);
    const records = documentOf(everyRecord);

    assert.deepStrictEqual(documentOf(writePnpDocument(profile)), profile);
    assert.deepStrictEqual(documentOf(writePnpDocument(records)), records);
  });
});

describe("PnpDocument", () => {
  it("decodes the encoded documents that hold every class", () => {
    assert.isTrue(
      Result.isSuccess(
        Schema.decodeUnknownResult(PnpDocument)({ _tag: "access-for-all-pnp", profile: base() }),
      ),
      "every class decodes",
    );
    assert.isTrue(
      Result.isSuccess(
        Schema.decodeUnknownResult(PnpDocument)({
          _tag: "access-for-all-pnp-records",
          file: baseRecords(),
        }),
      ),
      "every record shape decodes",
    );
  });

  it("refuses a value that breaks each law of the model", () => {
    const broken = brokenProfiles(base());

    assert.isAbove(Object.keys(broken).length, 15);

    for (const [law, pnp] of Object.entries(broken)) {
      assert.isTrue(
        Result.isFailure(
          Schema.decodeUnknownResult(PnpDocument)({ _tag: "access-for-all-pnp", profile: pnp }),
        ),
        `the Schema decodes ${law}`,
      );
    }
  });

  it("refuses a records file of two universal profiles for one person", () => {
    const [universal] = baseRecords().records;

    assert.isTrue(
      Result.isFailure(
        Schema.decodeUnknownResult(PnpDocument)({
          _tag: "access-for-all-pnp-records",
          file: { records: [universal, { ...universal }] },
        }),
      ),
      "the Schema decodes two universal profiles",
    );
  });
});
