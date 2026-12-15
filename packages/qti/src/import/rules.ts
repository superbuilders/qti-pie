/**
 * The rules a refused import names, and how a refusal before any row exists names its own (plan W5,
 * Q5.17; the W5 amendment's C22): the reader's, the ZIP container's, the package reader's and the
 * codec's ({@link containerRefusalOf}, {@link codecRefusalOf}), and the one error every refusal is,
 * {@link ImportRefused}. The import's read reaches only this half: it builds no schema and names no
 * law, so a refusal by the database, which `#qti/import/refusal.ts` names by its laws, is never
 * on the dry run's path.
 */
import { Match, Option, Order, Schema } from "effect";
import type { ReaderRefusal, WellFormednessError } from "@qti-pie/crust/errors.ts";
import type { UnmodeledVocabulary, unmodeledReasons } from "#qti/model/shred.ts";
import { readerOriginOf, RefusalOrigin } from "#qti/package/refusal-origin.ts";
import type { PackageReadError } from "#qti/package/read.ts";
import type { PackageTooLarge, ZipRefusal } from "#qti/package/zip.ts";
import { precedence } from "#qti/vocab/laws.ts";

/**
 * The rules a package is refused under before any row exists, which no law keeps: the reader's
 * `reader-refusal`, the ZIP container's and the package reader's (`src/package/zip.ts`, `read.ts`),
 * and `package-budget`, a package past the budgets either form is read under (`packageBudget`), a
 * stated limit of the importer. The codec's `unmodeled-vocabulary` and `attribute-admission` and
 * the reader's `well-formedness`, which an XML declaration whose version is no `VersionNum` breaks,
 * are laws' rules as well, in {@link precedence}.
 */
const codecRules = [
  "reader-refusal",
  "zip-format",
  "manifest-root",
  "href-path",
  "package-budget",
  "media-policy-type",
  "media-digest-name",
  "digital-material-mime-type",
  "pci-entry-module",
  "pci-module-location",
  "pci-configuration-location",
  "xi-include",
  "media-external",
  "plate-details",
  "rubric-text-block",
] as const satisfies readonly DisjointFromLaws<CodecRule>[];

/**
 * The names {@link codecRules} lists: the reader's, the container's and the package reader's, and
 * the strict subset admission holds a package to (design T, "strict-subset census"), each refusing
 * valid QTI the store keeps no fact for, adopted only where a census found it refuses nothing a
 * reader needs: a referenced media file the player's media policy serves no type of
 * (`media-policy-type`), a digital material with no `mime-type` (`digital-material-mime-type`), a
 * PCI's entry module, module and configuration paths each an entry of the package
 * (`pci-entry-module`, `pci-module-location`, `pci-configuration-location`), and an `xi:include`
 * element (`xi-include`: 0 of 3,474,331 TimeBack items hold one); and a media file named outside
 * the package (`media-external`: every medium lives in the one bucket addressed by its SHA-256,
 * which a package's own entries fill); and a use of plate's disclosure pair's classes
 * (`plate-details`, `plate-summary`) that plate reads as no lawful pair (`plate-details`: plate's
 * own law, `strayDetailsOf` of `@qti-pie/plate/stray-details`, by which plate leaves such a
 * document unrendered; 79 of 96,642 converted TimeBack items held a pair in a prompt).
 */
type CodecRule =
  | "digital-material-mime-type"
  | "href-path"
  | "manifest-root"
  | "media-external"
  | "media-digest-name"
  | "media-policy-type"
  | "package-budget"
  | "pci-configuration-location"
  | "pci-entry-module"
  | "pci-module-location"
  | "plate-details"
  | "reader-refusal"
  | "rubric-text-block"
  | "xi-include"
  | "zip-format";

/**
 * `Rules` where none of them is a law's rule ({@link precedence}), and `never` where one is, so
 * {@link codecRules} fails to compile the moment it names a rule a law keeps: the two rosters stay
 * disjoint, and {@link ImportRule} lists each name once.
 */
type DisjointFromLaws<Rules extends string> = [
  Extract<Rules, (typeof precedence)[number]>,
] extends [never]
  ? Rules
  : never;

