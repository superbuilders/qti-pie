/**
 * The bindings the fit laws judge, held three ways over one small scope (`#pantry/test/binding-
 * cases.ts`): the importer's rows, the law oracle, and the schema's fit relations read over those
 * rows.
 *
 * A binding resolves by its name to the response declaration of its item that holds it, whatever
 * the declaration's cardinality spells, and one whose name none holds resolves to none, which
 * "Binding declared" refuses (`#pantry/qti/overlay-queries/reference.ts`; lane NIL's audit, B1 and
 * B2; spec reading `binding-by-name`). The fit laws read that declaration's
 * `DeclarationCardinality`, which only a declaration whose cardinality spells a code has, through a
 * query (`#pantry/qti/overlay-queries/interaction.ts`), so they judge only a variable of a
 * cardinality. No row copies the resolution (decision S3), so this check resolves each binding over
 * the import's rows as those queries read them. Before it, an item binding `RESP`, which no
 * declaration names, was written beside a nil declaration of no base type and cardinality `single`,
 * and refused by the database under BindingFit and by the oracle under "Binding declared" (lane
 * N2's tier at dadbbbd4, the `undeclared-response` fixture).
 *
 * For every site and every state:
 *
 * - Every binding row of the site resolves to a response declaration exactly where one holds its
 *   name, its item's `NamedDeclaration` of the name;
 * - That declaration has its `DeclarationCardinality` exactly where it spells its cardinality, the
 *   one the case writes;
 * - The oracle raises "Binding declared" exactly when no response declaration holds the name;
 * - Over a declaration that spells its cardinality, the oracle raises each fit law the closed
 *   `BindingFit` and `RecordBindingFit` say the schema's statements refuse over the cardinality
 *   rows, and no other;
 * - Over one that writes none or none spelled, the oracle raises no fit law (the orchestrator's
 *   ruling of 2026-11-06), and the importer writes no `DeclarationCardinality` row for it and no
 *   cardinality row beside its bindings, so no law reads a cardinality it does not have (spec
 *   readings `unspelled-declaration` and `binding-by-name`: a missing value is a row of its own
 *   relation, never a sentinel).
 *
 * A gap match interaction with two or more gaps binds a response of multiple cardinality (spec
 * reading `gap-match-cardinality`, information model §5.57): the law oracle and the schema's laws
 * over the import's rows (`#pantry/test/host-judge.ts`) break "Binding cardinality" together
 * exactly where a gap match of two gaps binds a single response, whatever its `max-associations`.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { word } from "@bjornpagen/testing/dictionary";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import type * as g from "@bjornpagen/grizzle";
import { Duration, Effect, Option } from "effect";
import { Qti } from "#pantry/qti/schema.ts";
import { BindingFit, interactionKinds, RecordBindingFit } from "#pantry/grammar/install.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { readProgram } from "#pantry/import/program.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { anyTypeKinds } from "#pantry/qti/interactions.ts";
import { CountDefault } from "#pantry/qti/interactions.ts";
import type { PlacedBinding } from "#pantry/qti/interactions.ts";
import { bindingAttributes } from "#pantry/vocab/terms/interactions.ts";
import { itemKind } from "#pantry/vocab/terms/tests.ts";
import { regex } from "arkregex";
import { isNcName } from "@bjornpagen/grizzle-text/regex/xml";
import { booleanTrue } from "#pantry/grammar/domains.ts";
import { collapsed } from "#pantry/test/oracle-view.ts";
import type { PackageInputs } from "#pantry/import/write.ts";
import {
  bindingCase,
  bindingSites,
  bindingStates,
  expectationOf,
} from "#pantry/test/binding-cases.ts";
import type { BindingSite, BindingState } from "#pantry/test/binding-cases.ts";
import { everyRelationPackage, scopedPackage } from "#pantry/test/gen/every-relation.ts";
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";
import { previewRowsOf, judge as judgeHost, judgedLaws } from "#pantry/test/host-judge.ts";
import { lawNamesOf } from "#pantry/test/host-law-names.ts";
import { databaseJudgedLawNames } from "#pantry/test/law-namer.ts";
import { filesOf } from "#pantry/test/oracle-complete/mutation.ts";
import { judge, shownBreach } from "#pantry/test/oracle.ts";
import type { Breach, LawName } from "#pantry/test/oracle.ts";
import { laws } from "#pantry/test/installed-laws.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { viewedDeclarationsOf } from "#pantry/test/declaration-queries.ts";
import { nodePlacesOf, placeKey } from "#pantry/test/places.ts";
import { StoredName } from "#pantry/qti/limits.ts";

/**
 * Every law the host judges, read once.
 */
