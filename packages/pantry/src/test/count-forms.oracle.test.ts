/**
 * A count's value, read by XML Schema 1.1 Part 2's lexical mapping on every side (lane NIL's NS5):
 * each form of the box written as the every-relation item's choice interaction's `max-choices`, its
 * response single. `0`, `+0`, `-0` and `00` all read 0 (§3.3.13's lexical space and §3.3.20:
 * nonNegativeInteger admits a `-` before a zero), `+1` and ` 1` read 1, and `-1` reads none, which
 * the value domain refuses alone.
 *
 * Oracle: the specification as a checker, §3.3.20's map by hand (`expected`), against each
 * implementation of it: the law oracle's (`integerOf` after `typedValueOf`, its verdict); the
 * restatement of the database's `MostCount` over the import's rows
 * (`#pantry/test/count-values.ts`), which the import's preview holds no row of, being derived, and
 * which the binding-fit suite reads the most of a gap match by; and the laws the import's rows
 * break on the host. A most of 0 under a single response is refused by "Binding cardinality"
 * (reading `binding-and-count-sentences`: a most of 0 binds no limit, so the response must be
 * multiple), and a most of 1 is accepted. The database's own `MostCount` over a written form is
 * `#pantry/qti/attribute-views.db.test.ts`'s.
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Array as Arr, Duration, Effect, Formatter, Option, pipe } from "effect";
import { readProgram } from "#pantry/import/program.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { everyRelationPackage, scopedPackage } from "#pantry/test/gen/every-relation.ts";
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";
import { brokenOver, judgedLaws, previewRowsOf } from "#pantry/test/host-judge.ts";
import { rulesOf } from "#pantry/import/refusal.ts";
import { countValueOf } from "#pantry/test/count-values.ts";
import { oracleVerdict } from "#pantry/test/oracle-verdict.ts";
import { nameOf } from "#pantry/test/package-name.ts";

/**
 * The forms of the box, each with the value §3.3.20 gives it, none for a form outside
 * nonNegativeInteger's value space.
 */
const valued = [
  ["0", 0n],
  ["+0", 0n],
  ["-0", 0n],
  ["00", 0n],
  ["+1", 1n],
  ["-1", undefined],
  [" 1", 1n],
] as const;

/**
 * {@link valued}, by form.
 */
const expected: ReadonlyMap<string, bigint | undefined> = new Map(valued);

/**
 * One case: a form, written as the most choices under a single response.
 */
interface FormCase {
  readonly form: string;
}

/**
 * Every case of the box: the 7 forms as the most choices, under a single response, 7 in all. Both
 * counts are read by one `nonNegativeInteger` map, and a single response is the cardinality a count
 * of 0 breaks Binding cardinality under, so each form meets every situation it can show: a value,
 * a signed zero, no value, and a binding the count does not fit.
 */
const formCases: Gen<FormCase> = (source) => ({
  form: source.draw(
    element(
      pipe(
        valued,
        Arr.map(([form]) => form),
      ),
    ),
  ),
});

/**
 * The every-relation item's choice interaction's counts, and its response's declaration, single.
 */
const written = {
  counts: 'max-choices="1" min-choices="0"',
  response: '<qti-response-declaration identifier="RESPONSE" cardinality="single"',
} as const;

/**
 * The interaction whose most the case writes.
 */
const interactionKind = "qti-choice-interaction";

/**
 * The every-relation item.
 */
const itemPath = "items/item.xml";

/**
 * Write a case's package: the every-relation package with the case's form as the item's choice
 * interaction's most choices, its least as written there.
 *
 * @param drawn - The case.
 * @returns The package's entries.
 */
const packageOf = (drawn: FormCase): PackageEntries => {
  const entries = everyRelationPackage({ choices: 2, hotspots: 1, hottexts: 1 });
  const text = new TextDecoder().decode(entries.get(itemPath));
  assert.lengthOf(text.split(written.counts), 2, "the choice interaction's counts");
  assert.lengthOf(text.split(written.response), 2, "the bound response's declaration");

  const edited = text.replace(written.counts, () => `max-choices="${drawn.form}" min-choices="0"`);

  return new Map([...entries, [itemPath, new TextEncoder().encode(edited)]]);
};

/**
 * The rules a case is refused under, by §3.3.20's map and reading `binding-and-count-sentences`:
 * the value domain's where the form has no value, and Binding cardinality's where a single response
 * binds a most of 0; else none.
 *
 * @param drawn - The case.
 * @returns The rules, empty where the case is accepted.
 */
