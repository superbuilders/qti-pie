/**
 * The `TypeName` handle of a named type, and the expanded name a handle spells: how the grammar
 * names the pinned XSDs' types (`#pantry/grammar/xsi.ts`'s `TypeName` roster), which the model
 * and the derivers read too. It reads no vocabulary, so a reader of a type's handle loads no
 * generator.
 *
 * @module
 */
import { Option } from "effect";
import type { ExpandedName } from "#pantry/vocab/inventory/types.ts";
import { vocabularyNamespaces, xsNamespace } from "#pantry/vocab/namespaces.ts";

/**
 * The prefix each pinned namespace's type handles open with: the one its vocabulary's kind handles
 * carry (`vocabularyNamespaces`), none for QTI's own, and `xs:` for XML Schema's built-ins.
 *
 * Each namespace has its own prefix and each prefix ends a handle's first `:` or opens none, so a
 * handle spells exactly one expanded name ({@link expandedNameOf}). A handle is held in a
 * PostgreSQL `name`, at most 63 UTF-8 bytes (grizzle's README, "Tables and types"), which an
 * expanded name `{namespace}local` overruns 132 times among the pinned types; a prefixed one is at
 * most 40 bytes.
 */
export const typePrefixes: ReadonlyMap<string, string> = new Map([
  ...Object.values(vocabularyNamespaces).map(
    ({ namespace, prefix }) => [namespace, prefix] as const,
  ),
  [xsNamespace, "xs:"],
]);

/**
 * The namespace each type handle prefix stands for: {@link typePrefixes} read backward.
 */
const prefixedNamespaces: ReadonlyMap<string, string> = new Map(
  [...typePrefixes].map(([namespace, prefix]) => [prefix, namespace] as const),
);

/**
 * Spell a type's expanded name as its `TypeName` handle: its namespace's prefix
 * ({@link typePrefixes}), then its local name, so `xs:NCName`, `lom:Identifier.Type` and, in QTI's
 * own namespace, `ItemBodyDType`. A type in a namespace no pinned XSD declares, which no roster
 * holds, keeps its expanded name, `{namespace}local`, which opens with a `{` no prefixed handle
 * does, so no two names share a handle.
 *
 * @param name - The type's name.
 * @returns The handle.
 */
export const typeHandle = ({ local, namespace }: ExpandedName): string => {
  const prefix = typePrefixes.get(namespace);

  return prefix === undefined ? `{${namespace}}${local}` : `${prefix}${local}`;
};

/**
 * Read a `TypeName` handle back as the expanded name it spells, {@link typeHandle}'s inverse.
 *
 * @param handle - A handle {@link typeHandle} spelled.
 * @returns The name, or none for a handle whose prefix no pinned namespace has.
 */
export const expandedNameOf = (handle: string): Option.Option<ExpandedName> => {
  if (handle.startsWith("{")) {
    const close = handle.indexOf("}");

    return close > 0
      ? Option.some({ local: handle.slice(close + 1), namespace: handle.slice(1, close) })
      : Option.none();
  }

  const colon = handle.indexOf(":");
  const prefix = colon === -1 ? "" : handle.slice(0, colon + 1);

  return Option.map(Option.fromNullishOr(prefixedNamespaces.get(prefix)), (namespace) => ({
    local: handle.slice(prefix.length),
    namespace,
  }));
};
