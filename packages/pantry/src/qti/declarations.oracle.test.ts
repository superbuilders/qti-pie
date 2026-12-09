/**
 * The O2 overlays' free tests: the reserved names are the specification's, and each base type's
 * pattern admits exactly the lexical forms the specification gives it.
 *
 * The views read the scale from the attributes where they stand (`#pantry/qti/names.ts`).
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { regex } from "arkregex";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { word } from "@bjornpagen/testing/dictionary";
import { array, boolean, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect } from "effect";
import { patternFlags } from "#pantry/grammar/domains.ts";
import { BaseType, BuiltIn, BuiltInVariable, ValueDomainOf } from "#pantry/grammar/install.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { readProgram } from "#pantry/import/program.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import {
  contextVariable,
  itemSessionVariables,
  sessionVariables,
} from "#pantry/qti/declarations.ts";
import {
  booleanValuePattern,
  domainValues,
  pairValuePattern,
  pointValuePattern,
  unjudgedBaseTypes,
} from "#pantry/qti/expression-types.ts";
import { sessionVariableNames } from "#pantry/qti/declarations.dictionary.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { declarationQueryLawsOf } from "#pantry/test/declaration-queries.ts";
import { everyRelationPackage, scopedPackage } from "#pantry/test/gen/every-relation.ts";
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";
import { previewRowsOf, judge as judgeHost, judgedLaws } from "#pantry/test/host-judge.ts";
import { lawNamesOf } from "#pantry/test/host-law-names.ts";
import { judge as judgeOracle, lawsOf } from "#pantry/test/oracle.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { searchWidth } from "#pantry/test/settings.ts";

/**
 * The separators a spelling of the alias box joins a name's words with: none, as the information
 * model writes them, and the underscore and the hyphen an author might.
 */
const ALIAS_SEPARATORS = ["", "_", "-"] as const;

/**
 * The cases a spelling of the alias box writes one of a name's words in.
 */
const ALIAS_CASES = ["lower", "capitalized", "upper"] as const;

/**
 * A word of a name in one of {@link ALIAS_CASES}.
 *
 * @param part - The word, in small letters.
 * @param letterCase - The case.
 * @returns The word in that case.
 */
const cased = (part: string, letterCase: (typeof ALIAS_CASES)[number]): string => {
  switch (letterCase) {
    case "lower": {
      return part;
    }
    case "capitalized": {
      return `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`;
    }
    case "upper": {
      return part.toUpperCase();
    }
  }
};

/**
 * A spelling of the alias box: a built-in session variable's name and one way to write its words.
 */
interface AliasCase {
  readonly name: string;
  readonly spelling: string;
}

/**
 * Draw a spelling of the alias box: one of {@link sessionVariableNames}, its words (split before
 * each capital, as the information model writes them in camel case) each in one of
 * {@link ALIAS_CASES}, joined by one of {@link ALIAS_SEPARATORS}, which a one-word name has no
 * place for.
 */
const aliasCase: Gen<AliasCase> = (source) => {
  const name = source.draw(word(sessionVariableNames));
  const words = name.split(regex("(?=[A-Z])", "u")).map((part) => part.toLowerCase());
  const separator = words.length > 1 ? source.draw(element(ALIAS_SEPARATORS)) : "";
  const spelling = words
    .map((part) => cased(part, source.draw(element(ALIAS_CASES))))
    .join(separator);

  return { name, spelling };
};

/**
 * How many spellings {@link aliasCase} draws: completionStatus and numAttempts each 3 separators by
 * 3 cases of each of two words, duration 3 cases of its one.
 */
const ALIAS_CASE_COUNT = 2 * 3 * 3 * 3 + 3;

