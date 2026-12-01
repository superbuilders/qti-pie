/**
 * The writer's laws: it writes only a value the model's Schema decodes, so no value breaks a law
 * the reader holds on its way out. Each law of the model is broken once, on the profile and the
 * records file that hold every class, and the writer and the Schema both refuse the result; the
 * unbroken values are written.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result, Schema } from "effect";
import { PnpDocument } from "#afa-pnp/model.ts";
import type { AccessForAllPnp, AccessForAllPnpRecords, ForeignElement } from "#afa-pnp/model.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import { everyClass, everyRecord } from "#afa-pnp/test/fixtures.ts";
import { extensionNamespace } from "#afa-pnp/test/xsd.ts";
import { writePnpDocument } from "#afa-pnp/write.ts";

/**
 * Read a fixture.
 *
 * @param text The fixture.
 * @returns Its document.
 */
const documentOf = (text: string): PnpDocument =>
  Effect.runSync(Effect.orDie(readPnpDocument(new TextEncoder().encode(text))));

/**
 * The profile of {@link everyClass}.
 */
const base = (): AccessForAllPnp => {
  const document = documentOf(everyClass);

  return document._tag === "access-for-all-pnp" ? document.profile : assert.fail("not a profile");
};

/**
 * The records of {@link everyRecord}.
 */
const baseRecords = (): AccessForAllPnpRecords => {
  const document = documentOf(everyRecord);

  return document._tag === "access-for-all-pnp-records"
    ? document.file
    : assert.fail("not records");
};

/**
 * The profile with one law broken, by the law's name: a value of every kind the Schema checks.
 */
const brokenProfiles = (pnp: AccessForAllPnp): Readonly<Record<string, AccessForAllPnp>> => {
  const spoken = Option.getOrThrow(pnp.spoken);
  const text = Option.getOrThrow(pnp.textAppearance);
  const extension = (fields: {
    readonly attributes?: ForeignElement["attributes"];
    readonly children?: ForeignElement["children"];
    readonly local?: string;
    readonly namespace?: string;
  }): ForeignElement => ({
    attributes: fields.attributes ?? [],
    children: fields.children ?? [],
    local: fields.local ?? "any-content",
    namespace: fields.namespace ?? extensionNamespace,
  });

  return {
    "a NUL in a font name": {
      ...pnp,
      textAppearance: Option.some({
        ...text,
        fontFace: Option.some({ fontNames: ["a\u0000"], genericFontFace: "serif" }),
      }),
    },
    "a U+FFFE in a font name": {
      ...pnp,
      textAppearance: Option.some({
        ...text,
        fontFace: Option.some({ fontNames: ["a\uFFFE"], genericFontFace: "serif" }),
      }),
    },
    "a feature listed twice in a set": {
      ...pnp,
      prohibitSet: Option.some({ extensions: [], features: ["tactile", "tactile"] }),
    },
    "a feature named twice in a set no other law reads": {
      ...pnp,
      activateAsOptionSet: Option.some({ extensions: [], features: ["captions", "captions"] }),
    },
    "a hex colour that is no hex": {
      ...pnp,
      lineReader: Option.some({ highlightColor: Option.some("red"), replacesAccessModes: [] }),
    },
    "a language that is empty": {
      ...pnp,
      languageOfInterface: [{ language: "", replacesAccessModes: [] }],
    },
    "a magnification that selects nothing": {
      ...pnp,
      magnification: Option.some({
        replacesAccessModes: [],
        zoom: Option.some({
          _tag: "select-magnification",
          nonText: Option.none(),
          text: Option.none(),
        }),
      }),
    },
    "a multiplier under 1": {
      ...pnp,
      additionalTestingTime: Option.some({
        allowance: { _tag: "time-multiplier", multiplier: 0.5 },
        replacesAccessModes: [],
      }),
    },
    "a pitch that is no binary32": {
      ...pnp,
      spoken: Option.some({ ...spoken, pitch: Option.some(0.1) }),
    },
    "a prohibited support also assigned": {
      ...pnp,
      prohibitSet: Option.some({ extensions: [], features: ["spoken"] }),
    },
    "a tab in a normalized string": {
      ...pnp,
      environment: Option.map(pnp.environment, (held) => ({
        ...held,
        description: Option.some("a\tb"),
      })),
    },
    "a volume above 1": { ...pnp, spoken: Option.some({ ...spoken, volume: Option.some(2) }) },
    "access modes out of order": {
      ...pnp,
      replacing: {
        ...pnp.replacing,
        tactile: Option.some({ replacesAccessModes: ["visual", "auditory"] }),
      },
    },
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
    "an infinite multiplier": {
      ...pnp,
      additionalTestingTime: Option.some({
        allowance: { _tag: "time-multiplier", multiplier: Number.POSITIVE_INFINITY },
        replacesAccessModes: [],
      }),
    },
    "features out of order in a set": {
      ...pnp,
      prohibitSet: Option.some({ extensions: [], features: ["tactile", "spoken"] }),
    },
    "features out of order in a set no other law reads": {
      ...pnp,
      activateAsOptionSet: Option.some({ extensions: [], features: ["transcript", "captions"] }),
    },
    "fractional minutes": {
      ...pnp,
      additionalTestingTime: Option.some({
        allowance: { _tag: "fixed-minutes", minutes: 1.5 },
        replacesAccessModes: [],
      }),
    },
    "negative minutes": {
      ...pnp,
      additionalTestingTime: Option.some({
        allowance: { _tag: "fixed-minutes", minutes: -5 },
        replacesAccessModes: [],
      }),
    },
  };
};

describe("writePnpDocument", () => {
  it("writes the documents that hold every class", () => {
    assert.isTrue(
      Result.isSuccess(writePnpDocument(documentOf(everyClass))),
      "every class is written",
    );
    assert.isTrue(
      Result.isSuccess(writePnpDocument(documentOf(everyRecord))),
      "every record shape is written",
    );
  });

  it("refuses a value that breaks each law of the model, as the Schema does", () => {
    const broken = brokenProfiles(base());

    assert.isAbove(Object.keys(broken).length, 20);

    for (const [law, pnp] of Object.entries(broken)) {
      const document: PnpDocument = { _tag: "access-for-all-pnp", profile: pnp };

      assert.strictEqual(
        Result.isFailure(writePnpDocument(document)),
        true,
        `the writer writes ${law}`,
      );
      assert.strictEqual(
        Result.isFailure(Schema.decodeUnknownResult(PnpDocument)(document)),
        true,
        `the Schema decodes ${law}`,
      );
    }
  });

  it("refuses a records file of two universal profiles for one person", () => {
    const [universal] = baseRecords().records;
    const document: PnpDocument = {
      _tag: "access-for-all-pnp-records",
      file: { records: [universal, { ...universal }] },
    };

    assert.strictEqual(
      Result.isFailure(writePnpDocument(document)),
      true,
      "the writer writes two universal profiles",
    );
  });
});
