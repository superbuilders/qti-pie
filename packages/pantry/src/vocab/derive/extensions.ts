/**
 * The extension-rules deriver: it reads the Schematron the QTI 3.0.1 ASI XSD embeds and prints the
 * leaf `src/vocab/inventory/extensions.ts`, the elements whose extension attributes the
 * Schematron's data-extension rule sets constrain (spec reading `extension-attribute-lists`).
 *
 * Run it from `packages/pantry` as `node src/vocab/derive/extensions.ts`; it reads only the ASI XSD
 * `sources.ts` pins, touches no database, and imports nothing that reads the leaves:
 *
 * ```sh
 * node src/vocab/derive/extensions.ts > src/vocab/inventory/extensions.ts
 * pnpm exec vp fmt src/vocab/inventory/extensions.ts
 * ```
 *
 * `extensions.test.ts` beside it checks that a re-run reproduces the leaf byte for byte.
 *
 * Reading rules:
 *
 * - The rule sets are the `sch:pattern` elements whose `id` is one of {@link extensionPatterns},
 *   wherever they stand in the schema's annotations; every other pattern constrains something else
 *   and is not read.
 * - A rule's element is its `context`, which each of those rules writes `//<prefix>:<local>`: the
 *   prefix is resolved through the schema's `sch:ns` declarations, so the element is an expanded
 *   name. A context of any other shape, or a prefix no `sch:ns` declares, is refused.
 * - Only the element is read. Which attributes a rule's assertions list, and how many positions they
 *   test, is the text spec reading `extension-attribute-lists` sets aside: the XSD's own
 *   declarations say which attributes an element declares.
 * - An element two rules name (the ASI XSD states `qti-rubric-block` and `qti-template-inline` twice)
 *   is one row, sourced to its first rule.
 */
import { regex } from "arkregex";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Array as Arr, Console, Effect, Layer, Option, Result } from "effect";
import { Command } from "effect/cli";
import { Digest } from "effect/crypto";
import type { Element } from "@qti-pie/crust/tree.ts";
import { attributeOf, groupedBy, refuse } from "#pantry/vocab/derive/derive.ts";
import { commentOf, sourcesWriter } from "#pantry/vocab/derive/models.ts";
import type { XsdReadingError } from "#pantry/vocab/derive/derive.ts";
import { readPlaced } from "#pantry/vocab/derive/sources.ts";
import type { Placed, SourcePath } from "#pantry/vocab/derive/sources.ts";
import { nameKey } from "#pantry/vocab/inventory/types.ts";
import { vocabularyNamespaces } from "#pantry/vocab/namespaces.ts";

/**
 * The Schematron namespace (ISO/IEC 19757-3), which the ASI XSDs bind to `sch`.
 */
const schematronNamespace = "http://purl.oclc.org/dsdl/schematron";

/**
 * The ids of the Schematron rule sets that constrain extension attributes: the ASI binding's §5.2,
 * "The Constrained Namespace Extension Rule Definitions", for root, global and local elements.
 */
const extensionPatterns = [
  "RULESET_ROOTELEMENT_DATAEXTENSIONRULES",
  "RULESET_GLOBALELEMENT_DATAEXTENSIONRULES",
  "RULESET_LOCALELEMENT_DATAEXTENSIONRULES",
] as const;

/**
 * The ASI XSD that embeds the Schematron.
 */
const extensionSource: SourcePath = "imsqti_asiv3p0p1_v1p0.xsd";

/**
 * One element the extension rules cover: its namespace and local name, the vocabulary the
 * namespace is, and the line of the first rule that names it in the ASI XSD.
 */
interface CoveredRule {
  readonly line: number;
  readonly local: string;
  readonly namespace: string;
  readonly vocabulary: string;
}

/**
 * The prefix or the local name of an extension rule's context: a name that starts with a letter or
 * `_`, then letters, digits, `_`, `.` and `-`.
 */
const contextName = regex("^[A-Za-z_][\\w.-]*$", "u");

/**
 * The descendant step every extension rule's context opens with.
 */
const descendantStep = "//";

/**
 * Read an extension rule's context, `//<prefix>:<local>`.
 *
 * @param context - The context as written.
 * @returns Its prefix and local name, or `None` for a context of any other form.
 */
const contextOf = (
  context: string,
): Option.Option<{ readonly local: string; readonly prefix: string }> => {
  const name = context.slice(descendantStep.length);
  const colon = name.indexOf(":");
  const prefix = name.slice(0, colon);
  const local = name.slice(colon + 1);

  return context.startsWith(descendantStep) &&
    colon !== -1 &&
    contextName.test(prefix) &&
    contextName.test(local)
    ? Option.some({ local, prefix })
    : Option.none();
};

