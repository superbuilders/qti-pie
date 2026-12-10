/**
 * The reader against its judge, the QTI 3.0 profile's PNP XSD (spec reading `afa-pnp-profile`):
 * libxml2 validates every fixture and every mutant of the documents that hold every class, and
 * the reader must agree with it, refusing every document the XSD refuses and accepting only
 * documents the XSD validates. Where the XSD validates a document the reader refuses, the rule must
 * be one of the information model's or the guide's laws the XSD cannot state, or a stated limit.
 * Every document the reader accepts is written back, and the writing is valid, reads back as the
 * same value, and is its own canonical form.
 *
 * @module
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { assert, beforeAll, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Attribute, Element } from "@qti-pie/crust/tree.ts";
import { XML_NAMESPACE } from "@qti-pie/crust/tree.ts";
import { writeXmlText } from "@qti-pie/crust/write.ts";
import { Effect, Result, Schema } from "effect";
import { PnpDocument, features, pnpNamespace } from "#afa-pnp/model.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import type { InvalidPnpRule } from "#afa-pnp/read.ts";
import {
  everyClass,
  everyRecord,
  fixtures,
  listedIn,
  listingShapes,
  profile,
} from "#afa-pnp/test/fixtures.ts";
import { cacheProblem, extensionNamespace, validate, writeOracle } from "#afa-pnp/test/xsd.ts";
import type { Verdict } from "#afa-pnp/test/xsd.ts";
import { writePnpDocument } from "#afa-pnp/write.ts";

/**
 * The rules under which the reader may refuse a document the XSD validates: the information
 * model's multiplicities the XSD's repeating choices lose (`repeated-element`, and
 * `missing-element` for an IM [1]), IG §5.3.3 and §5.5, the profile's prohibitions its header
 * states and its enumeration does not, and the readings and limits.
 */
const beyondTheXsd: readonly InvalidPnpRule[] = [
  "repeated-element",
  "missing-element",
  "additional-time",
  "empty-language",
  "prohibited-elsewhere",
  "repeated-context",
  "safe-integer",
  "xsi-type",
  "profile-prohibited",
];

/**
 * The scratch folder of this file's run.
 */
const scratch = path.join(import.meta.dirname, "..", "work", "xsd-oracle");

/**
 * Read a document to its verdict.
 *
 * @param text The document.
 * @returns The value, or the rule it breaks.
 */
const verdictOf = (text: string): Result.Result<PnpDocument, InvalidPnpRule> =>
  Result.mapError(
    Effect.runSync(Effect.result(readPnpDocument(new TextEncoder().encode(text)))),
    (error) => error.rule,
  );

/**
 * Write each document to a file of its own and judge them all with the XSD.
 *
 * @param name The batch's name, its folder.
 * @param texts The documents.
 * @returns Each one's verdict.
 */
const judge = (name: string, texts: readonly string[]): readonly Verdict[] => {
  const folder = path.join(scratch, name);

  rmSync(folder, { force: true, recursive: true });
  mkdirSync(folder, { recursive: true });

  const files = texts.map((text, at) => {
    const file = path.join(folder, `${String(at)}.xml`);

    writeFileSync(file, text);

    return file;
  });
  const verdicts = validate(writeOracle(path.join(scratch, "oracle")), files);

  assert.notStrictEqual(typeof verdicts, "string", typeof verdicts === "string" ? verdicts : "");

  return typeof verdicts === "string" ? [] : verdicts;
};

/**
 * The value probes a mutant writes into a value or an attribute: each a lexical edge of a type
 * the schema uses.
 */
const probes = [
  "",
  " ",
  "x",
  "ext:a",
  "ext:a-b",
  "ext:a1",
  "ext:a|b.c_d",
  "#abc",
  "#ABCDEF",
  "#abcd",
  " #abc",
  "0",
  "1",
  "-1",
  "1.5",
  " 1.5 ",
  "+1",
  "1e3",
  "1.",
  ".5",
  "INF",
  "-INF",
  "+INF",
  "NaN",
  "-0",
  "1.00000001",
  "1.0001",
  "99999999999999999999",
  "true",
  "false",
  " true",
  "en",
  "en-US",
  " ko ",
  "toolongtag-x",
  "sans serif",
  "flashing",
  "unrestricted",
  "a\tb",
  " NaN ",
  "en-abcdefghi",
  "1e39",
  "1.0000000596046448",
  "0.99999999",
  "-1e-50",
  "-7e-46",
  "sound",
] as const;

