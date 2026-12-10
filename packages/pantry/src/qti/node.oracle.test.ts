/**
 * The free laws of `Node` (Q5.03): its declarations build, its checks are named by the oracle's
 * laws, its write type is the host's fields alone, and its content-order statements (N5) admit
 * exactly the state `stepOf` gives each child, over every family of the installed grammar and
 * over generated documents, and its membership checks test the handle of the node's own `Position`
 * field, as the host judge reads them. PostgreSQL judges the laws themselves.
 */
import * as g from "@bjornpagen/grizzle";
import * as gCompile from "@bjornpagen/grizzle/compile";
import nodePath from "node:path";
import { regex } from "arkregex";
import { nativeSession, openProject } from "@bjornpagen/devtools/native-api";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it, layer } from "@effect/vitest";
import { drawn as drawnCase, exhaust, explore } from "@bjornpagen/testing/explore";
import { noCoverage, required, requiredInSpace } from "@bjornpagen/testing/features";
import { array, boolean, element as elementOf, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Effect, Equal, Formatter, Option, Record as Rec, Result } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { followPairsOf, placedStep, placementOf, stepOf } from "#pantry/grammar/content.ts";
import * as install from "#pantry/grammar/install.ts";
import { grammar } from "#pantry/grammar/production.ts";
import { nonElementKinds } from "#pantry/grammar/kinds.ts";
import { readProgram } from "#pantry/import/program.ts";
import { foldGrammarOf, shredGrammarOf } from "#pantry/model/composed.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { endsOf, fold } from "#pantry/model/folds.ts";
import type { FoldedNode, FoldedRows } from "#pantry/model/folds.ts";
import { shred } from "#pantry/model/shred.ts";
import type { XdmDocument } from "#pantry/model/xdm.ts";
import { EndCharacter, Node, nodeLaws } from "#pantry/qti/node.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { anyRoot, caseHang, featuresOf, xdmDocument } from "#pantry/test/gen/xdm.ts";
import type { XdmFeature } from "#pantry/test/gen/xdm.ts";
import { choiceNode, judgedLaws, previewRowsOf } from "#pantry/test/host-judge.ts";
import type { HeldRow } from "#pantry/test/host-judge.ts";
import { admittedOf, symbolRowsOf } from "#pantry/test/indexes.ts";
import { evaluatorOf, insideDomains } from "#pantry/test/row-evaluation.ts";
import {
  documentBreaches,
  judgedAlone,
  lawNames,
  lawsOf,
  oracleRules,
  ruleOf,
} from "#pantry/test/oracle.ts";
import type { LawName } from "#pantry/test/oracle.ts";
import { asi, edit, item, itemResource, manifestOf, packageOf } from "#pantry/test/probe.ts";
import { Scratch, scratchSchema, StandInAttribute, written } from "#pantry/test/node-scratch.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { searchWidth } from "#pantry/test/settings.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * Spell a check's name as the oracle law it states: its underscores as spaces, the one change a
 * grizzle check name (ASCII letters, digits and underscores) makes to a law name, since no law name
 * holds an underscore.
 *
 * @param name - The check's name.
 * @returns The law name it spells.
 */
const lawOf = (name: string): string => name.replaceAll("_", " ");

/**
 * The oracle laws `nodeLaws` states as named checks. Every other statement is a family, a fold or a
 * containment, which a refusal names by its kind and sides (Q5.17). "E1 derived" is a check on
 * `Node` and one on `ElementType`, each relation's own.
 */
const checkedLaws: readonly LawName[] = [
  "E1 derived",
  "Foreign simple content",
  "N1 sentinel",
  "N5 Follow",
  "N5 admitted",
  "N7 Counted",
  "N7 Last",
  "N7 barred by",
];

/**
 * The package folder, `packages/pantry`, where the compiler starts.
 */
const packageRoot = nodePath.resolve(import.meta.dirname, "..", "..");

/**
 * The module of refused writes, held in memory beside `node.ts`: it is never written to disk.
 */
const refusedWritesFile = nodePath.join(import.meta.dirname, "node.refused-writes.ts");

/**
 * The lines of the module of refused writes before its writes: its imports, `leaf`, the fields the
 * host writes with no root fields, and `root`, the root fields.
 */
const refusedWritesHead = [
  'import { ChangeSet } from "@bjornpagen/grizzle";',
  'import { Node } from "#pantry/qti/node.ts";',
  'import { Scratch, written } from "#pantry/test/node-scratch.ts";',
  "const leaf = { ...written, children: [] } as const;",
  'const root = { package: "M", path: "item.xml" } as const;',
] as const;

/**
 * A write of `Node` its write type refuses: why, and the rows it inserts, written over `leaf` and
 * `root` ({@link refusedWritesHead}).
 */
interface RefusedWrite {
  readonly reason: string;
  readonly rows: string;
}

/**
 * The writes `Node`'s write type refuses, one to a line of the module of refused writes: a root
 * without its root fields, a member that names them, and each field grizzle draws, fills or derives
 * rather than the host.
 */
const refusedWrites: readonly RefusedWrite[] = [
  { reason: "The root names the root fields: its package and path.", rows: "[{ ...leaf }]" },
  {
    reason: "A member takes its root's package and path; it names neither.",
    rows: "[{ ...leaf, ...root, children: [{ ...leaf, ...root }] }]",
  },
  {
    reason: "A slot is drawn by grizzle from the nesting.",
    rows: "[{ ...leaf, ...root, at: 0n }]",
  },
  {
    reason: "A position is drawn by grizzle from the nesting.",
    rows: "[{ ...leaf, ...root, start: 0n }]",
  },
  {
    reason: "The predecessor's state is filled by grizzle along its axis.",
    rows: '[{ ...leaf, ...root, was: "0" }]',
  },
  {
    reason: "The parent is the nesting's, never the caller's.",
    rows: "[{ ...leaf, ...root, parent: 0n }]",
  },
  {
    reason: "No field copies a node's characters; the fold steps `chars`.",
    rows: '[{ ...leaf, ...root, stringPiece: "x" }]',
  },
];

/**
 * TypeScript's error 2345: an argument is not assignable to its parameter's type, here the rows
 * `insert` takes.
 */
const notAssignable = 2345;

