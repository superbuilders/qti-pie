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
import { PnpDocument, assignedOf } from "#afa-pnp/model.ts";
import type {
  AccessForAllPnp,
  AccessForAllPnpRecords,
  Features,
  ForeignElement,
  Listing,
} from "#afa-pnp/model.ts";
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
 * A listing that assigns an element and names the feature in no set.
 *
 * @param held The element.
 * @returns The listing.
 */
const assignedTo = <Held>(held: Held): Listing<Held> => ({
  _tag: "permitted",
  asOption: false,
  assigned: Option.some(held),
  atInitialization: false,
});

/**
 * The profile with one law broken, by the law's name: a value of every kind the Schema checks.
 */
const brokenProfiles = (pnp: AccessForAllPnp): Readonly<Record<string, AccessForAllPnp>> => {
  const spoken = Option.getOrThrow(assignedOf(pnp.features.spoken));
  const text = Option.getOrThrow(assignedOf(pnp.features["text-appearance"]));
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
  const withFeatures = (features: Partial<Features>): AccessForAllPnp => ({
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

    assert.isAbove(Object.keys(broken).length, 15);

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