describe("qti/declarations.ts, reserved names", () => {
  it("reserves exactly the built-in session variables, spelled exactly with no alias (spec reading `completion-status-name`)", () => {
    assert.sameMembers(
      [...sessionVariables],
      [...sessionVariableNames],
      'the information model\'s tables 4.5.1, 5.115.1 and 5.151.1: "They are completionStatus, numAttempts and duration"',
    );
    assert.sameMembers(
      [...BuiltIn.handles],
      [...sessionVariables, contextVariable.identifier],
      "every built-in is a session variable or the context variable",
    );
    assert.deepStrictEqual(
      BuiltInVariable.rows.find(({ variable }) => variable === contextVariable.identifier)
        ?.declaration,
      contextVariable.kind,
      "§2.2.2.1's one built-in context variable, QTI_CONTEXT, which may be declared as the record it is",
    );
  });

  it.effect(
    `reserves a built-in session variable's name in its one spelling, and no other spelling of its words: ${String(ALIAS_CASE_COUNT)} spellings`,
    (ctx) =>
      Effect.andThen(
        boxHolds(aliasCase, ALIAS_CASE_COUNT),
        searched(
          ctx,
          exhaust(
            {
              box: "every spelling of completionStatus, duration and numAttempts with each word in small letters, capitalized or capitals, joined by nothing, an underscore or a hyphen",
              caseHang: Duration.seconds(10),
              concurrency: searchWidth,
              coverage: requiredInSpace<"reserved" | "ordinary">(["reserved", "ordinary"]),
              generator: aliasCase,
              literal: ({ name, spelling }) => `${name} ${JSON.stringify(spelling)}`,
              oracle: {
                kind: "specification",
                name: "spec reading `completion-status-name`: the built-in session variable is the information model's name, spelled exactly, and adds no alias, so every other spelling names an ordinary variable",
              },
              suite: "qti/declarations-session-aliases",
            },
            ({ name, spelling }, c) =>
              Effect.sync(() => {
                const reserved = spelling === name;
                c.note(reserved ? "reserved" : "ordinary");

                assert.strictEqual(
                  sessionVariables.some((variable) => variable === spelling),
                  reserved,
                  `${spelling}: a session variable`,
                );
                assert.strictEqual(
                  BuiltIn.handles.some((handle) => handle === spelling),
                  reserved,
                  `${spelling}: a built-in`,
                );
              }),
          ),
        ),
      ),
  );
});

/**
 * The base types `Typed_value` judges by a pattern: every handle but those every text is a value
 * of, and `uri`, whose pattern is spec reading `anyuri-lexical`'s (`value domain`'s, Q5.05),
 * checked apart.
 */
const judgedBaseTypes = BaseType.handles.filter(
  (handle) => !unjudgedBaseTypes.some((unjudged) => unjudged === handle) && handle !== "uri",
);

/**
 * The pattern `Typed_value` reads a base type's text by, as a JavaScript host reads it
 * (`patternFlags`): its domain's `ValueDomainOf` pattern, or its own.
 *
 * @param baseType - The base type.
 * @returns The pattern.
 */
const patternOf = (baseType: string): RegExp => {
  const domain = domainValues.find(({ baseTypes }) =>
    baseTypes.some((handle) => handle === baseType),
  )?.domain;
  const pattern =
    domain === undefined
      ? new Map<string, string>([
          ["boolean", booleanValuePattern],
          ["directedPair", pairValuePattern],
          ["pair", pairValuePattern],
          ["point", pointValuePattern],
        ]).get(baseType)
      : ValueDomainOf.rows.find((row) => row.domain === domain)?.pattern;
  assert.isDefined(pattern, `${baseType} has a pattern`);

  return regex.as(pattern, patternFlags);
};

/**
 * The texts of the typed-value box, each with the base types it is a value of, constructed from the
 * specification rather than read off a pattern: reading `typed-value-whitespace`'s outer
 * whitespace, reading `boolean-lexical`'s booleans, reading `integer-unbounded`'s unbounded
 * integers, `xs:double`'s forms for float and duration (XML Schema 1.0 writes no `+INF`), NCNames
 * for identifiers (`true`, `INF` and `NaN` among them), and the pairs and points of §8.13; then
 * texts no base type of the box admits.
 */