/**
 * Type a module of pantry's held in memory, as `pnpm typecheck` types pantry: the native compiler
 * opens pantry's project with the module laid over the package's own files at `file`, and finds the
 * errors of its syntax and types.
 *
 * @param file - Where the module stands, a path in `src/` no file holds.
 * @param text - The module's text.
 * @returns The module's diagnostics, each by its code and its zero-based line.
 */
const compiledDiagnostics = Effect.fn("test.node.compiledDiagnostics")(
  function* compiledDiagnostics(file: string, text: string) {
    const api = yield* nativeSession({ cwd: packageRoot });
    const { program } = yield* openProject({
      api,
      config: nodePath.join(packageRoot, "tsconfig.json"),
      fileSystem: { files: { [file]: text }, kind: "layer" },
    });

    return [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)].map(
      (diagnostic) => ({ code: diagnostic.code, line: diagnostic.startPosition?.line ?? -1 }),
    );
  },
);

/**
 * The characters a text of the ends box is written with: a letter, one above 0x7f, one beyond the
 * Basic Multilingual Plane (a surrogate pair), the tab, the space, both line ends, and the two
 * characters of a reference's ends.
 */
const END_ALPHABET = ["a", "é", "😀", "\t", " ", "\n", "\r", "&", ";"] as const;

/**
 * Draw a text of the ends box: every text of up to three of {@link END_ALPHABET}.
 */
const endText: Gen<string> = (source) =>
  source.draw(array(elementOf(END_ALPHABET), { max: 3, min: 0 })).join("");

/**
 * How many texts {@link endText} draws.
 */
const END_TEXTS = 1 + 9 + 9 ** 2 + 9 ** 3;

describe("Node's declarations", () => {
  it("build into a schema of the closed relations they read, with stand-ins for the attribute and namespace families, and a role and login over it", () => {
    /**
     * Oracle: grizzle's own admission, which refuses a malformed description, a side over a field
     * the relation lacks and a statement over a relation the schema does not hold when the schema
     * is built. The plan's refusals (two sequences, an axis's naming, a leaving copy) are the
     * compiler's: the scratch `grizzle generate` in the slice report drafts the same schema.
     */
    const built = scratchSchema();
    const author = g.role(
      built,
      "author",
      { Node, StandInAttribute },
      { contexts: [], scope: {}, writes: { Node: "insert", StandInAttribute: "insert" } },
    );

    assert.strictEqual(built.name, "NodeScratch");
    assert.strictEqual(
      g.login(built, "scratch_app", [author], { connections: 200, workload: [] }).name,
      "scratch_app",
    );
  });

  it("names every check by an oracle law, each mapped to a rule, and states each law once on each relation", () => {
    /**
     * Oracle: the specification as a checker, the oracle's law list and its rule map
     * (`#pantry/test/oracle.ts`), which Q5.17's refusals read.
     */
    const checks = nodeLaws.flatMap((statement) =>
      statement.kind === "check"
        ? [{ checked: statement.relation.name, law: lawOf(statement.name) }]
        : [],
    );
    const placed = checks.map(({ checked, law }) => `${checked} ${law}`);

    assert.sameMembers([...new Set(checks.map(({ law }) => law))], [...checkedLaws]);
    assert.strictEqual(new Set(placed).size, placed.length);
    assert.deepStrictEqual(
      checkedLaws.filter((law) => !lawNames.includes(law)),
      [],
      "checked laws the oracle's law list leaves out",
    );
    assert.deepStrictEqual(
      checkedLaws.filter((law) => !oracleRules.includes(ruleOf(law))),
      [],
      "checked laws whose rule the oracle's rule map leaves out",
    );
  });

  /**
   * Oracle: the specification as a checker, the W5 contract's written fields (§C, with `chars`,
   * `first` and `last`, which the host writes and `E1_derived` proves, `first` and `last`
   * by reading `quotation-around-q`; the string value's fold steps `chars` itself), held by the
   * compiler: `satisfies` holds the written fields to exactly this record, a member written without
   * the root fields is accepted, and each refused write ({@link refusedWrites}) is one type error
   * at its own line of a module the native compiler types as pantry's own
   * ({@link compiledDiagnostics}).
   */
  const writeType = Effect.gen(function* writeType() {
    const fields = {
      chars: true,
      first: true,
      governor: true,
      kind: true,
      last: true,
      package: true,
      path: true,
      prefix: true,
    } as const satisfies Record<keyof g.Addition<typeof Node>, true>;
    const leaf = { ...written, children: [] } as const;
    const root = { package: "M", path: "item.xml" } as const;
    const accepted = g.ChangeSet.empty(Scratch).insert(Node, [
      { ...leaf, ...root, children: [leaf], kind: "document" },
    ]);
    const diagnostics = yield* compiledDiagnostics(
      refusedWritesFile,
      [
        ...refusedWritesHead,
        ...refusedWrites.map(({ rows }) => `ChangeSet.empty(Scratch).insert(Node, ${rows});`),
      ].join("\n"),
    );

    assert.lengthOf(Object.keys(fields), 8);
    assert.isDefined(accepted);
    assert.deepStrictEqual(
      diagnostics.map(({ code, line }) => ({
        code,
        reason:
          refusedWrites[line - refusedWritesHead.length]?.reason ??
          `line ${line}: no refused write`,
      })),
      refusedWrites.map(({ reason }) => ({ code: notAssignable, reason })),
      "each refused write is one error, TS2345, its rows not assignable to Node's write type, at its own line, and no other line of the module fails",
    );
  });

  it.effect(
    "types a write as the host's fields alone, the root field required on the root and supplied below it, and no field grizzle draws or fills",
    () => writeType,
  );

  it.effect(
    `types each end of a node's characters as at most one code point, and writes each as the first or last of its characters: ${String(END_TEXTS)} texts`,
    (ctx) =>
      Effect.andThen(
        boxHolds(endText, END_TEXTS),
        searched(
          ctx,
          exhaust(
            {
              box: "every text of up to three of a, é, U+1F600, the tab, the space, a line feed, a carriage return, & and ;",
              caseHang,
              concurrency: searchWidth,
              coverage: requiredInSpace<"one end" | "no end">(["one end", "no end"]),
              generator: endText,
              literal: (text) => JSON.stringify(text),
              oracle: {
                kind: "specification",
                name: "reading `quotation-around-q`'s ends: EndCharacter's pattern read by JavaScript's engine under grizzle's flags su (`.` one code point, a line end among them) admits a text exactly when Array.from splits it into at most one code point, and endsOf gives its first and last code points, the empty text for none",
              },
              suite: "qti/node-ends",
            },
            (chars, c) =>
              Effect.sync(() => {
                const end = regex.as(
                  EndCharacter.patterns[0].source,
                  EndCharacter.patterns[0].flags,
                );
                const points = Array.from(chars, String);
                c.note(points.length <= 1 ? "one end" : "no end");

                assert.strictEqual(end.test(chars), points.length <= 1, JSON.stringify(chars));
                assert.deepStrictEqual(
                  endsOf(chars),
                  { first: points[0] ?? "", last: points.at(-1) ?? "" },
                  JSON.stringify(chars),
                );
              }),
          ),
        ),
      ),
  );
});

