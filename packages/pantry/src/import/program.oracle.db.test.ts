/**
 * The import in the run's database, PostgreSQL itself the judge (testing doctrine, rule 3): each
 * accepted package commits whole in one transaction, and each refused one is refused under the law
 * its one edit breaks (membership in the laws the outcome's refusal names, `lawsOfRefusal`, since
 * one native object may discharge several, C22). Written to run at N1 in the run's database and
 * restated in the network seat's probe, never by a hand.
 *
 * The cases over a whole package that the slices left to the importer (their reports, and the
 * orchestrator's lists of 2026-11-06) run through one helper: a valid package, one edit, the
 * apply. An edit is either of the package's text ({@link editedSimple}, a fixture spec over
 * `simple`), which the reader and the codec read like any package, or of one row of its inputs,
 * with the copy of it the import writes beside it, before the ChangeSet is built
 * ({@link applyEdited}), which writes a state no valid document shreds to but every written type
 * admits. A corruption no written type admits (a gap in a family's slots, a wrong count, a junk
 * accumulator) cannot be written through the API at all; those are the slices' direct-SQL cases.
 *
 * Each case also logs how long its apply takes: the uploader login's `insertWrite` member, compiled
 * once by `grizzle generate` into the login's served file, applied to the package's facts.
 */
import { regex } from "arkregex";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Layer, Option } from "effect";
import { describe, inject } from "vitest";
import { grammar } from "#pantry/grammar/production.ts";

import { boxHolds } from "#pantry/test/box.ts";
import { importDir, importDirThrough } from "#pantry/test/import-dir.ts";
import { nameOf } from "#pantry/test/package-name.ts";

import { PackageLocation, readEntries } from "#pantry/package/read.ts";

import {
  materialize,
  materializeSpec,
  metadataVerdicts,
  specOf,
  variantOf,
} from "#pantry/test/fixtures.ts";
import { materializeProcessing, processingFixtureNames } from "#pantry/test/processing-fixtures.ts";
import { processingVerdicts } from "#pantry/test/processing-verdicts.ts";
import { resourceTypeCases } from "#pantry/test/resource-type-cases.ts";
import { judge, lawsOf, verdictOf } from "#pantry/test/oracle.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";
import { applyEdited, checkNamed, packageStored, rejectedBy } from "#pantry/test/apply-edited.ts";
import {
  afterResponse,
  asRead,
  containedIn,
  editedSimple,
  holdsVerdict,
  oneEditCases,
  repeatedKeyCases,
  svgSpec,
} from "#pantry/test/one-edit-cases.ts";

/**
 * The call error of a write whose COMMIT got no answer, as grizzle's call ends with it: it may
 * have committed.
 */
const commitUnknown: gRuntime.CallError = {
  _tag: "commitUnknown",
  message: "the COMMIT was sent and no answer came",
  retry: "never",
};

const fixtures = inject("fixtures");

/**
 * The corpus packages pantry accepts, by name. 1EdTech's `svg` holds `simple`'s manifest
 * identifier, and each is stored under its own name, its directory's
 * ({@link variantOf} gives the variant a directory of its own).
 */
const acceptedPackages = Effect.all({
  sharedMedia: materialize("sharedMedia"),
  simple: Effect.succeed(fixtures.simple),
  svg: materializeSpec(variantOf(svgSpec, "q5.15-svg", [])),
});

/**
 * The places of simple's item a label of the label box may stand on: three that ask for no tool, a
 * calculator info's and a digital material's, each an ItemFileInfo (§5.80.2), and a printed
 * variable (§7.30.4), and a paragraph (§5.16.5), which asks for one.
 */
const labelSiteNames = ["calculator", "material", "printed", "paragraph"] as const;

/**
 * Which places of simple's item carry a label.
 */
type LabelSites = Readonly<Record<(typeof labelSiteNames)[number], boolean>>;

/**
 * Draw a case of the label box: each place of {@link labelSiteNames} carrying a label or none.
 */
const labelSites: Gen<LabelSites> = (source) => ({
  calculator: source.draw(boolean),
  material: source.draw(boolean),
  paragraph: source.draw(boolean),
  printed: source.draw(boolean),
});

/**
 * How many cases {@link labelSites} draws: each of 4 places with a label or none.
 */