/**
 * The element children of an element.
 *
 * @param element The element.
 * @returns Them.
 */
const elementChildren = (element: Element): readonly Element[] =>
  element.children.filter((child): child is Element => child.kind === "element");

/**
 * Every element of a tree, each with a function that rebuilds the tree with it replaced.
 *
 * @param root The root.
 * @returns Each element and its rebuild.
 */
const places = (
  root: Element,
): readonly {
  readonly element: Element;
  readonly rebuild: (replacement: readonly Element[]) => Element;
}[] => {
  const found: { element: Element; rebuild: (replacement: readonly Element[]) => Element }[] = [];
  const walk = (
    element: Element,
    rebuildParent: (replacement: readonly Element[]) => Element,
  ): void => {
    found.push({ element, rebuild: rebuildParent });
    element.children.forEach((child, at) => {
      if (child.kind === "element") {
        walk(child, (replacement) =>
          rebuildParent([
            {
              ...element,
              children: [
                ...element.children.slice(0, at),
                ...replacement,
                ...element.children.slice(at + 1),
              ],
            },
          ]),
        );
      }
    });
  };

  walk(root, (replacement) => replacement[0] ?? root);

  return found;
};

/**
 * An element of the tests' extension namespace.
 */
const extension: Element = {
  attributes: [],
  children: [],
  kind: "element",
  local: "any-content",
  namespace: extensionNamespace,
  prefix: "e",
  qname: "e:any-content",
};

/**
 * A PNP element with no content.
 *
 * @param local Its name.
 * @returns It.
 */
const pnpElement = (local: string): Element => ({
  attributes: [],
  children: [],
  kind: "element",
  local,
  namespace: pnpNamespace,
  prefix: "",
  qname: local,
});

/**
 * An attribute.
 *
 * @param qname Its name.
 * @param value Its value.
 * @param namespace Its namespace.
 * @returns It.
 */
const attributeNamed = (qname: string, value: string, namespace: string): Attribute => ({
  local: qname.includes(":") ? qname.slice(qname.indexOf(":") + 1) : qname,
  namespace,
  prefix: qname.includes(":") ? qname.slice(0, qname.indexOf(":")) : "",
  qname,
  references: [],
  value,
});

/**
 * The PNP elements a container may hold more than once (IM §4.1.5, §4.1.8, §5.17.2, §5.10.1,
 * §5.1.2, §4.2.1); every other PNP element is [0..1] or [1].
 */
const repeating: readonly string[] = [
  "hazard-avoidance",
  "language-of-interface",
  "restriction-type",
  "font-name",
  "appointment-id",
  "access-for-all-pnp-record",
];

/**
 * A document's mutants: `texts`, and `once`, those that give an element of multiplicity at most 1
 * twice, which the reader refuses whatever the XSD's repeating choices admit.
 */
interface Mutants {
  readonly once: readonly string[];
  readonly texts: readonly string[];
}

/**
 * The document libxml2 judges in place of one where it departs from XML Schema (spec reading
 * `afa-pnp-profile`): each CDATA section written as the text it holds, and the whitespace around
 * `NaN`, `INF` and `-INF`, in text and in an attribute value, removed, which `xs:float`'s collapse
 * removes and libxml2 does not.
 *
 * @param text The document.
 * @returns The document libxml2 judges as XML Schema reads the first.
 */