/**
 * The installed admission maps spelled out as (parent, child) → position rows.
 */
const admitted = admittedOf(install.ContentModelOf, install.AdmissionIn);

/**
 * The admission maps' rows as installed (`admittedOf`), by family, each kind's position.
 */
const childGrammar: ReadonlyMap<string, ReadonlyMap<string, string>> = (() => {
  const byFamily = new Map<string, Map<string, string>>();
  for (const { child, parent, position } of admitted) {
    byFamily.set(parent, (byFamily.get(parent) ?? new Map<string, string>()).set(child, position));
  }

  return byFamily;
})();

/**
 * `ContentModelOf`'s rows as installed: each family's content model.
 */
const contentModelOf: ReadonlyMap<string, string> = new Map(
  install.ContentModelOf.rows.map(({ model, parent }) => [parent, model]),
);

/**
 * `ModelPositions`'s rows as installed: each model's position count, its start 0 included.
 */
const modelPositions: ReadonlyMap<string, number> = new Map(
  install.ModelPositions.rows.map(({ model, positions }) => [model, Number(positions)]),
);

/**
 * The transitions `FollowSetOf` and `FollowMember` install, each `<model> <from> <to>`.
 */
const transitions = followPairsOf({
  followMember: install.FollowMember,
  followSetOf: install.FollowSetOf,
});

/**
 * The installed transitions as a set of `<model> <from> <to>`.
 */
const follow: ReadonlySet<string> = new Set(
  transitions.map(({ from, model, to }) => `${model} ${from} ${to}`),
);

/**
 * `SharedModelOf`'s rows as installed: each shared family's model. Most families have none.
 */
const sharedModelOf: ReadonlyMap<string, string> = new Map(
  install.SharedModelOf.rows.map(({ model, parent }) => [parent, model]),
);

/**
 * The installed symbol sets spelled out (`symbolRowsOf`), by `<model> <kind>`: the positions a
 * shared model names the kind at.
 */
const symbol: ReadonlyMap<string, readonly string[]> = (() => {
  const byKind = new Map<string, string[]>();
  for (const { kind, model, position } of symbolRowsOf(install.SymbolSetOf, install.SymbolMember)) {
    const key = `${model} ${kind}`;
    byKind.set(key, [...(byKind.get(key) ?? []), position]);
  }

  return byKind;
})();

/**
 * The kinds that are no element, as a set.
 */
const nonElements: ReadonlySet<string> = new Set(nonElementKinds);

/**
 * List the states `node.ts`'s N5 statements admit for a member: the states `s` with `N5_admitted`
 * and `N5_Follow` true of (parent, kind, was, s), read off the installed rows. A
 * positioned member (an element, or character data a particle names) holds its position where
 * `Follow` steps to it, a shared kind each `Symbol` position `Follow` steps to, and other character
 * data its predecessor's state.
 *
 * @param key - The member.
 * @param key.parent - Its parent's kind.
 * @param key.kind - Its kind.
 * @param was - Its predecessor's state.
 * @returns The admitted states, each once.
 */
const lawfulStates = (
  key: { readonly kind: string; readonly parent: string },
  was: string,
): readonly string[] => {
  const family = key.parent;
  const position = childGrammar.get(family)?.get(key.kind);
  if (position === undefined) {
    return [];
  }

  const model = contentModelOf.get(family) ?? "";
  const follows = (state: string) => follow.has(`${model} ${was} ${state}`);
  if (position !== "0") {
    return follows(position) ? [position] : [];
  }

  if (nonElements.has(key.kind)) {
    return [was];
  }

  return Option.match(Option.fromUndefinedOr(sharedModelOf.get(family)), {
    onNone: () => [],
    onSome: (shared) => (symbol.get(`${shared} ${key.kind}`) ?? []).filter(follows),
  });
};

/**
 * A family of the installed grammar: a parent kind `ChildGrammar` admits a child under.
 */
interface Family {
  readonly parent: string;
}

/**
 * Every family whose admission map admits a child, in `ContentModelOf`'s order.
 */
const families: readonly [Family, ...Family[]] = (() => {
  const seen = new Map<string, Family>();
  for (const { parent } of admitted) {
    seen.set(parent, { parent });
  }

  const [first, ...rest] = [...seen.values()];
  if (first === undefined) {
    throw new Error("The installed admission maps admit no child, so N5 has no family to judge.");
  }

  return [first, ...rest];
})();

/**
 * What the exhaustion of N5's families notes: a family with a shared model, one with character data
 * a particle names (the doctype, SSML's text), a step no state admits, and character data carrying
 * its predecessor's state.
 */
type StepSituation =
  | "shared family"
  | "positioned character data"
  | "unfollowed step"
  | "carried state";

/**
 * What a search over generated documents notes: the generator's features, character data a
 * particle names, and a shared kind's child.
 */
type DocumentSituation = XdmFeature | "positioned character data" | "shared kind";

/**
 * Fold a generated document, which is total on the documents the generator builds.
 *
 * @param document - The document.
 * @returns Its folded nodes; a defect when the fold refuses it.
 */
const foldedNodes = (document: XdmDocument<Composed>) =>
  Effect.orDie(Effect.fromResult(fold(document, foldGrammarOf(grammar)))).pipe(
    Effect.map(({ nodes }) => nodes),
  );

