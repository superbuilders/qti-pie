/**
 * Inclusion cycles through `rtest01`'s fragment, judged by the law oracle, by the keys the import's
 * rows break (`key-breaches.ts`), and by every law the host judges over those rows
 * (`host-judge.ts`): a cycle is refused by "Inclusion cycle" alone, since the import cuts it where
 * it closes and no instance repeats a document, whose placements would break the assembly's keys (a
 * binding per response, a hottext per identifier) before the cycle's law. A cycle no item places,
 * and a fragment only that cycle places, are in no assembly at all, which the containment of every
 * `AssembledDocument` into the query `InstanceDocument` refuses under the same law (spec readings
 * `inclusion-cycles` and `fragment-placement`), a rule over a query that the database alone
 * judges.
 *
 * Oracle: the inclusion graph as each case writes it, a cycle or none, so no expected verdict is
 * computed by the import's walk or the oracle's.
 */
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, FileSystem, Formatter, Option } from "effect";
import { readProgram } from "#pantry/import/program.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import type { PackageFile } from "#pantry/package/read.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { cyclePackageOf, cycles, includerCounts, tails } from "#pantry/test/inclusion-cycles.ts";
import type { CycleCase } from "#pantry/test/inclusion-cycles.ts";
import { materialize } from "#pantry/test/fixtures.ts";
import { previewRowsOf, judge as judgeRows, judgedLaws } from "#pantry/test/host-judge.ts";
import { keyBreachesOf } from "#pantry/test/key-breaches.ts";
import { judge } from "#pantry/test/oracle.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";
import { lawNameOf } from "#pantry/import/refusal.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { laws } from "#pantry/test/installed-laws.ts";
import { nameOf } from "#pantry/test/package-name.ts";

/**
 * Every law the host judges, read once.
 */
const hostLaws = judgedLaws(Qti);

/**
 * Every case of the box: each cycle by each count of set items that include the fragment, with
 * and without the tail.
 */
const cycleCases: Gen<CycleCase> = (source) => ({
  cycle: source.draw(element(cycles)),
  includers: source.draw(element(includerCounts)),
  tail: source.draw(element(tails)),
});

/**
 * A situation the box must reach.
 */
type CycleSituation =
  | "no cycle"
  | "the fragment includes itself"
  | "the fragment and a text fragment include each other"
  | "three items place the cycle"
  | "no item places the cycle"
  | "a fragment hangs off the cycle";

/**
 * The situation each cycle reaches.
 */
const situationOf: Readonly<Record<CycleCase["cycle"], CycleSituation>> = {
  none: "no cycle",
  pair: "the fragment and a text fragment include each other",
  self: "the fragment includes itself",
};

/**
 * Read a case's package through the import's reader, its files written to a scratch folder: the
 * keys its rows break, each as its law and relation name it; the laws the host judges its rows to
 * break, by name, beside each one's identity; and the documents no assembly places.
 *
 * @param files - The case's entries.
 * @returns The keys, the laws and the documents.
 */
const rowsOfCase = (files: readonly PackageFile[]) =>
  Effect.scoped(
    Effect.gen(function* readCase() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* scratchDirectory("inclusion-cycles-");
      for (const file of files) {
        yield* fs.makeDirectory(path.dirname(`${dir}/${file.path}`), { recursive: true });
        yield* fs.writeFile(`${dir}/${file.path}`, file.bytes);
      }

      const program = yield* readProgram(PackageLocation.Directory({ path: dir }), nameOf(dir));
      const rows = previewRowsOf(program.inputs);
      const { broken } = judgeRows(rows, hostLaws);
      const placed = new Set(rows.Instance.map(({ document }) => document));

      return {
        keys: keyBreachesOf(program.inputs).map(
          ({ fields, law, relation }) => `${law}: ${relation}(${fields.join(", ")})`,
        ),
        laws: broken.map(({ law }) => Formatter.format(law)),
        rules: [...new Set(broken.flatMap(({ law }) => Option.toArray(lawNameOf(law))))],
        unplaced: rows.AssembledDocument.flatMap(({ path: entry }) =>
          placed.has(entry) ? [] : [entry],
        ),
      };
    }),
  );