const hostLaws = judgedLaws(Qti);

/**
 * The every-relation package the cases edit.
 */
const base = everyRelationPackage({ choices: 2, hotspots: 1, hottexts: 1 });

/**
 * An item's bound variable as the database derives it (`boundVariables`,
 * `#pantry/qti/overlay-queries/bindings.ts`): the interaction's place, the binding attribute, the
 * variable it names and its item's mode.
 */
interface ItemBinding {
  readonly adaptive: boolean;
  readonly attribute: string;
  readonly identifier: string;
  readonly package: string;
  readonly path: string;
  readonly start: bigint;
}

/**
 * A binding, an item's own or one in place.
 */
type BindingRow = ItemBinding | g.Addition<typeof PlacedBinding>;

/**
 * A non-negative count's collapsed form, an optional `+` and its digits.
 */
const countForm = regex("^\\+?[0-9]+$", "u");

/**
 * Restate the database's derivation of a gap match's most count (`MostCount`,
 * `#pantry/qti/overlay-queries/counts.ts`) over the import's rows: its `max-associations` where it
 * writes one as a non-negative integer, collapsed, else its XSD default (`CountDefault`).
 *
 * @param inputs - The import's rows.
 * @param path - The interaction's document.
 * @param start - The interaction's place.
 * @returns Its most, none where it has none.
 */
const mostOf = (inputs: PackageInputs, path: string, start: bigint): bigint | undefined => {
  const written = [...inputs.InteractionAttribute.values()].find(
    (row) => row.path === path && row.start === start && row.name === "max-associations",
  );
  if (written !== undefined) {
    const form = collapsed(written.lexical);

    return countForm.test(form) ? BigInt(form) : undefined;
  }

  return CountDefault.rows.find(
    ({ kind, name }) => kind === "qti-gap-match-interaction" && name === "max-associations",
  )?.value;
};

/**
 * Restate the database's derivation of an item's bound variables over the import's rows: each
 * binding attribute of an item's interaction whose value, collapsed, is an NCName, beside its
 * item's mode as `ItemMode` derives it (its `adaptive` read true, else false).
 *
 * @param inputs - The import's rows.
 * @returns The bound variables.
 */
const boundVariablesOf = (inputs: PackageInputs): readonly ItemBinding[] => {
  const adaptiveItems = new Set(
    [...inputs.InteractionAttribute.values()]
      .filter(
        (row) =>
          row.kind === itemKind &&
          row.name === "adaptive" &&
          booleanTrue.some((form) => form === collapsed(row.lexical)),
      )
      .map(({ path }) => path),
  );
  const modes = new Map(
    [...inputs.Document.values()]
      .filter(({ rootKind }) => rootKind === itemKind)
      .map(({ path }) => [path, adaptiveItems.has(path)] as const),
  );
  const names: ReadonlySet<string> = new Set(bindingAttributes);
  const kinds: ReadonlySet<string> = new Set(interactionKinds);

  return [...inputs.InteractionAttribute.values()].flatMap((row) => {
    const adaptive = modes.get(row.path);
    const identifier = collapsed(row.lexical);

    return row.rootKind === itemKind &&
      names.has(row.name) &&
      kinds.has(row.kind) &&
      isNcName(identifier) &&
      adaptive !== undefined
      ? [
          {
            adaptive,
            attribute: row.name,
            identifier,
            package: row.package,
            path: row.path,
            start: row.start,
          },
        ]
      : [];
  });
};