/**
 * Read a member's key as the N5 statements read it.
 *
 * @param node - The member's folded row.
 * @returns Its parent kind and kind.
 */
const keyOf = (node: FoldedNode<Composed>) => ({ kind: node.kind, parent: node.parentKind });

/**
 * `FollowSetOf`'s rows as installed: each (model, state)'s follow set, by `<model> <from>`.
 */
const followSetAt: ReadonlyMap<string, string> = new Map(
  install.FollowSetOf.rows.map(({ from, model, set }) => [`${model} ${from}`, set]),
);

/**
 * `SymbolSetOf`'s rows as installed: each (shared model, kind)'s symbol set, by `<model> <kind>`.
 */
const symbolSetAt: ReadonlyMap<string, string> = new Map(
  install.SymbolSetOf.rows.map(({ kind, model, set }) => [`${model} ${kind}`, set]),
);

/**
 * `SharedStep`'s rows as installed: the one position a follow set and a symbol set share, by
 * `<follow> <symbols>`.
 */
const sharedStepAt: ReadonlyMap<string, string> = new Map(
  install.SharedStep.rows.map(({ follow: followSet, symbols, to }) => [
    `${followSet} ${symbols}`,
    to,
  ]),
);

/**
 * `SymbolMember`'s rows as installed, each `<set> <position>`.
 */
const symbolMemberAt: ReadonlySet<string> = new Set(
  install.SymbolMember.rows.map(({ position, set }) => `${set} ${position}`),
);

/**
 * `SymbolFirst`'s rows as installed: each symbol set's first position.
 */
const symbolFirstAt: ReadonlyMap<string, string> = new Map(
  install.SymbolFirst.rows.map(({ position, set }) => [set, position]),
);

/**
 * Read a member's state as `Node.state`'s generation states it (`#pantry/qti/node.ts`), over the
 * installed rows: its predecessor's where its parent admits no such kind, the position its kind's
 * particle names, its predecessor's for character data no particle names, and for a kind several
 * particles name the one of its positions its predecessor's follow set holds (`SharedStep`), else
 * its predecessor's state where that is one of them, else the first (`SymbolFirst`).
 *
 * @param key - The member.
 * @param key.parent - Its parent's kind.
 * @param key.kind - Its kind.
 * @param was - Its predecessor's state.
 * @returns The state, none where an installed row the generation reads is missing.
 */
const generatedState = (
  key: { readonly kind: string; readonly parent: string },
  was: string,
): Option.Option<string> => {
  const position = childGrammar.get(key.parent)?.get(key.kind);
  if (position === undefined) {
    return Option.some(was);
  }

  if (position !== "0") {
    return Option.some(position);
  }

  const shared = sharedModelOf.get(key.parent);
  const symbols = shared === undefined ? undefined : symbolSetAt.get(`${shared} ${key.kind}`);
  if (symbols === undefined) {
    return Option.some(was);
  }

  const followSet = followSetAt.get(`${contentModelOf.get(key.parent) ?? ""} ${was}`);
  const stepped = followSet === undefined ? undefined : sharedStepAt.get(`${followSet} ${symbols}`);
  if (stepped !== undefined) {
    return Option.some(stepped);
  }

  return symbolMemberAt.has(`${symbols} ${was}`)
    ? Option.some(was)
    : Option.fromUndefinedOr(symbolFirstAt.get(symbols));
};

/**
 * Read the state the host stepped a member to before the database generated it (the importer's
 * fold): `placedStep`'s where it gives one, else the state its placement claims, so that N5 refuses
 * the member by name (an `at` member its one position, a `carries` one its predecessor's, a
 * `shared` one its predecessor's where that is one of its positions, else its first), and its
 * predecessor's where its parent admits no such kind.
 *
 * @param key - The member.
 * @param key.parent - Its parent's kind.
 * @param key.kind - Its kind.
 * @param was - Its predecessor's state.
 * @returns The state.
 */
const steppedState = (
  key: { readonly kind: string; readonly parent: string },
  was: number,
): string =>
  String(
    Option.match(placementOf(grammar, { child: key.kind, parent: key.parent }), {
      onNone: () => was,
      onSome: (placement) =>
        Option.getOrElse(
          placedStep(grammar.content, { child: key.kind, parent: key.parent }, placement, was),
          () => {
            switch (placement._tag) {
              case "at": {
                return placement.position;
              }
              case "carries": {
                return was;
              }
              case "shared": {
                return placement.positions.includes(was) ? was : placement.positions[0];
              }
            }
          },
        ),
    }),
  );

