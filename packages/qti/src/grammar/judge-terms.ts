/**
 * The terms the grammar judge (`#qti/grammar/judge.ts`) and its named rules
 * (`#qti/grammar/judge-rules.ts`) share: a law's name, a breach, the tables the judge reads of a
 * grammar and an element as the walk meets it. They stand apart from both, so the rules, which the
 * judge imports, name them without importing the judge back.
 *
 * @module
 */
import type { Option } from "effect";
import type { Ancestry } from "#qti/grammar/ancestry.ts";
import type { ValueDomain } from "#qti/grammar/attributes.ts";
import type { ComposedGrammar } from "#qti/grammar/compose.ts";
import type { Placement } from "#qti/grammar/content.ts";
import type { Composed } from "#qti/model/composed.ts";
import type { XdmElement } from "#qti/model/xdm.ts";
import type { lawTable } from "#qti/vocab/laws.ts";

/**
 * A law of the law table.
 */
export type LawName = keyof typeof lawTable;

/**
 * One breach of a law: the law, where it broke (the element's path in its document, each step its
 * kind and its slot among its parent's children from 0, every node counted, as the law oracle
 * writes a path; and its preorder position `start`), and what the law read that broke it.
 */
export interface Breach {
  readonly law: LawName;
  readonly node: string;
  readonly read: Readonly<Record<string, string>>;
  readonly start: bigint;
}

/**
 * A value domain with its pattern compiled.
 */
export interface Compiled {
  readonly domain: ValueDomain;
  readonly pattern: RegExp;
}

/**
 * What the judge reads of a grammar, built once per grammar: every domain compiled, and the
 * content, ancestry and attribute relations indexed by the keys the walk asks them under.
 */
export interface Judgment {
  readonly grammar: ComposedGrammar;
  readonly domainOf: (handle: string) => Compiled | undefined;
  readonly placement: (parent: string, child: string) => Option.Option<Placement>;
  readonly step: (
    parent: string,
    child: string,
    placement: Placement,
    was: number,
  ) => Option.Option<number>;
  readonly ends: (parent: string, state: number) => boolean;
  readonly modeled: (kind: string) => boolean;
  readonly counted: (
    kind: string,
  ) => readonly { readonly max: number; readonly min: number; readonly position: number }[];
  readonly barredBy: (
    kind: string,
  ) => Option.Option<{ readonly name: string; readonly position: number }>;
  readonly banned: (kind: string) => Ancestry;
  readonly needs: (kind: string) => Ancestry;
  readonly required: (kind: string, governs: Option.Option<string>) => ReadonlySet<number>;
  readonly attribute: (
    kind: string,
    governs: Option.Option<string>,
    name: string,
  ) => Option.Option<{ readonly domain: string; readonly position: number }>;
  readonly textDomain: (kind: string, governs: Option.Option<string>) => Compiled | undefined;
  readonly elements: ReadonlySet<string>;
  readonly universal: string;
}

/**
 * An element as the walk meets it: the element, its preorder position, its parent's kind, its
 * path, and the ancestry above it.
 */
export interface Visited {
  readonly ancestry: Ancestry;
  readonly element: XdmElement<Composed>;
  readonly kind: string;
  readonly parentKind: string;
  readonly path: string;
  readonly start: bigint;
}