const texts: readonly { readonly text: string; readonly values: readonly string[] }[] = [
  { text: "true", values: ["boolean", "identifier"] },
  { text: " false\n", values: ["boolean", "identifier"] },
  { text: "1", values: ["boolean", "integer", "float", "duration"] },
  { text: " 0\n", values: ["boolean", "integer", "float", "duration"] },
  { text: "\t-12 ", values: ["integer", "float", "duration"] },
  { text: "+7", values: ["integer", "float", "duration"] },
  { text: "123456789012345678901234567890", values: ["integer", "float", "duration"] },
  { text: "1.5", values: ["float", "duration"] },
  { text: "-.5e-3", values: ["float", "duration"] },
  { text: "INF", values: ["float", "duration", "identifier"] },
  { text: " NaN ", values: ["float", "duration", "identifier"] },
  { text: "A", values: ["identifier"] },
  { text: " _a.b-c ", values: ["identifier"] },
  { text: "x y", values: ["pair", "directedPair"] },
  { text: "A\tB", values: ["pair", "directedPair"] },
  { text: "10 20", values: ["point"] },
  { text: " -1\t+2 ", values: ["point"] },
  { text: "", values: [] },
  { text: "1  2", values: [] },
  { text: "TRUE", values: ["identifier"] },
  { text: "0x1F", values: [] },
  { text: "1a", values: [] },
  { text: "a b c", values: [] },
  { text: "1.5.2", values: [] },
  { text: "+INF", values: [] },
];

/**
 * One case of the typed-value box: a judged base type and a text.
 */
interface TypedCase {
  readonly baseType: string;
  readonly text: string;
  readonly values: readonly string[];
}

/**
 * Every (base type, text) of the box.
 */
const typedCases = ((): readonly [TypedCase, ...TypedCase[]] => {
  const cases = judgedBaseTypes.flatMap((baseType) =>
    texts.map(({ text, values }): TypedCase => ({ baseType, text, values })),
  );

  return Arr.isReadonlyArrayNonEmpty(cases) ? cases : assert.fail("the typed-value box is empty");
})();

/**
 * A situation the box must reach: an admitted and a refused text, and the texts that tell reading
 * `boolean-lexical`, `xs:boolean`'s four literals, and reading `integer-unbounded` apart from
 * `true`/`false` alone and a bounded integer.
 */
type TypedSituation = "admitted" | "refused" | "boolean 1 admitted" | "long integer admitted";

/**
 * The path segments of the uri box, each a run of RFC 2396's `pchar`: an unreserved letter, an
 * escape, and unreserved letters around a mark.
 */
const URI_SEGMENTS = ["a", "%41", "b.xml"] as const;

/**
 * The forms of the uri box's reference before its query, by RFC 2396's Appendix A: `net_path`
 * (`//` authority, then an `abs_path` or none) and `abs_path` in an `absoluteURI`'s `hier_part`
 * or a `relativeURI`, a `rel_path` (a `rel_segment`, which holds no colon, then an `abs_path` or
 * none) in a `relativeURI`, and an `opaque_part` in an `absoluteURI`.
 */
const URI_FORMS = ["net", "absolute", "relative", "opaque"] as const;

/**
 * The queries of the uri box: none, a letter and an escape, each a run of `uric`.
 */
const URI_QUERIES = ["", "?b", "?%3D"] as const;

/**
 * The fragments of the uri box: none, and a letter.
 */
const URI_FRAGMENTS = ["", "#c"] as const;

/**
 * The outer whitespace of the uri box: none, a space each side, and a tab before a line feed after,
 * which xs:anyURI's `collapse` strips (reading `typed-value-whitespace`).
 */
const URI_SPACES = [
  ["", ""],
  [" ", " "],
  ["\t", "\n"],
] as const;

/**
 * The endings of the uri box: none, and a percent sign that no two hex digits follow, which
 * RFC 2396 writes only as `escaped` (section 2.4.1).
 */
const URI_BREAKS = ["", "%zz", "%4", "%"] as const;

/**
 * A text of the uri box, and whether its ending breaks an escape.
 */