/**
 * The rules that name a stated limit of the representation, never a law of the specification:
 * `key-text-bound` is a bound on a text the store holds (`src/qti/limits.ts`), PostgreSQL's: the
 * regex engine's and the decimal parse's on a text a query matches or parses (`matchedText`, a
 * foreign element's names at `foreignNameBytes`, which a query matches as one expanded name, and
 * `parsedNumericBytes`); `href-form` an href the importer reads no name from (reading
 * `href-resolution`, `overlays/package.ts` `Limit`); and `data-ssml-text` a `data-ssml` value one
 * of whose decoded strings holds U+0000 or an unpaired surrogate, which no text of the store holds
 * (`DataSsmlText`, `#qti/qti/data-ssml.ts`).
 *
 * A value over the bound is valid QTI the model cannot hold, so its verdict says so by its rule.
 * The import meets it as the bound's pattern law: grizzle's encoder and its family fill check a
 * text's type, its NUL and its surrogates and never its pattern (`core/text.ts` `validateText`,
 * `write/family/fold.ts` `admittedAt`), so the column's domain CHECK refuses it as the statement
 * casts it, `invariant-rejected` on its field's pattern law, its witness the key of the stated row
 * that holds the value (README, "Errors and outcomes").
 */
export const limitRules = [
  "key-text-bound",
  "href-form",
  "data-ssml-text",
] as const satisfies readonly (typeof precedence)[number][];

/**
 * The rules of the strict subset admission keeps (`strictSubset` of `#qti/import/admit.ts`):
 * valid QTI the store refuses by Bjorn's ruling (2026-12-10, "refusing valid QTI is fine"), so a
 * refusal under these alone is the subset's, never a law's.
 */
export const subsetRules: ReadonlySet<string> = new Set<(typeof codecRules)[number]>([
  "digital-material-mime-type",
  "media-external",
  "media-policy-type",
  "pci-configuration-location",
  "pci-entry-module",
  "pci-module-location",
  "plate-details",
  "rubric-text-block",
  "xi-include",
]);

/**
 * Every name a refused import may carry: the laws' rules, the codec's, the reader's and the
 * container's, in the order a refusal lists its rules ({@link ruleOrder}).
 *
 * The verdict file names its refusals by these (`verdicts/*.tsv`, `src/test/verdicts.ts`).
 */
export const ImportRule = Schema.Literals([...precedence, ...codecRules]);

/**
 * One name of the roster.
 */
export type Rule = typeof ImportRule.Type;

/**
 * The order a refusal lists its rules in, and the verdict file writes them in: the roster's, the
 * laws' rules most specific first by {@link precedence}, then the codec's. It is a total order, so
 * a set of rules has one listing, and it decides nothing: a refusal carries every rule its laws
 * carry.
 */
export const ruleOrder: Order.Order<Rule> = Order.mapInput(Order.Number, (rule: Rule) =>
  ImportRule.literals.indexOf(rule),
);

/**
 * Name the rules a refusal is under, as its message says them.
 *
 * @param rules - The refusal's rules, in {@link ruleOrder}.
 * @returns The phrase: the one rule, the rules listed, or that the law table names no rule of the
 *   laws.
 */
const rulesText = (rules: readonly Rule[]): string => {
  const [only, ...more] = rules;
  if (only === undefined) {
    return "under laws no rule of the law table names";
  }

  return more.length === 0 ? `under the ${only} rule` : `under the rules ${rules.join(", ")}`;
};

/**
 * The package was refused, under the rules of the roster its refusal names.
 *
 * `rules` is a set, listed in {@link ruleOrder}: the one rule of a refusal made before the
 * database, or every rule the laws of the database's refusal carry, none where the law table holds
 * none of them. `detail` says what broke it, and `origin` where the refusal came from
 * (`#qti/package/refusal-origin.ts`): the reader, the container or the codec, or the database,
 * whose case carries how grizzle decided the laws it named, each law shown as grizzle reports it
 * with its installed name, its name and its rule, where each is stated, and how the refusal names
 * the row that broke them. A reader that tells the user where to look reads the witness's kind
 * rather than the detail's wording.
 */
export class ImportRefused extends Schema.TaggedError<ImportRefused>()("ImportRefused", {
  detail: Schema.String,
  origin: RefusalOrigin,
  rules: Schema.Array(ImportRule),
}) {
  /**
   * What was refused and under which rules, in one sentence.
   */
  override get message(): string {
    return `The package was refused ${rulesText(this.rules)}: ${this.detail}`;
  }
}

/**
 * The errors the package's container and reader refuse it with, each naming its own entry: the
 * package reader's, the ZIP container's, and the budget either form is read under.
 */
