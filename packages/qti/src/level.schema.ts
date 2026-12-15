/**
 * A level as qti-pie's level factories build it on grizzle Next: the layer `g.schema` or `g.layer` makes, untouched,
 * beside a record of every relation the layer admits, its own and its bases', each under its own name at its own
 * `Relation` type. Next's layer is `{ info, relationNames, decl }` and has no relation record; a factory's programs
 * still name their bases' relations (deliveryOf's queries read the ledger's sessions), so each factory returns its own
 * result, `{ layer, relations }`, and programs take `level.layer` while readers take `level.relations.Name`.
 *
 * The record is built from the relation list the layer is built from, never written by hand. Each key is its
 * relation's own name, mapped by type from the relation's `name`, and the key set is exactly the layer's
 * `relationNames`. So naming a relation the layer does not admit fails to type, and so does reading one at another
 * heading.
 *
 * A level is a function of its installation's root (grizzle's G5a ruling (a)): each factory takes the root, a literal
 * string, and the level it stands on, and builds its layers' names from the root (`${root}_ledger`), so one factory
 * serves every installation that composes it (metis's `metis_` levels and qti's own) with no name fixed in it.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";

/**
 * A relation of any name, heading and mode: the bound a level's members meet.
 */
export type AnyRelation = gSchema.Relation<string, gSchema.Heading, gSchema.Mode>;

/**
 * The record of a list of relations: each one under its own name, at its own type.
 */
export type RelationsOf<Rs extends ReadonlyArray<AnyRelation>> = {
  readonly [R in Rs[number] as R["name"]]: R;
};

/**
 * One record holding every member of a union of records: a level's bases' relations together.
 */
type Together<U> = (U extends unknown ? (u: U) => void : never) extends (u: infer I) => void
  ? { readonly [K in keyof I]: I[K] }
  : never;

/**
 * A level: its layer, and the record of every relation the layer admits, keyed by exactly its relation names.
 */
export interface Level<Rs extends object> {
  readonly layer: gSchema.Layer<keyof Rs & string> & HoldsRelations<Extract<Rs[keyof Rs], AnyRelation>>;
  readonly relations: Rs;
}

/**
 * A layer as its relations, grizzle's `HoldsRelations` (unexported, matched structurally): what `g.layer` requires of
 * each base, so a level's layer is one an application may stand its own layers on.
 */
export interface HoldsRelations<R extends AnyRelation> {
  readonly relations: ReadonlyArray<R>;
}

/**
 * Any level: the bound a factory's base levels meet.
 */
export interface AnyLevel {
  readonly layer: gSchema.Layer<string> & HoldsRelations<AnyRelation>;
  readonly relations: object;
}

/**
 * A declaration a level factory builds that no level record carries, which the instantiating module must export
 * because grizzle's descOf reaches a declaration only through a module's exports: a query a derived relation, a law or
 * another query of the level reads, or a layer the factory builds inside itself under the level it returns. Next
 * exports no common type for the two; this is their union.
 */
export type Declaration = gSchema.AnyQueryProgram | gSchema.Layer<string>;

/**
 * Every relation a list of levels admits, together.
 */
export type BasesOf<Bs extends ReadonlyArray<AnyLevel>> = Together<
  Bs[number]["relations"]
>;

/**
 * Each relation of a list under its own name.
 *
 * @param relations - The relations.
 * @returns Their record.
 */
const recordOf = <const Rs extends ReadonlyArray<AnyRelation>>(relations: Rs): RelationsOf<Rs> => {
  /**
   * Object.fromEntries types its result as an index signature; the keys are the relations' own names, which
   * RelationsOf maps by type, so the record is exactly RelationsOf<Rs>.
   */
  const record: RelationsOf<Rs> = Object.fromEntries(relations.map((relation) => [relation.name, relation])) as RelationsOf<Rs>;

  return record;
};

