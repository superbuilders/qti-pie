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
import { PnpDocument, PnpDocumentJson, pnpNamespace } from "#afa-pnp/model.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import type { InvalidPnpRule } from "#afa-pnp/read.ts";
import { everyClass, everyRecord, fixtures } from "#afa-pnp/test/fixtures.ts";
import { cacheProblem, extensionNamespace, validate, writeOracle } from "#afa-pnp/test/xsd.ts";
import type { Verdict } from "#afa-pnp/test/xsd.ts";
import { writePnpDocument } from "#afa-pnp/write.ts";

/**
 * The rules under which the reader may refuse a document the XSD validates: the information
 * model's multiplicities the XSD's repeating choices lose (`repeated-element`, and
 * `missing-element` for an IM [1]), IG §5.3.3 and §5.5, and the readings and limits.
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
 * Every mutant of a document: each element removed, given twice, moved first among its siblings,
 * renamed, given an extension, a `replace-access-mode-visual` first and last, stray text, an
 * undeclared attribute and an `xml:lang`; each value replaced by every probe; each attribute
 * removed and given every probe.
 *
 * @param text The document.
 * @returns The mutants' texts.
 */
const mutantsOf = (text: string): readonly string[] => {
  const document = Effect.runSync(readXml(new TextEncoder().encode(text)));
  const trees: Element[] = [];

  for (const { element, rebuild } of places(document.root)) {
    const kids = elementChildren(element);
    const isValue = kids.length === 0 && element.children.some((child) => child.kind === "text");

    if (element !== document.root) {
      trees.push(
        rebuild([]),
        rebuild([element, element]),
        rebuild([{ ...element, local: "bogus", qname: "bogus" }]),
      );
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
      trees.push(
        rebuild([
          {
            ...element,
            children: [...element.children, { cdata: false, kind: "text", value: "stray" }],
          },
        ]),
      );
    }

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

  return trees.map((root) => Result.getOrThrow(writeXmlText({ ...document, root })));
};

/**
 * Check a document's two verdicts agree as this file's laws say, and that a document the reader
 * accepts round-trips.
 *
 * @param label The document's name.
 * @param text The document.
 * @param xsd The XSD's verdict.
 * @returns The reader's verdict, for counting.
 */
const agree = (
  label: string,
  text: string,
  xsd: Verdict,
): Result.Result<PnpDocument, InvalidPnpRule> => {
  const read = verdictOf(text);

  if (Result.isSuccess(read)) {
    assert.isTrue(
      xsd.valid,
      `${label}: the reader accepts a document the XSD refuses (${xsd.valid ? "" : xsd.message}):\n${text}`,
    );
  } else {
    assert.isTrue(
      !xsd.valid || beyondTheXsd.includes(read.failure),
      `${label}: the reader refuses under ${read.failure} a document the XSD validates, and ${read.failure} is no law beyond the XSD:\n${text}`,
    );
  }

  return read;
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
      const xsd = verdicts[at] ?? { message: "no verdict", valid: false };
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
    const mutants = [...mutantsOf(everyClass), ...mutantsOf(everyRecord)];
    const verdicts = judge("mutants", mutants);
    const counts = { accepted: 0, beyond: 0, refused: 0 };

    mutants.forEach((text, at) => {
      const xsd = verdicts[at] ?? { message: "no verdict", valid: false };
      const read = agree(`mutant ${String(at)}`, text, xsd);

      if (Result.isSuccess(read)) {
        counts.accepted += 1;
      } else if (xsd.valid) {
        counts.beyond += 1;
      } else {
        counts.refused += 1;
      }
    });

    assert.isAbove(mutants.length, 3000);
    assert.isAbove(counts.accepted, 100, "the mutants include documents both accept");
    assert.isAbove(
      counts.beyond,
      10,
      "the mutants include documents only the information model refuses",
    );
    assert.isAbove(counts.refused, 1000, "the mutants include documents both refuse");
  });

  it("writes every document it accepts as valid canonical XML that reads back as the same value", () => {
    const accepted = [
      ...fixtures.map((fixture) => fixture.text),
      ...mutantsOf(everyClass),
      ...mutantsOf(everyRecord),
    ].flatMap((text) => {
      const read = verdictOf(text);

      return Result.isSuccess(read) ? [read.success] : [];
    });
    const written = accepted.map((document) => Result.getOrThrow(writePnpDocument(document)));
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
      assert.strictEqual(Result.getOrThrow(writePnpDocument(again.success)), text);

      const json = Schema.encodeSync(PnpDocumentJson)(document);

      assert.deepStrictEqual(
        Schema.decodeUnknownSync(PnpDocumentJson)(JSON.parse(JSON.stringify(json))),
        document,
      );
      assert.deepStrictEqual(Schema.decodeUnknownSync(PnpDocument)(document), document);
    });
  });
});