const LABEL_SITE_CASES = 2 ** 4;

/**
 * A `label` attribute where `carried` says, none elsewhere.
 *
 * @param carried - Whether the place carries a label.
 * @param label - The label.
 * @returns The attribute's text, with its leading space, or nothing.
 */
const labelled = (carried: boolean, label: string): string => (carried ? ` label="${label}"` : "");

/**
 * Simple's item body led by companion materials, a calculator info and a digital material, with a
 * printed variable after a paragraph, each carrying a label where `sites` says.
 *
 * @param sites - The places that carry a label.
 * @returns The text that replaces the body's start tag.
 */
const labelledBody = (sites: LabelSites): string =>
  `<qti-companion-materials-info><qti-calculator><qti-calculator-type>basic</qti-calculator-type><qti-description>A calculator</qti-description><qti-calculator-info${labelled(sites.calculator, "calculator")}><qti-file-href>https://example.org/calculator.html</qti-file-href></qti-calculator-info></qti-calculator><qti-digital-material${labelled(sites.material, "table")}><qti-file-href>https://example.org/table.html</qti-file-href></qti-digital-material></qti-companion-materials-info><qti-item-body><p${labelled(sites.paragraph, "paragraph")}>Labelled</p><p>Score: <qti-printed-variable identifier="SCORE"${labelled(sites.printed, "score")}/></p>`;

