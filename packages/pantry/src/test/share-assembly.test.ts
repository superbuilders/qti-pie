/**
 * An assembled document's `m:share` elements, judged over the assembly (spec reading
 * `fragment-placement`): a share in an item names an element of a fragment the item includes, or
 * the reverse, and "MathML share cycle" follows the merged document's edges, per placement. The law
 * oracle judges the package (`#pantry/test/oracle-verdict.ts` `oracleVerdict`), and the import's
 * rows are judged by the schema's own laws on the host (`#pantry/test/host-judge.ts`). "MathML
 * share cycle" reads the walks up from each share (`PlacedShareWalk`,
 * `#pantry/qti/overlay-queries/expression.ts`), rules over recursive queries, which the host leaves
 * to the database: where the oracle accepts, both accept, and where it refuses, the host's rows
 * break no law of the host's.
 *
 * Each case is a package of one or two items and the fragment they include
 * (`#pantry/test/share-cases.ts`). The shares that cross
 * the include (a fragment's share naming its item's element, and the reverse) are accepted by both;
 * a cycle across the include, or through the include's site, is refused by the oracle and left to
 * the database by the host; and a fragment placed in two items, whose share edges close a cycle
 * only when the two assemblies are read as one, is accepted by both (decision 417), since each
 * placement is walked apart. A share of an assembled document that names nothing in its assembly
 * is refused by both, the host by the placed shares' containment, under "Idref target" alone
 * (decision 428), as a share of a document in no assembly is.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Array as Arr, Effect, Formatter, Match, Option } from "effect";
import { readProgram } from "#pantry/import/program.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { cases, entriesOf } from "#pantry/test/share-cases.ts";
import { brokenOver, judgedLaws, previewRowsOf } from "#pantry/test/host-judge.ts";
import { oracleVerdict } from "#pantry/test/oracle-verdict.ts";
import { lawNameOf, rulesOf } from "#pantry/import/refusal.ts";
import { nameOf } from "#pantry/test/package-name.ts";

/**
 * Every law the host judges, read once.
 */
const laws = judgedLaws(Qti);

layer(NodeServices.layer, { excludeTestServices: true })("an assembled document's shares", (it) => {
  it.effect(
    "gives the law oracle's verdict and the schema's over the import's rows, case by case",
    () =>
      Effect.gen(function* allCases() {
        const disagreements = yield* Effect.all(
          cases.map((drawn) =>
            Effect.scoped(
              Effect.gen(function* oneCase() {
                const dir = yield* scopedPackage(entriesOf(drawn));
                const verdict = yield* oracleVerdict(
                  yield* readEntries(PackageLocation.Directory({ path: dir })),
                );
                const program = yield* readProgram(
                  PackageLocation.Directory({ path: dir }),
                  nameOf(dir),
                );
                const broken = brokenOver(previewRowsOf(program.inputs), laws);
                const [first, ...rest] = broken.map(({ law }) => law);
                const rule =
                  first === undefined
                    ? "accepted"
                    : Option.getOrElse(Arr.head(rulesOf([first, ...rest])), () => "unnamed");
                const rules = verdict.kind === "accepted" ? new Set(["accepted"]) : verdict.rules;
                const named = `${drawn.name}: the import's rows give ${rule} (${broken.map(({ law }) => Formatter.format(law)).join("; ") || "no law"}), the oracle ${[...rules].join(", ")}`;
                const hostHolds = Match.value(drawn.verdict).pipe(
                  Match.discriminatorsExhaustive("kind")({
                    accepted: () => rules.has(rule),
                    refused: ({ law }) =>
                      law === "MathML share cycle"
                        ? rule === "accepted"
                        : broken.length > 0 &&
                          rules.has(rule) &&
                          broken.every(({ law: brokenLaw }) =>
                            Option.contains(lawNameOf(brokenLaw), law),
                          ),
                  }),
                );

                return [
                  ...(verdict.kind === drawn.verdict.kind
                    ? []
                    : [`${named}; the case expects the other`]),
                  ...(hostHolds ? [] : [named]),
                ];
              }),
            ),
          ),
        );

        assert.deepStrictEqual(disagreements.flat(), []);
      }),
  );
});