/**
 * A response declaration a binding's name resolves to, as the queries read it: its place in the
 * item, and its cardinality and base type, each none where it has none.
 */
interface Resolved {
  readonly baseType: Option.Option<string>;
  readonly cardinality: Option.Option<string>;
  readonly start: bigint;
}

/**
 * Resolve a name in a document's declarations as the database's queries do: its
 * `NamedDeclaration` of the name, the identifier collapsed, whose node is a
 * `qti-response-declaration`, with its `DeclarationCardinality` and `DeclarationBaseType` where it
 * has each (`#pantry/qti/overlay-queries/reference.ts`, `ResponseName`).
 *
 * @param inputs - The import's rows.
 * @param path - The document that declares, an item's own or a placed binding's assembly's.
 * @param identifier - The name.
 * @returns The declaration, none where no response declaration holds the name.
 */
const responseOf = (
  inputs: PackageInputs,
  path: string,
  identifier: string,
): Option.Option<Resolved> =>
  Option.map(
    Option.fromUndefinedOr(
      viewedDeclarationsOf(inputs).find(
        (declaration) =>
          declaration.path === path &&
          declaration.name === identifier &&
          declaration.kind === "qti-response-declaration",
      ),
    ),
    (declaration) => ({
      baseType: Option.fromUndefinedOr(declaration.baseType),
      cardinality: Option.fromUndefinedOr(declaration.cardinality),
      start: declaration.start,
    }),
  );

/**
 * The document a binding resolves its name in: its own, an item's, or its assembly's, a placed
 * one's.
 *
 * @param row - The binding.
 * @returns The document's path.
 */
const declaringOf = (row: BindingRow): string => ("assembly" in row ? row.assembly : row.path);

/**
 * The laws that judge a binding's type.
 */
const fitLaws: ReadonlySet<LawName> = new Set([
  "BindingFit",
  "Binding cardinality",
  "Max strings required",
  "RecordBindingFit",
]);

/**
 * The fit law the schema's statements refuse a typed binding under, by the closed relations they
 * contain it in: none for an interaction of any type; `RecordBindingFit` for a record its kind does
 * not take; `BindingFit` for a typed response whose (base type, cardinality, kind) `BindingFit`
 * holds no row of, and for a string identifier's record, which has no base type, or variable of a
 * base type other than string. A variable of no base type that is no record is judged by no fit
 * law over its base type: Declaration base type refuses it alone (lane NIL's audit, B12).
 *
 * @param row - The binding beside its declaration's cardinality.
 * @param row.attribute - The binding's attribute.
 * @param row.cardinality - Its declaration's cardinality.
 * @param kind - Its interaction's kind, its node's.
 * @param baseType - Its declaration's base type, none where it has none.
 * @returns The law, or none.
 */
const misfitOf = (
  row: { readonly attribute: string; readonly cardinality: string },
  kind: BindingSite["kind"],
  baseType: Option.Option<string>,
): LawName | undefined => {
  if (row.attribute === "string-identifier") {
    return row.cardinality === "record" || Option.exists(baseType, (held) => held !== "string")
      ? "BindingFit"
      : undefined;
  }

  if (anyTypeKinds.some((held) => held === kind)) {
    return undefined;
  }

  if (row.cardinality === "record") {
    return RecordBindingFit.rows.some((fit) => fit.kind === kind) ? undefined : "RecordBindingFit";
  }

  return Option.exists(
    baseType,
    (held) =>
      !BindingFit.rows.some(
        (fit) => fit.baseType === held && fit.cardinality === row.cardinality && fit.kind === kind,
      ),
  )
    ? "BindingFit"
    : undefined;
};