describe("N5, content order", () => {
  it.effect(
    "admits exactly stepOf's state for every child kind of every family from every state",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every family ChildGrammar admits a child under (1,276), every state of its model (0 to its position count less 1), every kind it admits: 2,492,424 (family, state, kind) triples at the pinned grammar, 654,636 of them in the 46 families with a shared kind",
            caseHang: "60 seconds",
            concurrency: searchWidth,
            coverage: requiredInSpace<StepSituation>([
              "shared family",
              "positioned character data",
              "unfollowed step",
              "carried state",
            ]),
            generator: elementOf(families),
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "content.ts stepOf, which steps the composed grammar's automata keyed by parent, against the N5 statements (lawfulStates), which read install.ts's rows keyed by content model: they agree exactly when N5_admitted and N5_Follow leave each child one lawful state, the host's, and none where the host has none, which Unique Particle Attribution promises (plan §1.3 N5, C5)",
            },
            suite: "qti/node-n5-families",
          },
          ({ parent }, c) =>
            Effect.sync(() => {
              const family = parent;
              const positions = modelPositions.get(contentModelOf.get(family) ?? "") ?? 1;
              if (sharedModelOf.has(family)) {
                c.note("shared family");
              }

              for (const [kind, position] of childGrammar.get(family) ?? []) {
                if (nonElements.has(kind) && position !== "0") {
                  c.note("positioned character data");
                }

                for (let was = 0; was < positions; was += 1) {
                  const lawful = lawfulStates({ kind, parent }, String(was));
                  const lawfulSteps = lawful.map(Number);
                  const stepped = stepOf(grammar, { child: kind, parent }, was);
                  if (lawful.length === 0) {
                    c.note("unfollowed step");
                  } else if (nonElements.has(kind) && position === "0") {
                    c.note("carried state");
                  }

                  if (lawfulSteps.length > 1 || !Equal.equals(stepped, Arr.head(lawfulSteps))) {
                    assert.fail(
                      `${kind} under ${parent} from state ${String(was)}: N5 admits [${lawful.join(", ")}], stepOf gives ${Formatter.format(stepped)}`,
                    );
                  }
                }
              }
            }),
        ),
      ),
  );

  it.effect(
    "generates the state the host stepped each child to, for every child kind of every family from every state",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every family ChildGrammar admits a child under, every state of its model, every kind it admits, as the N5 families' box",
            caseHang: "60 seconds",
            concurrency: searchWidth,
            coverage: requiredInSpace<StepSituation>([
              "shared family",
              "positioned character data",
              "unfollowed step",
              "carried state",
            ]),
            generator: elementOf(families),
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "content.ts placementOf and placedStep, with the state a placement claims where no position follows (the importer's fold before the database generated the state), against Node.state's generation over install.ts's SharedStep, SymbolFirst and the content model rows",
            },
            suite: "qti/node-generated-state",
          },
          ({ parent }, c) =>
            Effect.sync(() => {
              const positions = modelPositions.get(contentModelOf.get(parent) ?? "") ?? 1;
              if (sharedModelOf.has(parent)) {
                c.note("shared family");
              }

              for (const [kind, position] of childGrammar.get(parent) ?? []) {
                if (nonElements.has(kind) && position !== "0") {
                  c.note("positioned character data");
                }

                for (let was = 0; was < positions; was += 1) {
                  if (lawfulStates({ kind, parent }, String(was)).length === 0) {
                    c.note("unfollowed step");
                  } else if (nonElements.has(kind) && position === "0") {
                    c.note("carried state");
                  }

                  const generated = generatedState({ kind, parent }, String(was));
                  const host = steppedState({ kind, parent }, was);
                  if (!Option.contains(generated, host)) {
                    assert.fail(
                      `${kind} under ${parent} from state ${String(was)}: the generation gives ${Formatter.format(generated)}, the host stepped ${host}`,
                    );
                  }
                }
              }
            }),
        ),
      ),
  );

  it.effect(
    "holds of the state the host's fold writes on every member of a generated document",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: required<DocumentSituation>(["doctype", "positioned character data"], {
              cases: 300,
              sense: notesOnly,
            }),
            draw: drawnCase(xdmDocument(grammar, new Set(), anyRoot)),
            floor: 75,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "node.ts's N5 statements (lawfulStates over the installed rows, and the predecessor copy) over the rows fold writes through stepOf, on trees of up to 200 nodes and depth 7; the brief's split by kind (¬element ∨ state = was) is counted beside it, since it refuses the state of every doctype and of SSML's text in ssml:speak",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "qti/node-n5-documents",
          },
          ({ document }, c) =>
            Effect.gen(function* hostState() {
              c.noteAll(featuresOf(document));

              const nodes = yield* foldedNodes(document);
              const bySlot = new Map(nodes.map((node) => [`${node.parent} ${node.at}`, node]));
              for (const node of nodes.filter(({ start }) => start > 0n)) {
                const state = String(node.derived.state);
                const position = childGrammar.get(node.parentKind)?.get(node.kind);
                if (nonElements.has(node.kind) && position !== undefined && position !== "0") {
                  c.note("positioned character data");
                }

                if (!nonElements.has(node.kind) && position === "0") {
                  c.note("shared kind");
                }

                const predecessor = bySlot.get(`${node.parent} ${node.at - 1n}`);

                assert.deepStrictEqual(lawfulStates(keyOf(node), String(node.was)), [state]);
                assert.strictEqual(
                  node.was,
                  node.at === 0n ? 0 : (predecessor?.derived.state ?? Number.NaN),
                );
              }
            }),
        ),
      ),
  );
});

/**
 * The oracle's tables over the composed grammar, built once.
 */
const oracleLaws = lawsOf(grammar);

/**
 * XML Schema's instance namespace, which `xsi:type` is in.
 */
const xsiNamespace = "http://www.w3.org/2001/XMLSchema-instance";

/**
 * XML Schema's namespace, its built-in types'.
 */
const xsNamespace = "http://www.w3.org/2001/XMLSchema";

/**
 * Write a test whose one section holds the given content before its item ref, with a foreign
 * namespace bound to `f` and XML Schema's two to `xsi` and `xs`.
 *
 * @param section - The section's content before its item ref.
 * @returns The test's text.
 */
const sectionTest = (section: string): string =>
  `<qti-assessment-test xmlns="${asi}" xmlns:f="urn:f" xmlns:xsi="${xsiNamespace}" xmlns:xs="${xsNamespace}" identifier="t" title="t"><qti-test-part identifier="p" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="s" title="s" visible="true">${section}<qti-assessment-item-ref identifier="i" href="i.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;

/**
 * Write an item whose one custom interaction holds the given children in its extension slot, which
 * the XSD's `grpAnyLax.any` makes `##any lax` (`CustomInteractionDType`): a QTI element there that
 * no global declares is an own-namespace element, one in no namespace is admitted too, and an HTML
 * global is read as its kind.
 *
 * @param children - The custom interaction's content as written.
 * @returns The item's text.
 */
const customItem = (children: string): string =>
  `<qti-assessment-item xmlns="${asi}" identifier="item" title="Item" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/><qti-item-body><div><qti-custom-interaction response-identifier="RESPONSE">${children}</qti-custom-interaction></div></qti-item-body></qti-assessment-item>`;

/**
 * A type no element under a QTI parent may name: the first of `TypeAvailable`'s types whose
 * namespaces leave QTI's own out, a type of the content-packaging set (spec reading
 * `wildcard-global-declarations`).
 */
const otherSetType =
  install.TypeAvailable.rows.find(({ namespaces }) => !regex.as(namespaces, "u").test(asi))?.type ??
  assert.fail("TypeAvailable holds no type outside QTI's schema set");

/**
 * Edit the one foreign element of a kind in a document's folded rows, and its name row.
 *
 * @param rows - The rows.
 * @param kind - The element's kind.
 * @param node - The fields of its node to replace.
 * @param name - The fields of its `OpenElementName` row to replace.
 * @returns The edited rows.
 */