interface UriCase {
  readonly broken: boolean;
  readonly text: string;
}

/**
 * Draw an `abs_path` of the uri box: `/` then up to two segments.
 */
const absolutePath: Gen<string> = (source) =>
  `/${source.draw(array(element(URI_SEGMENTS), { max: 2, min: 0 })).join("/")}`;

/**
 * Draw a reference of the uri box before its query, in one of {@link URI_FORMS}: a net path, with
 * an absolute path or none, or an absolute path, each under the scheme `http` or none; a relative
 * path, which has none; or an opaque part under the scheme `urn`.
 */
const uriBody: Gen<string> = (source) => {
  const form = source.draw(element(URI_FORMS));
  switch (form) {
    case "net": {
      const scheme = source.draw(element(["", "http:"] as const));
      const path = source.draw(boolean) ? source.draw(absolutePath) : "";

      return `${scheme}//example.com${path}`;
    }
    case "absolute": {
      return `${source.draw(element(["", "http:"] as const))}${source.draw(absolutePath)}`;
    }
    case "relative": {
      const first = source.draw(element(URI_SEGMENTS));
      const rest = source.draw(array(element(URI_SEGMENTS), { max: 1, min: 0 }));

      return [first, ...rest].join("/");
    }
    case "opaque": {
      return `urn:${source.draw(element(["x:y", "%41"] as const))}`;
    }
  }
};

/**
 * Draw a text of the uri box: a reference ({@link uriBody}), its query and fragment, its outer
 * whitespace, and one of {@link URI_BREAKS} at its end before that whitespace.
 */
const uriCase: Gen<UriCase> = (source) => {
  const body = source.draw(uriBody);
  const query = source.draw(element(URI_QUERIES));
  const fragment = source.draw(element(URI_FRAGMENTS));
  const [before, after] = source.draw(element(URI_SPACES));
  const ending = source.draw(element(URI_BREAKS));

  return { broken: ending !== "", text: `${before}${body}${query}${fragment}${ending}${after}` };
};

/**
 * How many texts {@link uriCase} draws: 68 references before their query (a net path 2 schemes by
 * no path or an `abs_path` of up to two of three segments, 1 + 13; an absolute path 2 by 13; a
 * relative path 3 by 4; an opaque part 2), by 3 queries, 2 fragments, 3 whitespaces and 4 endings.
 */
const URI_CASE_COUNT = (2 * 14 + 2 * 13 + 3 * 4 + 2) * 3 * 2 * 3 * 4;