/**
 * Name the vocabulary whose namespace a namespace name is.
 *
 * @param namespace - The namespace name.
 * @returns The vocabulary's name, or none for the namespace of no vocabulary.
 */
const vocabularyOf = (namespace: string): Option.Option<string> =>
  Option.map(
    Option.fromNullishOr(
      Object.entries(vocabularyNamespaces).find(([, held]) => held.namespace === namespace),
    ),
    ([name]) => name,
  );

/**
 * An element of a document, with its parent element, `None` for the root.
 */
interface Placement {
  readonly node: Element;
  readonly parent: Option.Option<Element>;
}

/**
 * List an element and every element below it, each with its parent, in document order.
 *
 * @param node - The element.
 * @param parent - Its parent, `None` for the root.
 * @returns It, then its descendants depth first.
 */
const inDocumentOrder = (node: Element, parent: Option.Option<Element>): readonly Placement[] => [
  { node, parent },
  ...node.children.flatMap((child) =>
    child.kind === "element" ? inDocumentOrder(child, Option.some(node)) : [],
  ),
];

/**
 * Whether an element is the Schematron construct named `local`.
 *
 * @param node - The element.
 * @param local - The construct's local name, such as `rule`.
 * @returns Whether the element is `sch:<local>`.
 */
const isSchematron = (node: Element, local: string): boolean =>
  node.namespace === schematronNamespace && node.local === local;

/**
 * Read the elements the extension rules cover, each once, in the order the rules first name them.
 *
 * @param placed - The ASI XSD, placed.
 * @returns The covered elements, or an {@link XsdReadingError} for a rule set missing, an `sch:ns`
 *   without its prefix or uri or binding a prefix another binds otherwise, a rule whose context is
 *   not `//<prefix>:<local>`, or a prefix no `sch:ns` declares or one bound to the namespace of no
 *   vocabulary.
 */
export const coveredIn = (placed: Placed): Result.Result<readonly CoveredRule[], XsdReadingError> =>
  Result.gen(function* coveredInBody() {
    const elements = inDocumentOrder(placed.document.root, Option.none());
    const prefixes = new Map<string, string>();

    for (const { node } of elements.filter((each) => isSchematron(each.node, "ns"))) {
      const binding = Option.all([attributeOf(node, "prefix"), attributeOf(node, "uri")]);

      if (Option.isNone(binding)) {
        return yield* refuse(`an sch:ns of ${placed.file} lacks its prefix or its uri`);
      }

      const [prefix, uri] = binding.value;
      const bound = Option.fromNullishOr(prefixes.get(prefix));

      if (Option.isSome(bound) && bound.value !== uri) {
        return yield* refuse(
          `the sch:ns elements of ${placed.file} bind the prefix ${prefix} to both ${bound.value} and ${uri}, which one reading of the rules cannot resolve`,
        );
      }

      prefixes.set(prefix, uri);
    }

    const patterns = new Set<string>(extensionPatterns);
    const written = new Set(
      elements.flatMap(({ node }) =>
        isSchematron(node, "pattern") ? Option.toArray(attributeOf(node, "id")) : [],
      ),
    );
    const missing = extensionPatterns.filter((id) => !written.has(id));

    if (missing.length > 0) {
      return yield* refuse(
        `${placed.file} holds no sch:pattern ${missing.join(", ")}, a rule set of the extension rules`,
      );
    }
    /**
     * A data-extension rule is an `sch:rule` child of an `sch:pattern` whose id names a rule set.
     */
    const rules = elements.filter(
      ({ node, parent }) =>
        isSchematron(node, "rule") &&
        Option.exists(
          parent,
          (pattern) =>
            isSchematron(pattern, "pattern") &&
            Option.exists(attributeOf(pattern, "id"), (id) => patterns.has(id)),
        ),
    );
    const covered = new Map<string, CoveredRule>();
    for (const { node: rule } of rules) {
      const { line } = yield* Option.match(placed.sourceOf(rule), {
        onNone: () => refuse(`a data-extension rule that ${placed.file}'s tree does not hold`),
        onSome: (place) => Result.succeed(place),
      });
      const context = attributeOf(rule, "context");
      if (Option.isNone(context)) {
        return yield* refuse(
          `a data-extension rule of ${placed.file} at line ${line} has no context`,
        );
      }

      const named = contextOf(context.value);
      if (Option.isNone(named)) {
        return yield* refuse(
          `a data-extension rule of ${placed.file} has the context "${context.value}", which is not //<prefix>:<local>`,
        );
      }

      const { local, prefix } = named.value;
      const namespace = prefixes.get(prefix);
      if (namespace === undefined) {
        return yield* refuse(
          `a data-extension rule of ${placed.file} names the prefix ${prefix}, which no sch:ns declares`,
        );
      }

      const vocabulary = vocabularyOf(namespace);
      if (Option.isNone(vocabulary)) {
        return yield* refuse(
          `a data-extension rule of ${placed.file} names an element in ${namespace}, the namespace of no vocabulary`,
        );
      }

      const key = nameKey({ local, namespace });
      if (!covered.has(key)) {
        covered.set(key, { line, local, namespace, vocabulary: vocabulary.value });
      }
    }

    return [...covered.values()];
  });