/**
 * A root level: `g.schema(name, relations, statements)`, the record of its relations, and `declarations`, its layer, the
 * one declaration it builds: what an instantiating module spreads into its one array of every level's declarations, so
 * grizzle's descOf reaches the layer (a relation and every other member reaches through it).
 *
 * @param name - The layer's name.
 * @param relations - Its relations.
 * @param statements - Its statements: constraints and other members.
 * @returns The level, with its declarations.
 */
export const rootLevel = <const Rs extends ReadonlyArray<AnyRelation>>(
  name: string,
  relations: Rs,
  statements: ReadonlyArray<gSchema.Member>,
): Level<RelationsOf<Rs>> & { readonly declarations: ReadonlyArray<Declaration> } => {
  /**
   * `gSchema.schema` holds exactly `relations`, which recordOf keys by name, so its relations are the record's values;
   * tsc cannot relate the tuple's element type to the record's, as levelOver's names below.
   */
  const layer = gSchema.schema(name, relations, statements) as Level<RelationsOf<Rs>>["layer"];

  return { declarations: [layer], layer, relations: recordOf(relations) };
};

/**
 * A level over others: `g.layer(name, bases' layers, relations, statements)` and the record of its relations and its
 * bases'.
 *
 * @param name - The layer's name.
 * @param bases - The levels it stands over, at least one.
 * @param relations - Its own relations.
 * @param statements - Its statements: constraints and other members.
 * @returns The level.
 */
export const levelOver = <
  const Bs extends readonly [AnyLevel, ...Array<AnyLevel>],
  const Rs extends ReadonlyArray<AnyRelation>,
>(
  name: string,
  bases: Bs,
  relations: Rs,
  statements: ReadonlyArray<gSchema.Member>,
): Level<Together<BasesOf<Bs> | RelationsOf<Rs>>> => {
  type All = Together<BasesOf<Bs> | RelationsOf<Rs>>;
  const [first, ...rest] = bases;
  /**
   * `gSchema.layer` names its relations as its bases' layers type them; each base's relationNames is exactly its
   * record's keys (a Level's layer is typed so), so the layer's names are exactly All's keys.
   */
  const layer = gSchema.layer(name, [first.layer, ...rest.map((base) => base.layer)], relations, statements) as gSchema.Layer<
    keyof All & string
  > &
    HoldsRelations<Extract<All[keyof All], AnyRelation>>;
  /**
   * Every base's relations and the level's own under their names, the own last: what `Object.assign` merges is
   * exactly All, a union's members merged, which tsc cannot fold from the bases' tuple.
   */
  const all: All = Object.assign({}, ...bases.map((base) => base.relations), recordOf(relations));

  return { layer, relations: all };
};

/**
 * Each level's layer-name suffix, one table for every root (grizzle's ruling (ii), 15 Dec): a level of root `r` is the
 * layer `${r}_${suffix}`. The suffixes keep qti's own root clear of C4's live schemas (qti_content, qti_traits,
 * qti_rubrics), which is why the stored level is `documents`. No factory states a suffix of its own, and no root
 * overrides one.
 */
export const levelSuffixes = {
  delivery: "delivery",
  documents: "documents",
  ledger: "ledger",
  registry: "registry",
  registryRoster: "registry_roster",
  rubrics: "rubrics",
  sessions: "sessions",
  traits: "traits",
} as const;

/**
 * The layer name of a level of a root.
 *
 * @param root - The installation's root.
 * @param level - Which level, by its entry in {@link levelSuffixes}.
 * @returns `${root}_${suffix}`.
 */
export const layerName = <const Root extends string, const K extends keyof typeof levelSuffixes>(
  root: Root,
  level: K,
): `${Root}_${(typeof levelSuffixes)[K]}` => `${root}_${levelSuffixes[level]}`;

/**
 * The rows a caller writes into each writable relation of a level, by relation name (grizzle's `g.CallerRows`), read
 * from the level's own typed relations record, so a host builds its inserts at each relation's caller-written heading.
 */
export type CallerRowsOf<Lv extends { readonly relations: object }> = gSchema.CallerRows<{
  readonly relations: ReadonlyArray<Extract<Lv["relations"][keyof Lv["relations"]], AnyRelation>>;
}>;