/**
 * Hold one case: the importer's binding rows of the site, their resolution over its rows, the
 * schema's fit relations over them and the oracle's breaches, to the case's expectation.
 *
 * @param site - The site.
 * @param state - The state.
 * @returns The check.
 */
const holds = (site: BindingSite, state: BindingState) =>
  Effect.gen(function* bindingHolds() {
    const label = `${site.kind} ${site.attribute} ${site.identifier} ${state}`;
    const expected = expectationOf(site, state);
    const entries = bindingCase(base, site, state);
    const program = yield* readProgram(
      PackageLocation.Directory({ path: yield* scopedPackage(entries) }),
      StoredName.make("scoped"),
    );
    const places = nodePlacesOf(program.inputs);
    const ofSite = <Row extends BindingRow>(rows: Iterable<Row>) =>
      [...rows].filter(
        (row) =>
          row.attribute === site.attribute &&
          places.get(placeKey(row.path, row.start))?.kind === site.kind &&
          row.identifier === expected.identifier,
      );
    const bindings: readonly BindingRow[] = [
      ...ofSite(boundVariablesOf(program.inputs)).filter(({ path }) => path === site.declared),
      ...ofSite(program.inputs.PlacedBinding.values()).filter(
        ({ assembly }) => assembly === site.declared,
      ),
    ];

    assert.isNotEmpty(bindings, `${label}: the importer writes no binding row`);

    const resolved = bindings.map((row) => ({
      row,
      variable: responseOf(program.inputs, declaringOf(row), row.identifier),
    }));
    for (const { variable } of resolved) {
      assert.strictEqual(
        Option.isSome(variable),
        expected.declared,
        `${label}: a binding resolves to ${Option.isSome(variable) ? "a" : "no"} response declaration`,
      );
      for (const declared of Option.toArray(variable)) {
        assert.strictEqual(
          Option.isSome(declared.cardinality),
          expected.typed,
          `${label}: the declaration's cardinality row`,
        );
        for (const cardinality of Option.toArray(declared.cardinality)) {
          assert.strictEqual(cardinality, expected.held, `${label}: the declaration's cardinality`);
        }
      }
    }

    const judgment = yield* judge(filesOf(entries), grammar, laws);
    assert.strictEqual(judgment._tag, "Judged", `${label}: the codec refuses the case`);

    const breaches = (judgment._tag === "Judged" ? judgment.breaches : []).filter(
      (breach: Breach) =>
        breach.document === site.declared && breach.keys["identifier"] === expected.identifier,
    );
    const shown = breaches.map((breach) => `  ${shownBreach(breach, grammar)}`).join("\n");
    const raised = new Set(breaches.map(({ law }) => law));

    assert.strictEqual(
      raised.has("Binding declared"),
      !expected.declared,
      `${label}: Binding declared, of the breaches:\n${shown}`,
    );

    const misfits = new Set(
      resolved.flatMap(({ row, variable }) =>
        Option.toArray(variable).flatMap((declared) =>
          Option.toArray(declared.cardinality).flatMap(
            (cardinality) =>
              misfitOf({ attribute: row.attribute, cardinality }, site.kind, declared.baseType) ??
              [],
          ),
        ),
      ),
    );
    if (expected.typed) {
      for (const law of ["BindingFit", "RecordBindingFit"] as const) {
        assert.strictEqual(
          raised.has(law),
          misfits.has(law),
          `${label}: ${law}, which the schema's statements ${misfits.has(law) ? "raise" : "do not raise"} over the importer's rows, of the breaches:\n${shown}`,
        );
      }

      return;
    }

    assert.deepStrictEqual(
      [...raised].filter((law) => fitLaws.has(law)),
      [],
      `${label}: a fit law judges an untyped binding:\n${shown}`,
    );

    const declared = responseOf(program.inputs, site.declared, expected.identifier);
    assert.isFalse(
      Option.exists(declared, ({ cardinality }) => Option.isSome(cardinality)),
      `${label}: a DeclarationCardinality stands for a declaration whose cardinality is unwritten or spells nothing`,
    );
  });