describe("import/program.oracle.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("oracle")),
    ),
    {
      excludeTestServices: true,
    },
  )("one ChangeSet per package, judged by PostgreSQL", (it) => {
    it.effect(
      "accepts simple, sharedMedia and svg whole, each in one apply, logging the apply time",
      () =>
        Effect.gen(function* acceptsCorpus() {
          for (const [name, dir] of Object.entries(yield* acceptedPackages)) {
            const { outcome, package: identifier } = yield* applyEdited(dir, asRead);

            assert.include(
              ["accepted", "unchanged"],
              outcome._tag,
              `${name}: PostgreSQL holds every law of the schema over the package (Q5.03's "accepted through grizzle", for the whole package)`,
            );
            assert.isTrue(
              yield* packageStored(identifier),
              `${name}: the package reads back by its id`,
            );
          }
        }),
    );

    it.effect(
      "refuses an Entry row whose path climbs out of the package (../escape.png) by EntryPath's pattern, so no stored path leaves the folder an export writes it under",
      () =>
        Effect.gen(function* escapingPath() {
          const { outcome } = yield* applyEdited(fixtures.simple, (inputs) => {
            const [key, row] =
              [...inputs.Entry].find(([, entry]) => entry.kind !== "document") ?? [];
            if (key === undefined || row === undefined) {
              return inputs;
            }

            const escaping = { ...row, path: "../escape.png" };

            return {
              ...inputs,
              Entry: new Map([...inputs.Entry, [`${key} escaping`, escaping]]),
            };
          });

          assert.isTrue(
            rejectedBy(outcome, [
              (law) => law.kind === "pattern" && law.relation === "Entry" && law.field === "path",
            ]),
            `${Formatter.format(outcome)}: RFC 3986 section 5.2.4 leaves no .. segment in a resolved path and APPNOTE 6.3.10 section 4.4.17.1 no relative climb in a stored one, so EntryPath's pattern refuses the row as it is cast`,
          );
        }),
    );

    it.effect("imports one package twice as one package under its name, the second unchanged", () =>
      Effect.gen(function* twice() {
        const first = yield* importDir(fixtures.simple, nameOf(fixtures.simple));
        const second = yield* importDir(fixtures.simple, nameOf(fixtures.simple));

        assert.strictEqual(
          second.package,
          first.package,
          "the contract's identity: a package is keyed by the name it is imported under and an import mints nothing, so the same bytes imported again under that name name the same package",
        );
        assert.strictEqual(
          second.outcome,
          "unchanged",
          "and change nothing, whatever the first import found stored",
        );
        assert.isTrue(yield* packageStored(first.package), first.package);
      }),
    );

    it.effect("leaves no row when a failure is injected in place of the apply", () =>
      Effect.gen(function* noRow() {
        /**
         * The import of a variant no other case imports, so no earlier case stored its identifier,
         * with a failure in place of its apply.
         */
        const injected = yield* editedSimple("injected-failure", []);
        const failed = yield* Effect.flip(
          importDirThrough(injected, nameOf(injected), () => Effect.fail(commitUnknown)),
        );

        assert.strictEqual(
          failed,
          commitUnknown,
          "commitUnknown's resolution: the failure stands in for the apply, so nothing ran, and the importer runs nothing again, so the import fails with the injected failure, where the call itself would answer the package",
        );
      }),
    );

    for (const [name, identifier, baseType, first, second] of repeatedKeyCases) {
      it.effect(
        `accepts a ${baseType} mapping keyed ${first} and ${second}, a repeat as written or as the value they name (spec reading \`string-map-key-case\`)`,
        () =>
          Effect.gen(function* repeatedKeys() {
            const dir = yield* editedSimple(name, [
              afterResponse(
                `<qti-response-declaration identifier="${identifier}" cardinality="single" base-type="${baseType}"><qti-mapping default-value="0"><qti-map-entry map-key="${first}" mapped-value="1"/><qti-map-entry map-key="${second}" mapped-value="2"/></qti-mapping></qti-response-declaration>`,
              ),
            ]);
            const { outcome } = yield* applyEdited(dir, asRead);

            assert.strictEqual(
              outcome._tag,
              "accepted",
              `${Formatter.format(outcome)}: QTI's XSD holds no xs:unique or xs:key over a mapping's entries, and the first entry that matches a value gives it (reading \`string-map-key-case\`), so a repeated key is a lawful entry, written twice, in another case, or as another spelling of one integer, float, pair or point`,
            );
          }),
      );
    }

    it.effect(
      `accepts an item whose root names no tool exactly when no paragraph carries a label, whichever of its calculator info, digital material and printed variable carry one, as the law oracle judges it (label-tool, reading \`label-tool\`): ${String(LABEL_SITE_CASES)} items`,
      (ctx) =>
        searched(
          ctx,
          Effect.gen(function* labelCharacteristics() {
            yield* boxHolds(labelSites, LABEL_SITE_CASES);

            const laws = lawsOf(grammar);

            return yield* exhaust(
              {
                box: "simple's item, its root naming no tool, with each of a calculator info, a digital material, a printed variable and a paragraph carrying a label or none",
                caseHang: Duration.minutes(2),
                coverage: requiredInSpace<"accepted" | "refused">(["accepted", "refused"]),
                generator: labelSites,
                literal: Formatter.format,
                oracle: {
                  kind: "specification",
                  name: "the information model's label characteristics (reading `label-tool`): a calculator info's and a digital material's label, each an ItemFileInfo's (§5.80.2), and a printed variable's (§7.30.4) ask for no tool, and a paragraph's (§5.16.5) asks for one, which a root naming no tool refuses; the law oracle's verdict on the same package, and PostgreSQL's through LabelUse's containments",
                },
                suite: "pantry/import/label-tools",
              },
              (sites, c) =>
                Effect.gen(function* labelCase() {
                  const name = `label-${labelSiteNames.filter((site) => sites[site]).join("-") || "none"}`;
                  const accepted = !sites.paragraph;
                  c.note(accepted ? "accepted" : "refused");

                  const dir = yield* editedSimple(name, [
                    {
                      _tag: "ReplaceText",
                      file: "choice.xml",
                      replacement: labelledBody(sites),
                      search: "<qti-item-body>",
                    },
                  ]);
                  const judgment = yield* judge(
                    yield* readEntries(PackageLocation.Directory({ path: dir })),
                    grammar,
                    laws,
                  );
                  const { outcome } = yield* applyEdited(dir, asRead);

                  assert.strictEqual(
                    judgment._tag === "Judged" && judgment.breaches.length === 0,
                    accepted,
                    `${name}: the law oracle's verdict on the same package (judge)`,
                  );
                  if (accepted) {
                    assert.strictEqual(
                      outcome._tag,
                      "accepted",
                      `${name}: ${Formatter.format(outcome)}`,
                    );
                  } else {
                    assert.isTrue(
                      judgment._tag === "Judged" &&
                        judgment.breaches.every(({ law }) => law === "Label tools"),
                      `${name}: the oracle's breaches are Label tools'`,
                    );
                    assert.isTrue(
                      rejectedBy(outcome, [containedIn("LabelUse", "Attribute")]),
                      `${name}: PostgreSQL judges the labels through LabelUse's two containments with the selected labels and Label tools' containment of an item's labels in its root's tool-name: ${Formatter.format(outcome)}`,
                    );
                  }
                }),
            );
          }),
        ),
    );

    for (const { apply, laws, name } of oneEditCases) {
      it.effect(`refuses ${name}`, () =>
        Effect.gen(function* refused() {
          const { outcome, package: identifier } = yield* apply();

          assert.isTrue(
            rejectedBy(outcome, laws),
            `${name}: PostgreSQL refuses it by the law its one edit breaks, among the laws its refusal names: ${Formatter.format(outcome)}`,
          );
          assert.isFalse(yield* packageStored(identifier), name);
        }),
      );
    }

    for (const [name, rules] of metadataVerdicts) {
      it.effect(`gives ${name} Q5.12's verdict`, () =>
        Effect.gen(function* metadataVerdict() {
          const dir = yield* materialize(name);
          const outcome = yield* Effect.result(importDir(dir, nameOf(dir)));

          if (rules.length === 0) {
            assert.isTrue(outcome._tag === "Success", `${name} was refused`);
          } else {
            assert.isTrue(
              outcome._tag === "Failure" &&
                outcome.failure instanceof ImportRefused &&
                outcome.failure.rules.some((rule) => rules.includes(rule)),
              `${name}: ${outcome._tag === "Failure" ? outcome.failure.message : "accepted"}`,
            );
          }
        }),
      );
    }

    for (const name of processingFixtureNames) {
      it.effect(`gives the processing fixture ${name} its stated verdict`, () =>
        Effect.gen(function* processingVerdict() {
          /**
           * The fixture's stated verdict (Q5.10, `processing-verdicts.ts`, which the law oracle
           * predicts with no database): a checker's fixture is refused under its frozen rule, a
           * codec-refused one under the codec's rule, a guard's by AL3, N7's Last or N5's Follow,
           * and an accepted one commits. A package with no frozen row (a round-trip, template or
           * padded package) has no stated verdict, so the law oracle's verdict on it is the one
           * PostgreSQL is held to.
           */
          const stated = (yield* processingVerdicts)(name);
          const dir = yield* materializeProcessing(name);

          if (Option.isNone(stated)) {
            yield* holdsVerdict(
              name,
              dir,
              verdictOf(
                yield* judge(
                  yield* readEntries(PackageLocation.Directory({ path: dir })),
                  grammar,
                  lawsOf(grammar),
                ),
              ),
            );

            return;
          }

          const verdict = stated.value;

          if (verdict.rule === "accepted") {
            yield* holdsVerdict(name, dir, { verdict: "accepted" });

            return;
          }

          if (verdict.source === "guard") {
            const { outcome } = yield* applyEdited(dir, asRead);

            assert.isTrue(
              rejectedBy(outcome, [
                checkNamed("Node", "AL3_required"),
                checkNamed("Node", "N7_Last"),
                checkNamed("Node", "N5_Follow"),
              ]),
              `${name}: ${Formatter.format(outcome)}`,
            );

            return;
          }

          yield* holdsVerdict(name, dir, { rule: verdict.rule, verdict: "refused" });
        }),
      );
    }

    for (const { edits, label, verdict } of resourceTypeCases) {
      it.effect(`holds PostgreSQL to reading \`resource-href\`'s verdict on ${label}`, () =>
        Effect.gen(function* resourceTypeVerdict() {
          /**
           * Simple with the case's resources, of {one type, two types, a type that spells nothing}
           * × {one path, two paths}, whose verdict spec readings `manifest-profile` and
           * `resource-href` state as the box states them (`resource-type-cases.ts`) and the law
           * oracle gives (`resource-types.oracle.test.ts`): a document has one type, and a
           * resource's type that spells nothing is refused by AL1's value domain alone.
           */
          const dir = yield* materializeSpec(
            variantOf(
              specOf("simple"),
              `resource-types-${label.replaceAll(regex("[^\\da-z]+", "giu"), "-")}`,
              edits,
            ),
          );

          yield* holdsVerdict(label, dir, verdict);
        }),
      );
    }
  });
});