export type ContainerRefusal = PackageReadError | PackageTooLarge | ZipRefusal;

/**
 * The errors the codec refuses one document with: crust's reader, its well-formedness and shred's
 * vocabulary. None names the document, so its refusal is built where the document is read
 * ({@link codecRefusalOf}).
 */
export type CodecRefusal = ReaderRefusal | UnmodeledVocabulary | WellFormednessError;

/**
 * Every error that refuses a package before the database does.
 */
export type ReadRefusal = CodecRefusal | ContainerRefusal;

/**
 * The rule of each of the package reader's own refusals: a package with no manifest at its root,
 * and an entry path that is none or leads outside the package, which an href names
 * (`href-path`). Total over its rules, so a rule it gains fails to compile here until it is named.
 */
const packageReadRules = {
  "entry-path": "href-path",
  "manifest-root": "manifest-root",
} as const satisfies Readonly<Record<PackageReadError["rule"], Rule>>;

/**
 * The rule of each of shred's reasons for an unmodeled name: `attribute-admission` for an
 * attribute its element admits under no name or open class (AL1's rule), `unmodeled-vocabulary` for
 * every other. Total over the reasons, so a reason shred gains fails to compile here until it is
 * named.
 */
const unmodeledRules = {
  "data-name": "unmodeled-vocabulary",
  declared: "unmodeled-vocabulary",
  "mathml-foreign": "unmodeled-vocabulary",
  "namespace-entity": "unmodeled-vocabulary",
  "prefix-unbound": "unmodeled-vocabulary",
  "strict-undeclared": "unmodeled-vocabulary",
  "type-unknown": "unmodeled-vocabulary",
  "type-unresolved": "unmodeled-vocabulary",
  unadmitted: "attribute-admission",
  unnamed: "unmodeled-vocabulary",
} as const satisfies Readonly<Record<(typeof unmodeledReasons)[number], Rule>>;

/**
 * Build the refusal of an error the package's container or reader raised, under the entry the
 * error names: a `PackageReadError` by its rule ({@link packageReadRules}), a `ZipRefusal` by its
 * own, and a `PackageTooLarge` under `package-budget`.
 *
 * @param e - The error raised.
 * @returns The refusal naming its rule and its entry.
 */
export const containerRefusalOf = (e: ContainerRefusal): ImportRefused =>
  Match.value(e).pipe(
    Match.tagsExhaustive({
      PackageReadError: (refused) =>
        new ImportRefused({
          detail: refused.message,
          origin: readerOriginOf(refused.path),
          rules: [packageReadRules[refused.rule]],
        }),
      PackageTooLarge: (refused) =>
        new ImportRefused({
          detail: refused.message,
          origin: readerOriginOf(refused.entry),
          rules: ["package-budget"],
        }),
      ZipRefusal: (refused) =>
        new ImportRefused({
          detail: refused.message,
          origin: readerOriginOf(refused.entry),
          rules: [refused.rule],
        }),
    }),
  );

/**
 * Build the refusal of an error the codec raised reading one document, under that document's path.
 * Shred's `UnmodeledVocabulary` takes its reason's rule ({@link unmodeledRules}). A
 * `ReaderRefusal`'s detail starts with its own rule and, when it has a position, ends with its
 * line and column, as a `WellFormednessError`'s does. Every detail starts with the document's
 * path.
 *
 * @param e - The error raised.
 * @param entry - The path of the document it was raised reading.
 * @returns The refusal naming its rule and the document.
 */
export const codecRefusalOf = (e: CodecRefusal, entry: string): ImportRefused => {
  const refusal = (detail: string, rule: Rule) =>
    new ImportRefused({
      detail: `${entry}: ${detail}`,
      origin: readerOriginOf(entry),
      rules: [rule],
    });

  return Match.value(e).pipe(
    Match.tagsExhaustive({
      ReaderRefusal: (refused) =>
        refusal(
          Option.match(refused.position, {
            onNone: () => `${refused.rule}: ${refused.detail}`,
            onSome: ({ column, line }) =>
              `${refused.rule}: ${refused.detail} at line ${String(line)}, column ${String(column)}`,
          }),
          "reader-refusal",
        ),
      UnmodeledVocabulary: (refused) => refusal(refused.message, unmodeledRules[refused.reason]),
      WellFormednessError: (refused) =>
        refusal(
          `${refused.message} at line ${String(refused.line)}, column ${String(refused.column)}`,
          "well-formedness",
        ),
    }),
  );
};