/**
 * The scope: each binding site under each state.
 */
const bindingCases: Gen<{ readonly site: BindingSite; readonly state: BindingState }> = (
  source,
) => ({ site: source.draw(word(bindingSites)), state: source.draw(word(bindingStates)) });

describe("the bindings the fit laws judge", () => {
  layer(NodeServices.layer)("over the every-relation package", (it) => {
    it.effect(
      "resolve to a response declaration exactly where one holds the name, which the schema's fit relations judge as the oracle does",
      (ctx) =>
        searched(
          ctx,
          exhaust(
            {
              /**
               * Every site of binding-cases.ts (a choice, a slider, a custom interaction, a text
               * entry's string identifier and a placed fragment's text entry) under every state
               * (renamed to an undeclared name, an outcome or a built-in; its declaration's
               * cardinality dropped, empty, unspelled, padded or each of the four spelled),
               * exhausted.
               */
              box: "every binding site of binding-cases.ts under every state",
              caseHang: Duration.seconds(60),
              coverage: noCoverage,
              generator: bindingCases,
              literal: (drawn) => `${drawn.site.identifier} ${drawn.state}`,
              /**
               * A second implementation, the law oracle, against the importer's rows and the
               * schema's closed fit relations read over them.
               */
              oracle: { kind: "second-implementation", name: "the law oracle's binding laws" },
              suite: "pantry/binding-fit",
            },
            (drawn) =>
              Effect.gen(function* bindingCaseHolds() {
                yield* holds(drawn.site, drawn.state);
              }).pipe(Effect.scoped),
          ),
        ),
    );
  });
});

/**
 * One gap match case: its gaps, its `max-associations` where written, the cardinality of the
 * response it binds, and whether "Binding cardinality" breaks, by hand from reading
 * `gap-match-cardinality` and reading `binding-and-count-sentences`.
 */
interface GapCase {
  readonly breaks: boolean;
  readonly cardinality: "multiple" | "single";
  readonly gaps: number;
  readonly most: Option.Option<string>;
}

/**
 * The gap match cases: two gaps bound single, with `max-associations` unwritten (its default 1)
 * and with it 2; two gaps bound multiple; one gap bound single.
 */
const gapCases: readonly GapCase[] = [
  { breaks: true, cardinality: "single", gaps: 2, most: Option.none() },
  { breaks: false, cardinality: "multiple", gaps: 2, most: Option.none() },
  { breaks: false, cardinality: "single", gaps: 1, most: Option.none() },
  { breaks: true, cardinality: "single", gaps: 2, most: Option.some("2") },
];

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
 * Build a gap match case's package: a manifest and an item that declares the directed pair response
 * `R` and binds it to a gap match interaction of one gap text and the case's gaps.
 *
 * @param drawn - The case.
 * @returns The package's entries.
 */
const gapPackageOf = (drawn: GapCase): PackageEntries => {
  const most = Option.match(drawn.most, {
    onNone: () => "",
    onSome: (value) => ` max-associations="${value}"`,
  });
  const gaps = Array.from(
    { length: drawn.gaps },
    (_, at) => `<qti-gap identifier="G${String(at + 1)}"/>`,
  ).join(" and ");

  return new Map([
    [
      "imsmanifest.xml",
      xml(
        '<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R0" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/></resource></resources></manifest>',
      ),
    ],
    [
      "item.xml",
      xml(
        `<qti-assessment-item xmlns="${asi}" identifier="item" title="Item" adaptive="false" time-dependent="false"><qti-response-declaration identifier="R" cardinality="${drawn.cardinality}" base-type="directedPair"/><qti-item-body><qti-gap-match-interaction response-identifier="R"${most}><qti-gap-text identifier="T" match-max="2">word</qti-gap-text><p>Put it at ${gaps}.</p></qti-gap-match-interaction></qti-item-body></qti-assessment-item>`,
      ),
    ],
  ]);
};