describe("qti/declarations.ts, typed values", () => {
  it.effect(
    "admits a value's text exactly when the specification gives it as a lexical form of its base type",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every judged base type but uri (8) against 25 constructed texts, 200 cases",
            caseHang: Duration.seconds(10),
            concurrency: searchWidth,
            coverage: requiredInSpace<TypedSituation>([
              "admitted",
              "refused",
              "boolean 1 admitted",
              "long integer admitted",
            ]),
            generator: element<TypedCase>(typedCases),
            literal: ({ baseType, text }: TypedCase) => `${baseType} ${JSON.stringify(text)}`,
            oracle: {
              kind: "specification",
              name: "each text's base types, constructed from readings `typed-value-whitespace`, `boolean-lexical` and `integer-unbounded`, xs:double's lexical space and §8.13's pairs and points, against the pattern Typed_value reads for the base type, read by a JavaScript host",
            },
            suite: "qti/declarations-typed-value",
          },
          ({ baseType, text, values }: TypedCase, c) =>
            Effect.sync(() => {
              const expected = values.includes(baseType);
              const admitted = patternOf(baseType).test(text);
              c.note(admitted ? "admitted" : "refused");
              if (baseType === "boolean" && text === "1" && admitted) {
                c.note("boolean 1 admitted");
              }

              if (baseType === "integer" && text.length > 19 && admitted) {
                c.note("long integer admitted");
              }

              assert.strictEqual(admitted, expected, `${baseType} ${JSON.stringify(text)}`);
            }),
        ),
      ),
  );

  it.effect(
    `admits every URI reference RFC 2396 derives and refuses one whose percent sign is no escape, by xs:anyURI's pattern, spec reading \`anyuri-lexical\`'s: ${String(URI_CASE_COUNT)} texts`,
    (ctx) =>
      Effect.andThen(
        boxHolds(uriCase, URI_CASE_COUNT),
        searched(
          ctx,
          exhaust(
            {
              box: "every reference of a net path, an absolute path (each with and without a scheme), a relative path or an opaque part over the segments a, %41 and b.xml, with no query, ?b or ?%3D and no fragment or #c, bare or in outer whitespace, then whole or ending in %zz, %4 or %",
              caseHang: Duration.seconds(10),
              concurrency: searchWidth,
              coverage: requiredInSpace<"admitted" | "refused">(["admitted", "refused"]),
              generator: uriCase,
              literal: ({ text }) => JSON.stringify(text),
              oracle: {
                kind: "specification",
                name: "RFC 2396's Appendix A by way of reading `anyuri-lexical`: every text the box derives from URI-reference's productions is a value once its outer whitespace collapses (reading `typed-value-whitespace`), and a percent sign stands in no production but escaped, % hex hex (section 2.4.1), so a text holding one that no two hex digits follow is none",
              },
              suite: "qti/declarations-uri",
            },
            ({ broken, text }, c) =>
              Effect.sync(() => {
                const admitted = patternOf("uri").test(text);
                c.note(admitted ? "admitted" : "refused");

                assert.strictEqual(admitted, !broken, JSON.stringify(text));
              }),
          ),
        ),
      ),
  );
});

/**
 * The QTI 3.0 namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * Write an XML document: its declaration, then its text.
 *
 * @param text - The document's root element.
 * @returns The document's bytes.
 */
const xml = (text: string): Uint8Array =>
  new TextEncoder().encode(`<?xml version="1.0" encoding="UTF-8"?>\n${text}\n`);

/**
 * Write a manifest resource of one document.
 *
 * @param path - The document's path.
 * @param type - Its resource type.
 * @param at - Its position, which numbers its identifier.
 * @returns The resource element.
 */
const resource = (path: string, type: string, at: number): string =>
  `<resource identifier="R${String(at)}" type="${type}" href="${path}"><file href="${path}"/></resource>`;

/**
 * Write a package of one item that declares one outcome `identifier`, and the manifest that lists
 * it.
 *
 * @param identifier - The declared name.
 * @returns The package's entries.
 */
const declaringPackage = (identifier: string): PackageEntries =>
  new Map([
    [
      "imsmanifest.xml",
      xml(
        `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${resource("item.xml", "imsqti_item_xmlv3p0", 0)}</resources></manifest>`,
      ),
    ],
    [
      "item.xml",
      xml(
        `<qti-assessment-item xmlns="${asi}" identifier="item" title="Item" adaptive="false" time-dependent="false"><qti-outcome-declaration identifier="${identifier}" cardinality="single" base-type="integer"/><qti-item-body><p>An item.</p></qti-item-body></qti-assessment-item>`,
      ),
    ],
  ]);

/**
 * Every law the host judges, read once.
 */
const hostLaws = judgedLaws(Qti);