const editedForeign = (
  rows: FoldedRows<Composed>,
  kind: string,
  node: Partial<Pick<FoldedNode<Composed>, "governs" | "prefix">>,
  name: { readonly local?: string },
): FoldedRows<Composed> => {
  const target = rows.nodes.find((held) => held.kind === kind);
  assert.isDefined(target, kind);

  return {
    ...rows,
    nodes: rows.nodes.map((held) => (held.start === target.start ? { ...held, ...node } : held)),
    openElementNames: rows.openElementNames.map((held) =>
      held.start === target.start ? { ...held, ...name } : held,
    ),
  };
};

/**
 * A foreign law's witness: a lawful document, and the corruption of it that breaks the law, a
 * second document or an edit of its rows.
 */
interface ForeignWitness {
  readonly corrupt:
    | { readonly _tag: "document"; readonly xml: string }
    | {
        readonly _tag: "edit";
        readonly edit: (rows: FoldedRows<Composed>) => FoldedRows<Composed>;
      };
  readonly lawful: string;
}

/**
 * Each law over foreign elements, the class, the canonical name, simple content, strictness and the
 * available type, with its witness: each corruption breaks its law by the clause the law states
 * (XML Schema 1.0 Part 1 §3.3.4 clause 3.1.2, §3.10.4 clause 2, §3.3.4 clauses 1.1.1 and 1.2, and
 * Namespaces in XML 1.0 §5 and §6.2).
 */
const foreignWitnesses = {
  "Foreign element class": {
    corrupt: {
      _tag: "edit",
      edit: (rows) => editedForeign(rows, "no-namespace-element", { prefix: "p" }, {}),
    },
    lawful: customItem(`<foo xmlns=""/><qti-variable/>`),
  },
  "Foreign simple content": {
    corrupt: {
      _tag: "document",
      xml: sectionTest(
        `<qti-selection select="1"><f:x xsi:type="xs:string">a<f:y/></f:x></qti-selection>`,
      ),
    },
    lawful: sectionTest(
      `<qti-selection select="1"><f:x xsi:type="xs:string">a</f:x></qti-selection>`,
    ),
  },
  "OpenElementName canonical": {
    corrupt: {
      _tag: "edit",
      edit: (rows) => editedForeign(rows, "own-namespace-element", {}, { local: "div" }),
    },
    lawful: customItem(`<foo xmlns=""/><qti-variable/>`),
  },
  "Strictly held": {
    corrupt: {
      _tag: "edit",
      edit: (rows) => editedForeign(rows, "foreign-element", { governs: Option.none() }, {}),
    },
    lawful: `<qti-assessment-item xmlns="${asi}" xmlns:f="urn:f" xmlns:xsi="${xsiNamespace}" xmlns:xs="${xsNamespace}" identifier="item" title="Item" time-dependent="false" adaptive="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/><qti-companion-materials-info><f:x xsi:type="xs:string"/></qti-companion-materials-info><qti-item-body><p>x</p></qti-item-body></qti-assessment-item>`,
  },
  "XsiType available": {
    corrupt: {
      _tag: "edit",
      edit: (rows) =>
        editedForeign(rows, "foreign-element", { governs: Option.some(otherSetType) }, {}),
    },
    lawful: sectionTest(
      `<qti-selection select="1"><f:x xmlns:q="${asi}" xsi:type="q:IdentifierDType">a1</f:x></qti-selection>`,
    ),
  },
} as const satisfies Readonly<Partial<Record<LawName, ForeignWitness>>>;

/**
 * The laws {@link foreignWitnesses} witnesses, as its keys list them.
 */
const witnessedLaws = Rec.keys(foreignWitnesses);

/**
 * The laws over foreign elements, every one {@link foreignWitnesses} witnesses.
 */
const foreignLawNames = Arr.isReadonlyArrayNonEmpty(witnessedLaws)
  ? witnessedLaws
  : assert.fail("no foreign law is witnessed");

/**
 * The same, as a set.
 */
const foreignLaws: ReadonlySet<string> = new Set(foreignLawNames);

/**
 * A case of the witness box: a foreign law, and whether its witness is taken corrupted.
 */
interface ForeignCase {
  readonly corrupted: boolean;
  readonly law: (typeof foreignLawNames)[number];
}

/**
 * Draw a case of the witness box: every foreign law's lawful document and its corruption.
 */
const foreignCase: Gen<ForeignCase> = (source) => ({
  corrupted: source.draw(boolean),
  law: source.draw(elementOf(foreignLawNames)),
});

/**
 * How many cases {@link foreignCase} draws: 5 laws, lawful and corrupted.
 */
const FOREIGN_CASES = 5 * 2;

/**
 * Shred and fold a document in 3.0.1.
 *
 * @param xml - The document's text.
 * @returns Its folded rows; a defect when it is not read.
 */
const foldedOf = (xml: string) =>
  Effect.gen(function* folded() {
    const read = yield* Effect.orDie(readXml(new TextEncoder().encode(xml)));
    const tree = yield* Effect.orDie(shred(read, shredGrammarOf(grammar)));

    return yield* Effect.orDie(Effect.fromResult(fold(tree, foldGrammarOf(grammar))));
  });

describe("the foreign element laws, by the host oracle", () => {
  it.effect(
    `finds no foreign law broken in each lawful document, and exactly the case's law in its corruption: ${String(FOREIGN_CASES)} documents`,
    (ctx) =>
      Effect.andThen(
        boxHolds(foreignCase, FOREIGN_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every law over foreign elements, its witness's lawful document and its corruption",
              caseHang,
              coverage: noCoverage,
              generator: foreignCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "each witness's construction by the clause its law states (XML Schema 1.0 Part 1 §3.3.4 clause 3.1.2, §3.10.4 clause 2, §3.3.4 clauses 1.1.1 and 1.2, Namespaces in XML 1.0 §5 and §6.2): a lawful document breaks no foreign law, and its corruption its own law alone, by the host law model (documentBreaches of #pantry/test/oracle.ts), which predicts PostgreSQL's refusals of node.ts's and chardata.ts's checks",
              },
              suite: "qti/node-foreign-laws",
            },
            ({ corrupted, law }) =>
              Effect.gen(function* foreign() {
                const { corrupt, lawful } = foreignWitnesses[law];
                const rows = yield* foldedOf(lawful);
                const corruptedRows =
                  corrupt._tag === "document"
                    ? foldedOf(corrupt.xml)
                    : Effect.succeed(corrupt.edit(rows));
                const judged = corrupted ? yield* corruptedRows : rows;

                const found = documentBreaches("case.xml", judged, oracleLaws, judgedAlone)
                  .map((breach) => breach.law)
                  .filter((name) => foreignLaws.has(name));
                const shown = `${law}: its ${corrupted ? "corruption" : "lawful document"}, breaking ${found.join(", ") || "none"}`;

                assert.strictEqual(found.includes(law), corrupted, shown);
                assert.deepStrictEqual(
                  found.filter((name) => name !== law),
                  [],
                  shown,
                );
              }),
          ),
        ),
      ),
  );
});