describe("a gap match interaction's gaps", () => {
  layer(NodeServices.layer, { excludeTestServices: true })("over a one-item package", (it) => {
    /**
     * Oracle: two implementations side by side, the law oracle's binding laws and the schema's laws
     * over the import's rows, and reading `gap-match-cardinality`'s verdict written by hand. Bound:
     * a gap match of one or two gaps bound single or multiple, with max-associations unwritten or 2.
     */
    const everyGapCase = Effect.forEach(
      gapCases,
      (drawn) =>
        Effect.scoped(
          Effect.gen(function* gapCaseHolds() {
            const label = `${String(drawn.gaps)} gaps bound ${drawn.cardinality}, max-associations ${Option.getOrElse(drawn.most, () => "unwritten")}`;
            const dir = yield* scopedPackage(gapPackageOf(drawn));
            const judgment = yield* judge(
              yield* readEntries(PackageLocation.Directory({ path: dir })),
              grammar,
              laws,
            );
            assert.strictEqual(judgment._tag, "Judged", label);

            const breaches = judgment._tag === "Judged" ? judgment.breaches : [];
            const oracle = new Set<string>(breaches.map(({ law }) => law));
            const program = yield* readProgram(
              PackageLocation.Directory({ path: dir }),
              nameOf(dir),
            );
            const host = judgeHost(previewRowsOf(program.inputs), hostLaws);
            const broken = lawNamesOf(host.broken);
            const unjudged = lawNamesOf(host.skipped);
            const shown = [
              ...Iterator.from(broken)
                .filter((law) => !oracle.has(law))
                .map((law) => `import-only-law: ${law}`),
              ...Iterator.from(oracle)
                .filter(
                  (law) =>
                    !broken.has(law) && !unjudged.has(law) && !databaseJudgedLawNames.has(law),
                )
                .map((law) => `oracle-only-law: ${law}`),
            ];

            assert.deepStrictEqual(
              shown,
              [],
              `${label}: the oracle breaks ${[...oracle].join(", ") || "no law"}; the import's rows break ${[...broken].join(", ") || "no law"}`,
            );
            assert.strictEqual(
              breaches.filter(({ law }) => law === "Binding cardinality").length,
              drawn.breaks ? 1 : 0,
              `${label}: the oracle's Binding cardinality breaches`,
            );

            /**
             * Binding cardinality reads the gaps and the most through queries the database
             * alone judges (`SingleResponseGap`, `SingleBindingMost`), so the import's rows are
             * held to what those queries read of them: a single response's gap match encloses
             * one gap at most, and its most, where it has one, is 1.
             */
            const places = nodePlacesOf(program.inputs);
            const kindAt = (path: string, start: bigint) => places.get(placeKey(path, start))?.kind;
            /**
             * A node's nearest interaction in its own document (N8), read up its parents.
             */
            const nearestOf = (path: string, start: bigint): bigint | undefined => {
              let at = places.get(placeKey(path, start));
              for (
                let up = at?.parent;
                at !== undefined && up !== undefined && up !== at.start;
                up = at?.parent
              ) {
                at = places.get(placeKey(path, up));
                if (at !== undefined && interactionKinds.some((kind) => kind === at?.kind)) {
                  return at.start;
                }
              }

              return undefined;
            };
            const rowsBreak = boundVariablesOf(program.inputs)
              .filter(
                (binding) =>
                  binding.attribute === "response-identifier" &&
                  Option.exists(
                    Option.flatMap(
                      responseOf(program.inputs, binding.path, binding.identifier),
                      ({ cardinality }) => cardinality,
                    ),
                    (held) => held === "single",
                  ) &&
                  kindAt(binding.path, binding.start) === "qti-gap-match-interaction",
              )
              .some((binding) => {
                const gaps = [...program.inputs.Choice.values()].filter(
                  (choice) =>
                    choice.path === binding.path &&
                    kindAt(choice.path, choice.start) === "qti-gap" &&
                    nearestOf(choice.path, choice.start) === binding.start,
                );
                const most = mostOf(program.inputs, binding.path, binding.start);

                return gaps.length > 1 || (most !== undefined && most !== 1n);
              });
            assert.strictEqual(
              rowsBreak,
              drawn.breaks,
              `${label}: the import's rows hold ${rowsBreak ? "" : "no "}single response bound past its gaps or its most`,
            );
          }),
        ),
      { discard: true },
    );

    it.effect(
      "break Binding cardinality where two or more bind a single response, the law oracle and the import's rows alike",
      () => everyGapCase,
    );
  });
});