describe("qti/declarations.ts, Declaration not reserved", () => {
  it("reserves an item's three session variables (reading `test-reserved-names`)", () => {
    assert.sameMembers(
      [...itemSessionVariables],
      ["completionStatus", "duration", "numAttempts"],
      "§2.2.2 by hand: an item's built-ins are numAttempts, duration and completionStatus",
    );
  });

  it.effect(
    "refuses an item's declaration of a session variable, the oracle and the import's rows alike",
    () =>
      Effect.gen(function* byParent() {
        const oracleLaws = lawsOf(grammar);
        /**
         * An item by each of the three session variables, 3 packages, each refused as the
         * specification's table by hand says, by the law oracle and by the schema's laws over the
         * import's rows side by side.
         */
        const cases = sessionVariables.map((identifier) => ({ identifier, refused: true }));

        for (const drawn of cases) {
          yield* Effect.scoped(
            Effect.gen(function* oneCase() {
              const dir = yield* scopedPackage(declaringPackage(drawn.identifier));
              const judgment = yield* judgeOracle(
                yield* readEntries(PackageLocation.Directory({ path: dir })),
                grammar,
                oracleLaws,
              );
              assert.strictEqual(judgment._tag, "Judged", JSON.stringify(drawn));

              const oracle = new Set<string>(
                judgment._tag === "Judged" ? judgment.breaches.map(({ law }) => law) : [],
              );
              const rows = previewRowsOf(
                (yield* readProgram(PackageLocation.Directory({ path: dir }), nameOf(dir))).inputs,
              );
              /**
               * The host judges the stored laws, and the declaration overlays' rules over a query,
               * "Declaration not reserved" among them, are the database's alone, restated here.
               */
              const broken = new Set([
                ...lawNamesOf(judgeHost(rows, hostLaws).broken),
                ...declarationQueryLawsOf(rows),
              ]);

              assert.strictEqual(
                oracle.has("Declaration not reserved"),
                drawn.refused,
                JSON.stringify(drawn),
              );
              assert.strictEqual(
                broken.has("Declaration not reserved"),
                drawn.refused,
                JSON.stringify(drawn),
              );
              assertThat(
                [...broken],
                multisetOf([...oracle]),
                `${JSON.stringify(drawn)}: the import's rows and the oracle break one set`,
              );
            }),
          );
        }
      }).pipe(Effect.provide(NodeServices.layer)),
  );

  it.effect(
    "refuses a test's declaration of duration alone of the session variables, the oracle and the import's rows alike (reading `test-reserved-names`)",
    () =>
      Effect.gen(function* byTest() {
        const oracleLaws = lawsOf(grammar);
        const declared =
          '<qti-outcome-declaration identifier="TOTAL" cardinality="single" base-type="float"/>';
        /**
         * The every-relation package's test declaring each of the three session variables beside
         * its own outcome, 3 packages: reading `test-reserved-names`, by hand, reserves `duration`
         * alone in a test.
         */
        const cases = sessionVariables.map((identifier) => ({
          identifier,
          refused: identifier === "duration",
        }));

        for (const drawn of cases) {
          yield* Effect.scoped(
            Effect.gen(function* oneCase() {
              const base = everyRelationPackage({ choices: 2, hotspots: 1, hottexts: 1 });
              const text = new TextDecoder().decode(base.get("assembly.xml"));
              assert.lengthOf(text.split(declared), 2, "the test's own declaration");
              const dir = yield* scopedPackage(
                new Map([
                  ...base,
                  [
                    "assembly.xml",
                    new TextEncoder().encode(
                      text.replace(
                        declared,
                        `${declared}<qti-outcome-declaration identifier="${drawn.identifier}" cardinality="single" base-type="integer"/>`,
                      ),
                    ),
                  ],
                ]),
              );
              const judgment = yield* judgeOracle(
                yield* readEntries(PackageLocation.Directory({ path: dir })),
                grammar,
                oracleLaws,
              );
              assert.strictEqual(judgment._tag, "Judged", JSON.stringify(drawn));

              const oracle =
                judgment._tag === "Judged" &&
                judgment.breaches.some(({ law }) => law === "Declaration not reserved");
              const rows = previewRowsOf(
                (yield* readProgram(PackageLocation.Directory({ path: dir }), nameOf(dir))).inputs,
              );

              assert.strictEqual(oracle, drawn.refused, `${JSON.stringify(drawn)}: the law oracle`);
              assert.strictEqual(
                declarationQueryLawsOf(rows).includes("Declaration not reserved"),
                drawn.refused,
                `${JSON.stringify(drawn)}: the declaration queries over the import's rows`,
              );
            }),
          );
        }
      }).pipe(Effect.provide(NodeServices.layer)),
  );
});