/**
 * Find a family of the installed grammar whose parent's model admits an element child kind at a
 * position the predicate holds.
 *
 * @param holds - Whether a family's child kind at its position is the one sought.
 * @returns The family, its content model, a state that model steps from, and the kind.
 * @throws {Error} When no family holds such a kind, which no installed grammar lacks.
 */
const familyWith = (holds: (family: Family, kind: string, position: string) => boolean) => {
  for (const at of families) {
    const family = at.parent;
    const model = contentModelOf.get(family) ?? "";
    const kind = [...(childGrammar.get(family) ?? [])].find(
      ([child, position]) => !nonElements.has(child) && holds(at, child, position),
    )?.[0];
    const from = transitions.find((row) => row.model === model)?.from;
    if (kind !== undefined && from !== undefined) {
      return { ...at, from, kind, model };
    }
  }

  throw new Error(
    "No family of the installed grammar holds the element child the membership laws are judged on.",
  );
};

/**
 * A family whose shared model names an element child kind at position 0, for N5 admitted's
 * `Symbol` read and the other checks.
 */
const sharedFamily = familyWith(
  ({ parent }, _, position) => position === "0" && sharedModelOf.has(parent),
);

/**
 * A membership over a node's own `Position` field: its law, whether a whole row meets it as
 * grizzle's evaluator judges the law over it, the field whose handle it tests, and the set it
 * tests the handle in, read off `install.ts`'s rows. Every other field of its row reaches the
 * membership, and each other `Position` field holds the state the family steps from, so a
 * membership of another `Position` field would give one verdict for every handle. `over` is the
 * handles a stored row's field can hold, the ones the membership is judged at.
 */
interface Membership {
  readonly field: "lastState";
  readonly held: ReadonlySet<string>;
  readonly law: "N7 Last";
  readonly meets: (row: HeldRow) => boolean;
  readonly over: ReadonlySet<string>;
  readonly row: HeldRow;
}

/**
 * Grizzle's evaluator of `Qti`'s rows.
 */
const evaluate = evaluatorOf(Qti);

/**
 * N7 Counted's key over the capped children, `(package, path, parent, state)` of the element
 * members its selection holds, as the host judges it: the one key of `Node` over those fields, a
 * family's children named by their document's key and their parent's start.
 */
const cappedKey = (() => {
  const [side, ...more] = judgedLaws(Qti).flatMap((law) =>
    law.kind === "key" &&
    law.side.relation === "Node" &&
    law.side.selection.kind === "selected" &&
    law.side.law.terms.map(({ field }) => field).join(" ") === "package path parent state"
      ? [law.side.selection.source]
      : [],
  );
  if (side === undefined || more.length > 0) {
    throw new Error(
      `Qti states ${String(more.length + (side === undefined ? 0 : 1))} keys of Node over (package, path, parent, state), and N7 Counted's capped children are the one.`,
    );
  }

  return side;
})();

/**
 * The row sources these tests evaluate rows of, each as a row source of `Qti`: `Node`, whose every
 * check grizzle's evaluator judges over a row, and N7 Counted's capped children ({@link
 * cappedKey}).
 */
interface Sources {
  readonly capped: gCompile.RowSource<typeof Qti>;
  readonly node: g.RelationOf<typeof Qti>;
}

/**
 * The row sources ({@link Sources}).
 */
const sources: Sources = { capped: cappedKey, node: Qti.relations.Node };

/**
 * The checks of `Node` these tests judge, by law, each read off a row's evaluation by the name the
 * schema declares.
 *
 * @param evaluation - A row's evaluation as a row of `Node`.
 * @returns Each law's verdict.
 */
const nodeChecks = ({ checks }: gCompile.RowEvaluation<typeof Qti, g.RelationOf<typeof Qti>>) => ({
  "N5 Follow": checks.N5_Follow,
  "N5 admitted": checks.N5_admitted,
  "N7 Last": checks.N7_Last,
});

/**
 * Read a check of `Node` as grizzle's evaluator judges it: a row holds it where its predicate is
 * true, as PostgreSQL's CHECK holds it.
 *
 * @param law - The check's law.
 * @returns Whether a whole row holds it; the case fails where a domain refuses the row or the host
 *   leaves the check unevaluated.
 */
const nodeCheck =
  (law: keyof ReturnType<typeof nodeChecks>) =>
  (row: HeldRow): boolean => {
    const evaluation = evaluate(
      sources.node,
      insideDomains(evaluate.admit(sources.node, row), law),
    );
    const verdict = nodeChecks(evaluation)[law];

    return Result.isSuccess(verdict)
      ? verdict.success === "holds"
      : assert.fail(`${law}: ${verdict.failure.why}`);
  };

/**
 * The whole row of a member element child of a family, every `Position` field the state its model
 * steps from, every other field a choice's (`#pantry/test/host-judge.ts` `choiceNode`).
 *
 * @param family - The family and its child kind.
 * @returns The row.
 */
const childRow = ({ from, kind, parent }: ReturnType<typeof familyWith>): HeldRow => ({
  ...choiceNode,
  kind,
  lastState: from,
  parentKind: parent,
  start: 1n,
  state: from,
  was: from,
});

