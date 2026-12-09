/**
 * A declaration whose identifier names nothing is still a declaration (spec reading
 * `unnamed-declaration`): its `identifier` unwritten, empty, whitespace alone or no NCName (reading
 * `ncname-names`) leaves it no name, so AL3 or its value domain refuses it alone, and nothing
 * references it by name, while its row, its values, its mapping and its map keys are read and
 * judged as any other declaration's. The import wrote no `Declaration` row for it before, so
 * "Declaration overlay"'s copy of its cardinality broke beside the value domain the law oracle
 * alone raised, and a map key past the key-text bound, a repeated key or one outside its base type
 * went unjudged on the import's rows where the oracle named "Key text bound", "Map key" or "Typed
 * attribute value"; the oracle in turn read two such declarations as one name and raised
 * "Declaration key", and judged none of the laws over a nameless declaration's type and values. No
 * row stands for a declaration or a map key now (C18): each is a view, so no law can refuse one's
 * absence.
 *
 * Oracle: a second implementation, the law oracle (`#pantry/test/oracle.ts` `judge`), against the
 * laws the import's rows break on the host (`#pantry/test/gen/genetic/judge.ts` `judgeOne`): no
 * case shows a disagreement but a class a lane's open fix owns (`known`).
 *
 * Bound: an item with one response declaration that holds a correct response and a mapping, its
 * identifier unwritten, `RESPONSE` or each text of up to three of {@link nameCharacters}, its
 * mapping's key `A` or {@link longKey}, written once or twice, under a single identifier, a single
 * integer or a record, alone or beside an outcome declaration that writes the same identifier:
 * (1 + 1 + 156) × 4 × 3 × 2 = 3,792 packages, exhausted ({@link unnamedCase}).
 */
import * as g from "@bjornpagen/grizzle";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import {
  boolean,
  characterOf,
  constant,
  element,
  oneOf,
  option,
  string,
} from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { isNcName } from "@bjornpagen/grizzle-text/regex/xml";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Option } from "effect";
import { grammar } from "#pantry/grammar/production.ts";
import { boxHolds } from "#pantry/test/box.ts";
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";
import { genomeOf } from "#pantry/test/gen/genetic/genome.ts";
import { judgeOne, recordsClassOf, shownDisagreement } from "#pantry/test/gen/genetic/judge.ts";
import type { Signature } from "#pantry/test/gen/genetic/judge.ts";
import { known } from "#pantry/test/gen/genetic/known.ts";
import { lawsOf } from "#pantry/test/oracle.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";

/**
 * The oracle's law tables over the composed grammar.
 */
const laws = lawsOf(grammar);

/**
 * The signatures of the disagreements a lane's open fix owns (`#pantry/test/gen/genetic/known.ts`),
 * which the box sets aside.
 */
const recorded: readonly Signature[] = known.map(({ signature }) => signature);

/**
 * What an identifier of the box is: none written, one that is no NCName once collapsed, or a name.
 */
type Naming = "a name" | "no NCName" | "unwritten";

/**
 * The characters an identifier of the box is written of, one of each class `xs:NCName` reads
 * apart (reading `ncname-names`): two letters, which start a name; an ASCII digit, which a name
 * holds but never starts with; `٠` (U+0660), a digit in the `Letter` tables `xs:NCName` reads, so
 * no name's first character; and a space, which collapse trims and runs together and no name
 * holds.
 */
const nameCharacters = ["a", "b", "1", "٠", " "] as const;

/**
 * Draw the identifier the declaration writes: none, `RESPONSE`, the name a response declaration
 * is given (the control), or any text of up to three of {@link nameCharacters}.
 */
const identifierCase: Gen<Option.Option<string>> = option(
  oneOf([string(characterOf(nameCharacters), { max: 3, min: 0 }), constant("RESPONSE")]),
);

/**
 * What an identifier is: none written, a name once collapsed, or no NCName once collapsed.
 *
 * @param identifier - The identifier, where it is written.
 * @returns What it is.
 */
const namingOf = (identifier: Option.Option<string>): Naming =>
  Option.match(identifier, {
    onNone: () => "unwritten",
    onSome: (value) =>
      isNcName(
        value
          .split(" ")
          .filter((piece) => piece !== "")
          .join(" "),
      )
        ? "a name"
        : "no NCName",
  });

/**
 * The start tag's text of an identifier: none where it is unwritten.
 *
 * @param identifier - The identifier, where it is written.
 * @returns Its attribute.
 */
const attributeOf = (identifier: Option.Option<string>): string =>
  Option.match(identifier, { onNone: () => "", onSome: (value) => ` identifier="${value}"` });

/**
 * A map key one byte past what a B-tree entry holds of a text as itself, grizzle's `keyTextBytes`
 * beside no other field, so no key could hold it as itself. A map key is a `matchedText`, which no
 * key holds, bounded only by PostgreSQL's regex limit (`matchedTextBytes`, a quarter of a
 * gigabyte), which no drawn key approaches, so the import admits it.
 */
const longKey = "q".repeat(g.keyTextBytes([]) + 1);

/**
 * The typings a mapping's declaration takes, each with what the law oracle judges of a mapping of
 * the key `A` under it: a single identifier, lawful; a single integer, which `A` is outside
 * ("Typed attribute value", beside its correct response's "Typed value"); and a record, which no
 * mapping takes ("MappableBaseType").
 */