const asLibxml2Reads = (text: string): string =>
  text
    .split("<![CDATA[")
    .map((part, at) => {
      if (at === 0) {
        return part;
      }

      const end = part.indexOf("]]>");

      return `${part.slice(0, end).replaceAll("&", "&amp;").replaceAll("<", "&lt;")}${part.slice(end + 3)}`;
    })
    .join("")
    .split(">")
    .map((part) => {
      const [value, ...rest] = part.split("<");
      const trimmed = (value ?? "").trim();

      return ["NaN", "INF", "-INF"].includes(trimmed) ? [trimmed, ...rest].join("<") : part;
    })
    .join(">")
    .split('"')
    .map((part, at) =>
      at % 2 === 1 && ["NaN", "INF", "-INF"].includes(part.trim()) ? part.trim() : part,
    )
    .join('"');

/**
 * Every mutant of a document: each element removed, given twice, moved first among its siblings,
 * renamed, given an extension, a `replace-access-mode-visual` first and last, stray text, an
 * undeclared attribute and an `xml:lang`; each value replaced by every probe; each attribute
 * removed and given every probe.
 *
 * @param text The document.
 * @returns The mutants' texts, those that give an element of multiplicity at most 1 twice apart.
 */
const mutantsOf = (text: string): Mutants => {
  const document = Effect.runSync(readXml(new TextEncoder().encode(text)));
  const trees: Element[] = [];
  const once: Element[] = [];

  for (const { element, rebuild } of places(document.root)) {
    const kids = elementChildren(element);
    const isValue = kids.length === 0 && element.children.some((child) => child.kind === "text");

    if (element !== document.root) {
      trees.push(rebuild([]), rebuild([{ ...element, local: "bogus", qname: "bogus" }]));
      (element.namespace === pnpNamespace && !repeating.includes(element.local)
        ? once
        : trees
      ).push(rebuild([element, element]));
    }

    trees.push(
      rebuild([{ ...element, children: [extension, ...element.children] }]),
      rebuild([
        { ...element, children: [pnpElement("replace-access-mode-visual"), ...element.children] },
      ]),
      rebuild([
        { ...element, children: [...element.children, pnpElement("replace-access-mode-visual")] },
      ]),
      rebuild([
        { ...element, attributes: [...element.attributes, attributeNamed("bogus", "1", "")] },
      ]),
      rebuild([
        {
          ...element,
          attributes: [...element.attributes, attributeNamed("xml:lang", "en", XML_NAMESPACE)],
        },
      ]),
    );

    if (!isValue) {
      for (const stray of ["stray", "\u00A0"]) {
        trees.push(
          rebuild([
            {
              ...element,
              children: [...element.children, { cdata: false, kind: "text", value: stray }],
            },
          ]),
        );
      }
    }

    trees.push(
      rebuild([
        { ...element, children: [{ cdata: true, kind: "text", value: "" }, ...element.children] },
      ]),
    );

    const [first, second] = kids;

    if (first !== undefined && second !== undefined) {
      trees.push(
        rebuild([
          {
            ...element,
            children: [
              second,
              first,
              ...element.children.filter((child) => child !== first && child !== second),
            ],
          },
        ]),
      );
    }

    if (isValue || (kids.length === 0 && element.children.length === 0)) {
      for (const probe of probes) {
        trees.push(
          rebuild([
            {
              ...element,
              children: probe === "" ? [] : [{ cdata: false, kind: "text", value: probe }],
            },
          ]),
        );
      }
    }

    element.attributes.forEach((held, at) => {
      if (held.qname.startsWith("xmlns")) {
        return;
      }

      trees.push(
        rebuild([
          {
            ...element,
            attributes: element.attributes.filter((_, index) => index !== at),
          },
        ]),
      );

      for (const probe of probes) {
        trees.push(
          rebuild([
            {
              ...element,
              attributes: element.attributes.map((kept, index) =>
                index === at ? { ...kept, value: probe } : kept,
              ),
            },
          ]),
        );
      }
    });
  }

  const textOf = (root: Element): string => Result.getOrThrow(writeXmlText({ ...document, root }));

  return { once: once.map(textOf), texts: trees.map(textOf) };
};

/**
 * Check a document's two verdicts agree as this file's laws say: a document the XSD validates is
 * refused only under a law beyond it, and one it refuses is refused, unless libxml2 departs from
 * XML Schema there, which the caller judges again ({@link asLibxml2Reads}).
 *
 * @param label The document's name.
 * @param text The document.
 * @param xsd The XSD's verdict.
 * @returns The reader's verdict.
 */
