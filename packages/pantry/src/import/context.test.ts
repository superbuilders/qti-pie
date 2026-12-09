/**
 * The contexts of a package's documents are fixed by the package alone (spec readings
 * `inclusion-cycles` and `fragment-placement`): a document no site names, added to a package,
 * changes no other document's context, whether or not the package's inclusions close a cycle. The
 * oracle is that invariant, over the package Neon round 3 traced (pantry-import 1): fragments `A`
 * and `B` include each other outside any interaction, and an item `C` includes `A` inside its
 * first interaction and `B` inside its second, a cycle the database refuses, whose refusal names
 * the contexts this judges.
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { contextsOf } from "#pantry/import/context.ts";
import { flatDocumentOf } from "#pantry/import/fold.ts";
import { shredGrammarOf } from "#pantry/model/composed.ts";
import { shred } from "#pantry/model/shred.ts";

/**
 * The namespaces the documents are written in.
 */
const namespaces =
  'xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:xi="http://www.w3.org/2001/XInclude"';

/**
 * A fragment that includes another outside any interaction.
 *
 * @param includes - The path it includes.
 * @returns Its text.
 */
const fragment = (includes: string): string =>
  `<div ${namespaces}><p>Fragment.</p><xi:include href="${includes}"/></div>`;

/**
 * The documents of the traced package, by path, in listing order, and an unrelated one.
 */
const traced: readonly (readonly [string, string])[] = [
  ["A.xml", fragment("B.xml")],
  ["B.xml", fragment("A.xml")],
  [
    "C.xml",
    `<qti-assessment-item ${namespaces} identifier="C" title="C" adaptive="false" time-dependent="false"><qti-item-body><qti-hottext-interaction response-identifier="R1"><div><xi:include href="A.xml"/></div></qti-hottext-interaction><qti-hottext-interaction response-identifier="R2"><div><xi:include href="B.xml"/></div></qti-hottext-interaction></qti-item-body></qti-assessment-item>`,
  ],
];

/**
 * A document no site names.
 */
const unrelated = ["D.xml", `<div ${namespaces}><p>Alone.</p></div>`] as const;

/**
 * Judge a package's documents and name each one's context.
 *
 * @param documents - The documents by path, in listing order.
 * @returns Each document's path, ancestry and interaction, as text.
 */
const contextTexts = (documents: readonly (readonly [string, string])[]) =>
  Effect.map(
    Effect.forEach(documents, ([path, text]) =>
      Effect.map(
        Effect.flatMap(readXml(new TextEncoder().encode(text)), (xml) =>
          shred(xml, shredGrammarOf(grammar)),
        ),
        (tree) => ({ ...flatDocumentOf(tree), named: true, path, tree }),
      ),
    ),
    (listed) =>
      new Map(
        contextsOf(listed).map(({ context, listed: { path }, placement }) => [
          path,
          `${placement} [${[...context.ancestry].toSorted().join(" ")}] ${Option.match(
            context.interaction,
            {
              onNone: () => "own",
              onSome: ({ nearest, nearestKind, nearestPath }) =>
                `${nearestKind} ${String(nearest)} in ${nearestPath}`,
            },
          )}`,
        ]),
      ),
  );

describe("import/context", () => {
  it.effect(
    "judges every document of a package the same whatever document no site names joins it, an inclusion cycle among them",
    () =>
      Effect.gen(function* sizeFree() {
        const alone = yield* contextTexts(traced);
        const joined = yield* contextTexts([...traced, unrelated]);

        assert.strictEqual(alone.get("A.xml")?.split(" ")[0], "targeted", "a site names A");
        assert.strictEqual(alone.get("B.xml")?.split(" ")[0], "targeted", "a site names B");
        assert.deepStrictEqual(
          new Map([...joined].filter(([path]) => path !== unrelated[0])),
          alone,
          "the unrelated document changes no other document's context",
        );
      }),
  );
});
