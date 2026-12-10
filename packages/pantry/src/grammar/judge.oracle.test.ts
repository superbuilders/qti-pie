/**
 * The host judge (`#pantry/grammar/judge.ts`) held to the law oracle (`#pantry/test/oracle.ts`),
 * its second implementation, on every fixture package: for each document, the laws both state are
 * broken by the judge exactly where the oracle finds them broken. The oracle evaluates each law
 * over its own fold of the document's rows; the judge over one walk of the tree; they share only
 * the composed grammar's relations and the law table's names.
 *
 * Bound: every fixture spec of `#pantry/test/fixtures.ts` (`fixtureNames`), every XML entry of each
 * that shred reads, every law the judge states (`judgedLaws` of `#pantry/test/held-laws.ts`).
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Option } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { judgeDocument } from "#pantry/grammar/judge.ts";
import { shredGrammarOf } from "#pantry/model/composed.ts";
import { shred } from "#pantry/model/shred.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { fixtureNames, materializeSpec, specOf } from "#pantry/test/fixtures.ts";
import { judge, lawsOf } from "#pantry/test/oracle.ts";
import { judgedLawNames as statedNames } from "#pantry/test/held-laws.ts";

/**
 * The grammar shred reads documents by, and the oracle's tables, each built once.
 */
const shredGrammar = shredGrammarOf(grammar);
const laws = lawsOf(grammar);

layer(NodeServices.layer, { excludeTestServices: true })(
  "grammar/judge.ts against the law oracle",
  (it) => {
    it.effect("breaks exactly the laws the oracle finds broken, document by document", () =>
      Effect.gen(function* agreed() {
        const disagreements: string[] = [];
        let documents = 0;
        for (const name of fixtureNames) {
          const dir = yield* materializeSpec(specOf(name));
          const files = yield* readEntries(PackageLocation.Directory({ path: dir }));
          const oracle = yield* judge(files, grammar, laws);
          const broken = new Map<string, Set<string>>();
          if (oracle._tag === "Judged") {
            for (const breach of oracle.breaches) {
              if (!statedNames.has(breach.law)) {
                continue;
              }

              const held = broken.get(breach.document) ?? new Set<string>();
              held.add(breach.law);
              broken.set(breach.document, held);
            }
          }

          for (const file of files.filter(({ path }) => path.endsWith(".xml"))) {
            const tree = yield* Effect.option(
              Effect.flatMap(readXml(file.bytes), (read) => shred(read, shredGrammar)),
            );
            if (Option.isNone(tree) || file.path === "items/fragment.xml") {
              continue;
            }

            documents += 1;
            const judged = new Set<string>(judgeDocument(tree.value).map(({ law }) => law));
            const expected = broken.get(file.path) ?? new Set<string>();
            const onlyJudged = [...judged].filter((law) => !expected.has(law));
            const onlyOracle = [...expected].filter((law) => !judged.has(law));
            if (onlyJudged.length + onlyOracle.length > 0) {
              disagreements.push(
                `${name}/${file.path}: judge alone ${onlyJudged.join(", ")}; oracle alone ${onlyOracle.join(", ")}`,
              );
            }
          }
        }

        assert.deepStrictEqual(disagreements, []);
        assert.isAbove(documents, 500, "the fixtures hold documents to judge");
      }),
    );
  },
);