const agree = (
  label: string,
  text: string,
  xsd: Verdict,
): Result.Result<PnpDocument, InvalidPnpRule> => {
  const read = verdictOf(text);

  if (Result.isFailure(read)) {
    assert.isTrue(
      !xsd.valid || beyondTheXsd.includes(read.failure),
      `${label}: the reader refuses under ${read.failure} a document the XSD validates, and ${read.failure} is no law beyond the XSD:\n${text}`,
    );
  }

  return read;
};

/**
 * Check that every document the reader accepts and libxml2 refuses is one where libxml2 departs
 * from XML Schema, and that libxml2 validates it as XML Schema reads it.
 *
 * @param name The batch's name.
 * @param departed The documents.
 */
const departsOnly = (
  name: string,
  departed: readonly { readonly message: string; readonly text: string }[],
): void => {
  const again = departed.map(({ text }) => asLibxml2Reads(text));

  departed.forEach(({ message, text }, at) => {
    assert.notStrictEqual(
      again[at],
      text,
      `the reader accepts a document the XSD refuses (${message}):\n${text}`,
    );
  });

  judge(name, again).forEach((verdict, at) => {
    assert.isTrue(
      verdict.valid,
      `the reader accepts a document the XSD refuses, even as XML Schema reads it (${verdict.valid ? "" : verdict.message}):\n${departed[at]?.text ?? ""}`,
    );
  });
};