/**
 * The membership of `node.ts` over a written `Position` field: N7 Last's `{lastState} ⊆
 * Last(model)` for the parent's own row. It is judged over its model's own states alone: it reads
 * `FollowSetOf.at("ends", model, lastState)`, NULL at a state no `FollowSetOf` row of the model
 * holds, which breaks the check, as PostgreSQL's `CHECK` does; and no stored row holds such a
 * state, since N5 and "N7 last slot" admit only the model's own. A node's own `state` is generated
 * (`#pantry/qti/node.ts`), so no row holds a state its generation does not give: N5 Follow's,
 * N5 admitted's and N7 Counted's memberships over it are read through the generation, which
 * "generates the state the host stepped each child to" holds for every family, state and kind.
 */
const memberships: readonly Membership[] = [
  {
    field: "lastState",
    held: new Set(
      install.FollowSetOf.rows
        .filter(({ ends, model }) => ends && model === sharedFamily.model)
        .map(({ from }) => from),
    ),
    law: "N7 Last",
    meets: nodeCheck("N7 Last"),
    over: new Set(
      install.FollowSetOf.rows
        .filter(({ model }) => model === sharedFamily.model)
        .map(({ from }) => from),
    ),
    row: { ...childRow(sharedFamily), kind: sharedFamily.parent },
  },
];

/**
 * What the exhaustion of the memberships notes: each law's verdict on a handle its set holds and
 * on one it does not.
 */
type MembershipSituation = `N7 Last ${"held" | "not held"}`;

describe("the memberships of a node's own position, by the host judge", () => {
  it.effect(
    "meet a node exactly where the handle of its own Position field is in the tested set, every handle exhausted",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: `every handle of Position, ${install.Position.handles.length}, in N7 Last's membership, judged at the handles its field can hold`,
            caseHang,
            concurrency: searchWidth,
            coverage: requiredInSpace<MembershipSituation>(["N7 Last held", "N7 Last not held"]),
            generator: int(0, install.Position.handles.length - 1),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the meaning of the diagonal Bits.singleton replaced: {h} ⊆ S exactly where h ∈ S, S read off install.ts's rows, over the predicates grizzle keeps for the laws, evaluated on the host (#pantry/test/key-copies.ts)",
            },
            suite: "qti/node-memberships",
          },
          (code, c) =>
            Effect.sync(() => {
              const handle = install.Position.handles[code] ?? "";
              for (const { field, held, law, meets, row } of memberships.filter(({ over }) =>
                over.has(handle),
              )) {
                const expected = held.has(handle);
                c.note(`${law} ${expected ? "held" : "not held"}`);
                assert.strictEqual(
                  meets({ ...row, [field]: handle }),
                  expected,
                  `${law} with ${field} ${handle} in ${Formatter.format(row)}`,
                );
              }
            }),
        ),
      ),
  );
});

/**
 * The two content-order checks of a member, as grizzle's evaluator judges them over a row the
 * import's write stores: a row holds a check only where its predicate is true, and a predicate a
 * closed read at a key no row holds leaves NULL is refused, as PostgreSQL's CHECK refuses it.
 */
const contentOrderChecks = (["N5 Follow", "N5 admitted"] as const).map((law) => ({
  holds: nodeCheck(law),
  law,
}));

/**
 * A package whose item holds character data under a parent the grammar does not admit it under:
 * the name of the fixture it stands for, the parent, and the item's text.
 */
interface UnadmittedText {
  readonly item: string;
  readonly name: string;
  readonly parent: string;
}

/**
 * The cases: `math-text-in-mfrac` (a fixture of the deleted `fixtures.mathml.ts`), text before an
 * `m:mfrac`'s two arguments, whose model is element-only (MathML 3, §3.2.1: character data only in
 * token elements); and `pci-markup-text` (`fixtures.ts`), text in a PCI's `qti-interaction-markup`.
 */
const unadmittedTexts: readonly UnadmittedText[] = [
  {
    item: edit(
      edit(
        item,
        "<qti-assessment-item xmlns=",
        '<qti-assessment-item xmlns:m="http://www.w3.org/1998/Math/MathML" xmlns=',
      ),
      '<p id="intro">Pick one.</p>',
      '<p id="intro">Pick one.</p><m:math><m:mfrac>text<m:mi>a</m:mi><m:mi>b</m:mi></m:mfrac></m:math>',
    ),
    name: "math-text-in-mfrac",
    parent: "m:mfrac",
  },
  {
    item: edit(
      item,
      '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">\n      <qti-simple-choice identifier="A">A</qti-simple-choice>\n      <qti-simple-choice identifier="B">B</qti-simple-choice>\n    </qti-choice-interaction>',
      '<qti-portable-custom-interaction response-identifier="RESPONSE" module="m" custom-interaction-type-identifier="t"><qti-interaction-modules><qti-interaction-module id="m"/></qti-interaction-modules><qti-interaction-markup>Tap</qti-interaction-markup></qti-portable-custom-interaction>',
    ),
    name: "pci-markup-text",
    parent: "qti-interaction-markup",
  },
];

layer(NodeServices.layer, { excludeTestServices: true })(
  "a member its parent does not admit, by the schema's content-order checks over the import's rows",
  (judging) => {
    for (const { item: text, name, parent } of unadmittedTexts) {
      judging.effect(`${name} breaks N5 admitted alone, N5 Follow true on its text`, () =>
        Effect.scoped(
          Effect.gen(function* unadmittedText() {
            const files = {
              "imsmanifest.xml": manifestOf(itemResource),
              "item.xml": text,
            };
            const dir = yield* scopedPackage(
              new Map(packageOf(files).map(({ bytes, path }) => [path, bytes] as const)),
            );
            const nodes = previewRowsOf(
              (yield* readProgram(PackageLocation.Directory({ path: dir }), nameOf(dir))).inputs,
            ).Node;
            const textRow = nodes.find((row) => row.kind === "text" && row.parentKind === parent);
            if (textRow === undefined) {
              assert.fail(`${name}: the import writes a text row under ${parent}`);
            }

            assert.isTrue(
              nodeCheck("N5 Follow")(textRow),
              `${name}: N5 Follow on the text under ${parent}, which orders nothing, as the law oracle (oracle.ts) leaves a member with no Admission cell unjudged`,
            );
            assert.deepStrictEqual(
              contentOrderChecks
                .values()
                .filter(({ holds }) => nodes.some((row) => !holds(row)))
                .map(({ law }) => law)
                .toArray(),
              ["N5 admitted"],
              `${name}: the text breaks admission alone`,
            );
          }),
        ),
      );
    }
  },
);