const typings = [
  { name: "a single identifier", typing: ' cardinality="single" base-type="identifier"' },
  { name: "a single integer", typing: ' cardinality="single" base-type="integer"' },
  { name: "a record", typing: ' cardinality="record"' },
] as const;

/**
 * A mapping of the box: its keys, its name, and its declaration's cardinality and base type.
 */
interface Mapping {
  readonly keys: readonly string[];
  readonly name: string;
  readonly typing: string;
}

/**
 * Draw a mapping: its key `A`, or {@link longKey}, past every B-tree entry and lawful too; written
 * once, or twice, lawful too (spec reading `string-map-key-case`); under one of {@link typings}.
 */
const mappingCase: Gen<Mapping> = (source) => {
  const long = source.draw(boolean);
  const twice = source.draw(boolean);
  const { name, typing } = source.draw(element(typings));
  const key = long ? longKey : "A";

  return {
    keys: twice ? [key, key] : [key],
    name: `${long ? "a key past every B-tree entry" : "the key A"} ${twice ? "twice" : "once"} under ${name}`,
    typing,
  };
};

/**
 * One case: an identifier, a mapping, and whether an outcome declaration writes the identifier
 * too.
 */
interface Case {
  readonly identifier: Option.Option<string>;
  readonly mapping: Mapping;
  readonly twin: boolean;
}

/**
 * Draw a case: an identifier, a mapping, and whether an outcome declaration writes the identifier
 * too.
 */
const unnamedCase: Gen<Case> = (source) => ({
  identifier: source.draw(identifierCase),
  mapping: source.draw(mappingCase),
  twin: source.draw(boolean),
});

/**
 * How many cases {@link unnamedCase} draws: each identifier (none, `RESPONSE` and every text of
 * up to three characters), each mapping (two keys, once or twice, under three typings), alone or
 * beside its twin.
 */
const UNNAMED_CASES = (1 + 1 + (1 + 5 + 5 ** 2 + 5 ** 3)) * (2 * 2 * 3) * 2;

/**
 * Name a case.
 *
 * @param held - The case.
 * @returns Its name.
 */
const nameOf = ({ identifier, mapping, twin }: Case): string =>
  `${attributeOf(identifier) || "no identifier"} ${mapping.name}${twin ? " beside its twin" : ""}`;

/**
 * Write a case's package: its item and the manifest that lists it.
 *
 * @param drawn - The case.
 * @returns Its entries.
 */
const packageOf = ({ identifier: written, mapping, twin }: Case): PackageEntries => {
  const identifier = { attribute: attributeOf(written) };
  const entries = mapping.keys
    .map((key) => `<qti-map-entry map-key="${key}" mapped-value="1"/>`)
    .join("");
  const outcome = twin
    ? `<qti-outcome-declaration${identifier.attribute} cardinality="single" base-type="float"/>`
    : "";
  const item = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" title="t" adaptive="false" time-dependent="false"><qti-response-declaration${identifier.attribute}${mapping.typing}><qti-correct-response><qti-value${mapping.typing.includes("record") ? ' field-identifier="f" base-type="identifier"' : ""}>A</qti-value></qti-correct-response><qti-mapping default-value="0">${entries}</qti-mapping></qti-response-declaration>${outcome}</qti-assessment-item>`;
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schemaversion>3.0.1</schemaversion></metadata><resources><resource identifier="R" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/></resource></resources></manifest>`;

  return new Map([
    ["imsmanifest.xml", new TextEncoder().encode(manifest)],
    ["item.xml", new TextEncoder().encode(item)],
  ]);
};

layer(NodeServices.layer, { excludeTestServices: true })(
  "a declaration whose identifier names nothing",
  (it) => {
    it.effect(
      "keeps its row, its mapping and its map keys, and is judged alike on the import's rows and in the law oracle",
      (ctx) =>
        searched(
          ctx,
          Effect.gen(function* unnamedDeclarationRuns() {
            const directory = yield* scratchDirectory("unnamed-declarations-");
            const bench = { directory, grammar, laws };
            yield* boxHolds(unnamedCase, UNNAMED_CASES);
            let index = 0;

            return yield* exhaust(
              {
                box: "an item's response declaration with a correct response and a mapping, its identifier unwritten, RESPONSE or any text of up to three of a, b, 1, U+0660 and a space, its mapping's key A or one past every B-tree entry, once or twice, under a single identifier, a single integer or a record, alone or beside an outcome of its identifier",
                caseHang: Duration.minutes(5),
                coverage: requiredInSpace<Naming | "beside its twin">([
                  "a name",
                  "beside its twin",
                  "no NCName",
                  "unwritten",
                ]),
                generator: unnamedCase,
                literal: nameOf,
                oracle: {
                  kind: "second-implementation",
                  name: "the law oracle against the laws the import's rows break on the host",
                },
                suite: "pantry/unnamed-declarations",
              },
              (held: Case, c) =>
                Effect.gen(function* unnamedDeclarationCase() {
                  c.note(namingOf(held.identifier));
                  if (held.twin) {
                    c.note("beside its twin");
                  }

                  index += 1;
                  const judged = yield* judgeOne(yield* genomeOf(packageOf(held)), bench, index);

                  assert.deepStrictEqual(
                    judged.disagreements
                      .filter((disagreement) => !recordsClassOf(recorded, disagreement))
                      .map(shownDisagreement),
                    [],
                    `${nameOf(held)}: the oracle ${judged.summary.oracle}; the import ${judged.summary.import}`,
                  );
                }),
            );
          }).pipe(Effect.scoped),
        ),
    );
  },
);