describe("readPnpDocument against the XSD", () => {
  beforeAll(() => {
    const problem = cacheProblem();

    assert.isUndefined(problem, problem);
  });

  it("gives each fixture the verdicts it states, and the XSD agrees", () => {
    const verdicts = judge(
      "fixtures",
      fixtures.map((fixture) => fixture.text),
    );

    fixtures.forEach((fixture, at) => {
      const xsd = verdicts[at] ?? assert.fail(`the XSD gave document ${String(at)} no verdict`);
      const read = agree(fixture.name, fixture.text, xsd);

      assert.strictEqual(
        xsd.valid,
        fixture.xsd,
        `${fixture.name}: the XSD says ${xsd.valid ? "valid" : xsd.message}`,
      );
      assert.strictEqual(
        Result.isSuccess(read) ? "valid" : read.failure,
        fixture.reader,
        `${fixture.name}: the reader's verdict`,
      );
    });
  });

  it("agrees with the XSD on every mutant of the documents that hold every class", () => {
    const all = [mutantsOf(everyClass), mutantsOf(everyRecord)];
    const mutants = all.flatMap((held) => held.texts);
    const verdicts = judge("mutants", mutants);
    const counts = { accepted: 0, beyond: 0, refused: 0 };
    const departed: { readonly message: string; readonly text: string }[] = [];

    mutants.forEach((text, at) => {
      const xsd = verdicts[at] ?? assert.fail(`the XSD gave document ${String(at)} no verdict`);
      const read = agree(`mutant ${String(at)}`, text, xsd);

      if (Result.isSuccess(read)) {
        counts.accepted += 1;

        if (!xsd.valid) {
          departed.push({ message: xsd.message, text });
        }
      } else if (xsd.valid) {
        counts.beyond += 1;
      } else {
        counts.refused += 1;
      }
    });

    departsOnly("departed", departed);
    assert.isAbove(mutants.length, 3000);
    assert.isAbove(counts.accepted, 100, "the mutants include documents both accept");
    assert.isAbove(
      counts.beyond,
      10,
      "the mutants include documents only the information model refuses",
    );
    assert.isAbove(counts.refused, 1000, "the mutants include documents both refuse");
  });

  it("refuses every element of multiplicity at most 1 given twice (reading `afa-pnp-multiplicity`)", () => {
    const once = [mutantsOf(everyClass), mutantsOf(everyRecord)].flatMap((held) => held.once);

    assert.isAbove(once.length, 50);

    for (const text of once) {
      assert.strictEqual(
        Result.isFailure(verdictOf(text)),
        true,
        `the reader accepts an element given twice:\n${text}`,
      );
    }
  });

  it("writes every document it accepts as valid canonical XML that reads back as the same value", () => {
    const accepted = [
      ...fixtures.map((fixture) => fixture.text),
      ...mutantsOf(everyClass).texts,
      ...mutantsOf(everyRecord).texts,
    ].flatMap((text) => {
      const read = verdictOf(text);

      return Result.isSuccess(read) ? [read.success] : [];
    });
    const written = accepted.map((document) => writePnpDocument(document));
    const verdicts = judge("written", written);

    accepted.forEach((document, at) => {
      const text = written[at] ?? "";
      const again = verdictOf(text);

      assert.isTrue(
        verdicts[at]?.valid,
        `the writing is invalid: ${JSON.stringify(verdicts[at])}\n${text}`,
      );
      assert.isTrue(Result.isSuccess(again), `the writing does not read back:\n${text}`);

      if (Result.isFailure(again)) {
        return;
      }

      assert.deepStrictEqual(again.success, document);
      assert.strictEqual(writePnpDocument(again.success), text);
      assert.deepStrictEqual(Schema.decodeUnknownSync(PnpDocument)(document), document);
    });
  });
  it("reads, writes and validates every feature in every listing shape, an unstated one written as nothing (IG §5.3, §5.3.3)", () => {
    const cases = features.flatMap((feature) =>
      listingShapes.map((shape) => ({ feature, shape, text: profile(listedIn(feature, shape)) })),
    );
    const read = cases.map(({ feature, shape, text }) => {
      const verdict = verdictOf(text);

      return Result.isSuccess(verdict) && verdict.success._tag === "access-for-all-pnp"
        ? verdict.success
        : assert.fail(`${feature} ${shape.name} does not read as a profile:\n${text}`);
    });
    const written = read.map((document) => writePnpDocument(document));
    const verdicts = judge("listings", [...cases.map(({ text }) => text), ...written]);
    const nothing = writePnpDocument(
      Result.getOrElse(verdictOf(profile("")), () => assert.fail("the empty profile reads")),
    );

    assert.strictEqual(cases.length, features.length * listingShapes.length);
    cases.forEach(({ feature, shape, text }, at) => {
      const label = `${feature} ${shape.name}`;
      const document = read[at] ?? assert.fail(label);
      const listing = document.profile.features[feature];
      const writing = written[at] ?? "";
      const again = verdictOf(writing);
      const named = writing
        .split(`<${feature}`)
        .slice(1)
        .filter((rest) => [" ", "/", ">"].includes(rest.charAt(0))).length;

      assert.isTrue(verdicts[at]?.valid, `${label}: the XSD refuses the markup:\n${text}`);
      assert.isTrue(
        verdicts[cases.length + at]?.valid,
        `${label}: the XSD refuses the writing:\n${writing}`,
      );
      assert.deepStrictEqual(
        listing._tag === "permitted"
          ? {
              asOption: listing.asOption,
              atInitialization: listing.atInitialization,
              element: listing.assigned._tag === "assigned",
              tag: "permitted",
            }
          : { tag: listing._tag },
        shape.name === "unstated" || shape.name === "prohibited"
          ? { tag: shape.name }
          : {
              asOption: shape.asOption,
              atInitialization: shape.atInitialization,
              element: shape.element,
              tag: "permitted",
            },
        label,
      );
      assert.deepStrictEqual(
        features.filter(
          (other) => other !== feature && document.profile.features[other]._tag !== "unstated",
        ),
        [],
        `${label}: every other feature is unstated`,
      );
      assert.strictEqual(
        named,
        [shape.element, shape.atInitialization, shape.asOption, shape.prohibit].filter(Boolean)
          .length,
        `${label}: the writing names the feature once for its element and once for each set:\n${writing}`,
      );
      assert.isTrue(
        shape.name !== "unstated" || writing === nothing,
        `${label}: an unstated feature is written as nothing:\n${writing}`,
      );
      assert.deepStrictEqual(Result.getOrUndefined(again), document, `${label}: reads back`);
    });
  });
});