/**
 * One text entry case: the cardinality of the string response it binds, and whether "BindingFit"
 * breaks, by hand from QTI 3.0.1 ASI §5.162 ("The qti-text-entry-interaction must be bound to a
 * response variable with single cardinality only"), never from `BindingFit.rows`, so a row the
 * table drops or adds is a failure here.
 */
interface TextEntryCase {
  readonly breaks: boolean;
  readonly cardinality: "multiple" | "ordered" | "single";
}

/**
 * The text entry cases: bound single, multiple and ordered.
 */
const textEntryCases: readonly TextEntryCase[] = [
  { breaks: false, cardinality: "single" },
  { breaks: true, cardinality: "multiple" },
  { breaks: true, cardinality: "ordered" },
];

/**
 * Build a text entry case's package: a manifest and an item that declares the string response `R`
 * of the case's cardinality and binds it to a text entry interaction.
 *
 * @param drawn - The case.
 * @returns The package's entries.
 */
const textEntryPackageOf = (drawn: TextEntryCase): PackageEntries =>
  new Map([
    [
      "imsmanifest.xml",
      xml(
        '<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R0" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/></resource></resources></manifest>',
      ),
    ],
    [
      "item.xml",
      xml(
        `<qti-assessment-item xmlns="${asi}" identifier="item" title="Item" adaptive="false" time-dependent="false"><qti-response-declaration identifier="R" cardinality="${drawn.cardinality}" base-type="string"/><qti-item-body><p>Write it: <qti-text-entry-interaction response-identifier="R"/></p></qti-item-body></qti-assessment-item>`,
      ),
    ],
  ]);

describe("a text entry interaction's response", () => {
  layer(NodeServices.layer, { excludeTestServices: true })("over a one-item package", (it) => {
    /**
     * Oracle: §5.162's verdict written by hand, against the law oracle and the closed `BindingFit`
     * table the schema's statements contain each binding in, which the database alone judges
     * (G12). Bound: a text entry bound to a string response of each cardinality a container of
     * strings can have.
     */
    const everyTextEntryCase = Effect.forEach(
      textEntryCases,
      (drawn) =>
        Effect.scoped(
          Effect.gen(function* textEntryCaseHolds() {
            const label = `a text entry bound ${drawn.cardinality} string`;
            const dir = yield* scopedPackage(textEntryPackageOf(drawn));
            const judgment = yield* judge(
              yield* readEntries(PackageLocation.Directory({ path: dir })),
              grammar,
              laws,
            );
            assert.strictEqual(judgment._tag, "Judged", label);

            const breaches = judgment._tag === "Judged" ? judgment.breaches : [];
            assert.deepStrictEqual(
              {
                oracle: breaches.some(({ law }) => law === "BindingFit"),
                table: !BindingFit.rows.some(
                  (fit) =>
                    fit.kind === "qti-text-entry-interaction" &&
                    fit.baseType === "string" &&
                    fit.cardinality === drawn.cardinality,
                ),
              },
              { oracle: drawn.breaks, table: drawn.breaks },
              label,
            );
          }),
        ),
      { discard: true },
    );

    it.effect(
      "break BindingFit exactly where a text entry binds a container, the law oracle and the schema's closed table alike (§5.162)",
      () => everyTextEntryCase,
    );
  });
});