layer(NodeServices.layer, { excludeTestServices: true })(
  "an inclusion cycle, refused by its own law alone",
  (it) => {
    it.effect(
      "breaks Inclusion cycle alone, and no key, exactly where the fragments include a document on their chain, whether or not an item places it",
      (ctx) =>
        Effect.gen(function* cycleBox() {
          const base = yield* readEntries(
            PackageLocation.Directory({ path: yield* materialize("rtest01") }),
          );

          return yield* searched(
            ctx,
            exhaust(
              {
                /**
                 * No cycle, a self-inclusion and a two-fragment cycle, each placed by none to three
                 * set items, each with and without a tail fragment the fragment alone includes: 24
                 * packages of `rtest01`.
                 */
                box: "rtest01 with no cycle, its fragment including itself, or it and a text fragment including each other, placed by 0 to 3 set items, with and without a tail fragment",
                caseHang: Duration.seconds(30),
                coverage: requiredInSpace<CycleSituation>([
                  "no cycle",
                  "the fragment includes itself",
                  "the fragment and a text fragment include each other",
                  "three items place the cycle",
                  "no item places the cycle",
                  "a fragment hangs off the cycle",
                ]),
                generator: cycleCases,
                literal: (drawn) => JSON.stringify(drawn),
                /**
                 * The case's inclusion graph.
                 */
                oracle: {
                  kind: "specification",
                  name: "XInclude 1.0 §4.5 (an inclusion loop is a fatal error) and spec reading `inclusion-cycles`, over the case's inclusion graph",
                },
                suite: "test/inclusion-cycles",
              },
              (drawn: CycleCase, c) =>
                Effect.gen(function* cycleCase() {
                  const cyclic = drawn.cycle !== "none";
                  c.note(situationOf[drawn.cycle]);
                  if (cyclic && drawn.includers === 3) {
                    c.note("three items place the cycle");
                  }

                  if (cyclic && drawn.includers === 0) {
                    c.note("no item places the cycle");
                  }

                  if (cyclic && drawn.tail) {
                    c.note("a fragment hangs off the cycle");
                  }

                  const files = cyclePackageOf(base, drawn);
                  const judgment = yield* judge(files, grammar, laws);

                  assert.deepStrictEqual(
                    judgment._tag === "Judged"
                      ? [...new Set(judgment.breaches.map(({ law }) => law))]
                      : judgment,
                    cyclic ? ["Inclusion cycle"] : [],
                    `${JSON.stringify(drawn)}: the oracle's breaches`,
                  );

                  const read = yield* rowsOfCase(files);
                  /**
                   * A cycle no item places is in no assembly, which the rule over the query
                   * `InstanceDocument` refuses, and the database alone judges a rule over a query:
                   * the host restates it as the documents no assembly places. A cycle an item
                   * places breaks the instance tree's count, which the host judges.
                   */
                  const unplacedCycle = cyclic && drawn.includers === 0;
                  assert.deepStrictEqual(
                    read.keys,
                    [],
                    `${JSON.stringify(drawn)}: the keys the import's rows break`,
                  );
                  assert.deepStrictEqual(
                    read.rules,
                    cyclic && !unplacedCycle ? ["Inclusion cycle"] : [],
                    `${JSON.stringify(drawn)}: the laws the import's rows break, ${read.laws.join("; ") || "none"}; documents no assembly places: ${read.unplaced.join(", ") || "none"}`,
                  );
                  assert.strictEqual(
                    read.unplaced.length > 0,
                    unplacedCycle,
                    `${JSON.stringify(drawn)}: documents no assembly places: ${read.unplaced.join(", ") || "none"}`,
                  );
                }).pipe(Effect.provide(NodeServices.layer)),
            ),
          );
        }),
    );

    /**
     * Oracle: XML Schema 1.0 Part 2 §3.3.8, an `xs:ID` is an NCName, which `1x` is not, over the
     * tail fragment, which only the fragment includes, in a cycle no item places: no root places
     * the tail, so it stands as a document of its own, and its value is judged where it is
     * written.
     */
    const unplacedTail = Effect.gen(function* unplacedTail() {
      const base = yield* readEntries(
        PackageLocation.Directory({ path: yield* materialize("rtest01") }),
      );
      const tail = "rtest01/rtest01-tail.xml";
      const files = cyclePackageOf(base, { cycle: "pair", includers: 0, tail: true }).map((file) =>
        file.path === tail
          ? {
              ...file,
              bytes: new TextEncoder().encode(
                new TextDecoder()
                  .decode(file.bytes)
                  .replace("<p>Tail.</p>", '<p id="1x">Tail.</p>'),
              ),
            }
          : file,
      );
      const judgment = yield* judge(files, grammar, laws);

      assert.strictEqual(judgment._tag, "Judged", Formatter.format(judgment));
      assert.isTrue(
        judgment._tag === "Judged" && judgment.breaches.some(({ document }) => document === tail),
        `the oracle's breaches: ${judgment._tag === "Judged" ? judgment.breaches.map(({ document, law }) => `${document}: ${law}`).join("; ") : ""}`,
      );
    });

    it.effect(
      "judges a fragment only an unplaced cycle places as a document of its own",
      () => unplacedTail,
    );

    /**
     * Oracle: XInclude 1.0 Second Edition §3.1, an include of `parse="text"` includes its resource
     * as character information items and one with an `xpointer` names a part of it by an XPointer
     * pantry does not evaluate, so neither places the fragment's elements (reading
     * `inclusion-cycles`); a second include of `parse="xml"` places them twice, its control, and
     * breaks the fragment's binding's uniqueness.
     */
    const unreadBeside = Effect.gen(function* unreadBeside() {
      const base = yield* readEntries(
        PackageLocation.Directory({ path: yield* materialize("rtest01") }),
      );
      const placed = '<xi:include href="rtest01-fragment.xml" parse="xml"/>';
      const seconds = {
        text: '<xi:include href="rtest01-fragment.xml" parse="text"/>',
        xml: placed,
        xpointer: '<xi:include href="rtest01-fragment.xml" xpointer="element(/1)"/>',
      } as const;
      for (const [kind, second] of Object.entries(seconds)) {
        const files = base.map((file) => ({
          ...file,
          bytes: new TextEncoder().encode(
            new TextDecoder().decode(file.bytes).replace(placed, `${placed}${second}`),
          ),
        }));
        const judgment = yield* judge(files, grammar, laws);
        const breaches =
          judgment._tag === "Judged"
            ? [...new Set(judgment.breaches.map(({ law }) => law))]
            : Formatter.format(judgment);

        if (kind === "xml") {
          assert.include(breaches, "Binding unique", `a second include of ${kind}`);
        } else {
          assert.deepStrictEqual(breaches, [], `a second include of ${kind}`);
        }
      }
    });

    it.effect(
      "splices no fragment through an include of parse text or of an xpointer beside one it reads",
      () => unreadBeside,
    );
  },
);