const expectedRules = (drawn: FormCase): ReadonlySet<string> => {
  const value = expected.get(drawn.form);
  if (value === undefined) {
    return new Set(["attribute-lexical"]);
  }

  return value === 0n ? new Set(["binding-fit"]) : new Set();
};

/**
 * The rules a case's import rows break on the host: the value domain's where the form has no
 * value, and none else. Binding cardinality's refusal of a most of 0 under a single response reads
 * the most through a query (`SingleBindingMost`, `#pantry/qti/overlay-queries/interaction.ts`),
 * which the database alone judges; the case's `MostCount` row holds the most it reads.
 *
 * @param drawn - The case.
 * @returns The rules, empty where the host finds none broken.
 */
const hostRules = (drawn: FormCase): ReadonlySet<string> =>
  expected.get(drawn.form) === undefined ? new Set(["attribute-lexical"]) : new Set();

/**
 * Every law the host judges, read once.
 */
const laws = judgedLaws(Qti);

/**
 * A situation the box must reach.
 */
type Situation = "accepted" | "binding cardinality" | "no value" | "signed zero";

layer(NodeServices.layer, { excludeTestServices: true })("a count's value", (it) => {
  it.effect(
    "reads each form of a count by §3.3.20's map, in the law oracle and in the import alike",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            /**
             * The seven forms as the most choices, under a single response: 7 packages.
             */
            box: "0, +0, -0, 00, +1, -1 and ' 1' as max-choices, under a single response",
            caseHang: Duration.minutes(2),
            coverage: requiredInSpace<Situation>([
              "accepted",
              "binding cardinality",
              "no value",
              "signed zero",
            ]),
            generator: formCases,
            literal: Formatter.format,
            /**
             * XML Schema 1.1 Part 2 §3.3.13 and §3.3.20 by hand, and reading
             * `binding-and-count-sentences`.
             */
            oracle: {
              kind: "specification",
              name: "XML Schema 1.1 Part 2 §3.3.20's lexical mapping by hand, and reading `binding-and-count-sentences`",
            },
            suite: "test/count-forms",
          },
          (drawn, c) =>
            Effect.scoped(
              Effect.gen(function* oneCase() {
                const rules = expectedRules(drawn);
                if (rules.has("binding-fit")) {
                  c.note("binding cardinality");
                } else if (expected.get(drawn.form) === undefined) {
                  c.note("no value");
                } else {
                  c.note("accepted");
                }

                if (drawn.form === "-0" || drawn.form === "+0") {
                  c.note("signed zero");
                }

                const dir = yield* scopedPackage(packageOf(drawn));
                const verdict = yield* oracleVerdict(
                  yield* readEntries(PackageLocation.Directory({ path: dir })),
                );
                const program = yield* readProgram(
                  PackageLocation.Directory({ path: dir }),
                  nameOf(dir),
                );
                const label = Formatter.format(drawn);

                assertThat(
                  verdict.kind === "accepted" ? [] : [...verdict.rules],
                  multisetOf([...rules]),
                  `${label}: the law oracle`,
                );

                const interactions = new Set(
                  [...program.inputs.InteractionAttribute.values()]
                    .filter((row) => row.path === itemPath && row.kind === interactionKind)
                    .map((row) => row.start),
                );
                assert.strictEqual(interactions.size, 1, `${label}: the item's choice interaction`);
                const [start = 0n] = interactions;
                assert.strictEqual(
                  countValueOf(program.inputs, {
                    kind: interactionKind,
                    name: "max-choices",
                    path: itemPath,
                    start,
                  }),
                  expected.get(drawn.form),
                  `${label}: MostCount over the import's rows`,
                );

                const broken = brokenOver(previewRowsOf(program.inputs), laws);
                const [first, ...rest] = broken.map(({ law }) => law);
                const rule =
                  first === undefined
                    ? Option.none()
                    : Option.orElse(Arr.head(rulesOf([first, ...rest])), () =>
                        Option.some("unnamed"),
                      );
                assert.deepStrictEqual(
                  Option.toArray(rule),
                  [...hostRules(drawn)],
                  `${label}: the import's rows break ${broken.map(({ law }) => Formatter.format(law)).join("; ") || "no law"}`,
                );
              }),
            ),
        ),
      ),
  );
});