/**
 * Read the covered elements from the pinned ASI XSD.
 *
 * @returns The covered elements, in the order the rules first name them.
 */
export const loadCovered = Effect.fn("vocab.loadCovered")(function* loadCovered() {
  return yield* Effect.fromResult(coveredIn(yield* readPlaced(extensionSource)));
});

/**
 * Name the leaf's constant for a namespace: its vocabulary's name and `Namespace`.
 *
 * @param vocabulary - The vocabulary whose namespace it is, as {@link coveredIn} found it.
 * @returns The constant's name.
 */
const constantOf = (vocabulary: string): string => `${vocabulary}Namespace`;

/**
 * Print the leaf: every covered element once, by its expanded name, with the line of its first
 * rule, in the order the rules first name them.
 *
 * @param covered - The covered elements.
 * @returns The leaf's text, unformatted.
 */
export const renderExtensions = (covered: readonly CoveredRule[]): string => {
  const namespaces = [...groupedBy(covered, ({ namespace }) => namespace)].map(
    ([namespace, held]) => ({ namespace, vocabulary: Arr.headNonEmpty(held).vocabulary }),
  );

  const writer = sourcesWriter();
  const rows = covered.map(
    ({ line, local, vocabulary }) =>
      `  { element: { local: ${JSON.stringify(local)}, namespace: ${constantOf(vocabulary)} }, source: ${writer.expression({ _tag: "xsd", file: extensionSource, line })} },`,
  );

  return [
    ...commentOf([
      [
        `The elements whose extension attributes the Schematron the ASI XSD embeds constrains, ${String(covered.length)}: each one the context of a rule of the ${extensionPatterns.join(", ")} patterns names, by its expanded name, with the line of its first such rule.`,
      ],
      [
        "On these elements spec reading `extension-attribute-lists` admits no undeclared attribute but a `data-` one and `xsi:` names. The rules' assertions are not read: the XSDs' own declarations say which attributes each element declares.",
      ],
      [
        "Generated by `node src/vocab/derive/extensions.ts` and formatted with `vp fmt`; `src/vocab/derive/extensions.test.ts` checks that a re-run reproduces this file byte for byte.",
      ],
    ]),
    'import type { SourcePath } from "#pantry/vocab/derive/sources.ts";',
    'import type { ExpandedName, Source } from "#pantry/vocab/inventory/types.ts";',
    "",
    ...commentOf([
      [
        "One element the extension rules cover: its expanded name, and the rule that first names it.",
      ],
    ]),
    "export interface CoveredElement {",
    "  readonly element: ExpandedName;",
    "  readonly source: Source;",
    "}",
    "",
    ...writer.preamble(),
    ...namespaces.flatMap(({ namespace, vocabulary }) => [
      ...commentOf([[`The namespace of the \`${vocabulary}\` vocabulary.`]]),
      `const ${constantOf(vocabulary)} = ${JSON.stringify(namespace)};`,
      "",
    ]),
    ...commentOf([["Every covered element, in the order the rules first name it."]]),
    "export const coveredElements: readonly CoveredElement[] = [",
    ...rows,
    "];",
    "",
  ].join("\n");
};

/**
 * The command line: `extensions` prints the leaf to standard output.
 */
const command = Command.make(
  "extensions",
  {},
  Effect.fn("vocab.deriveExtensionsCommand")(function* deriveExtensionsCommand() {
    yield* Console.log(renderExtensions(yield* loadCovered()));
  }),
).pipe(
  Command.withDescription(
    "Print the extension-rules leaf, read from the pinned ASI XSDs in ~/.cache/qti-pie/qti3/xsd.",
  ),
);

if (import.meta.main) {
  NodeRuntime.runMain(
    Command.run(command, { version: "0.0.0" }).pipe(
      Effect.provide(Layer.mergeAll(NodeServices.layer, Digest.layerWebCrypto)),
    ),
  );
}
