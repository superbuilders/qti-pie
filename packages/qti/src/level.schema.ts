/**
 * A level as qti-pie's level factories build it on grizzle Next: the layer `g.schema` or `g.layer`
 * makes, beside the record of every relation the layer admits, its own and its bases', each under
 * its own name at its own `Relation` type, which is the layer's own (grizzle's `HoldsRelations`,
 * `layer.relations`). A factory's programs name their bases' relations (deliveryOf's queries read
 * the ledger's sessions), so each factory returns its own result, `{ layer, relations }`, and
 * programs take `level.layer` while readers take `level.relations.Name`.
 *
 * The record is grizzle's, keyed by each relation's own name (`g.RelationsByName`), and its key set
 * is exactly the layer's `relationNames`. So naming a relation the layer does not admit fails to
 * type, and so does reading one at another heading.
 *
 * A level is a function of its installation's root (grizzle's G5a ruling (a)): each factory takes
 * the root, a literal string, and the level it stands on, and builds its layers' names from the
 * root (`${root}_ledger`), so one factory serves every installation that composes it (metis's
 * `metis_` levels and qti's own) with no name fixed in it.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";

/**
 * A relation of any name, heading and mode: the bound a level's members meet.
 */
export type AnyRelation = g.Relation<string, g.Heading, g.Mode>;

/**
 * A level: its layer, and the record of every relation the layer admits, the layer's own, keyed by
 * exactly its relation names.
 */
export interface Level<Rs extends Readonly<Record<string, AnyRelation>>> {
  readonly layer: g.Layer<keyof Rs & string> & g.HoldsRelations<Rs>;
  readonly relations: Rs;
}

/**
 * Any level: the bound a factory's base levels meet.
 */
export interface AnyLevel {
  readonly layer: g.Layer<string> & g.HoldsRelations<Readonly<Record<string, AnyRelation>>>;
  readonly relations: Readonly<Record<string, AnyRelation>>;
}

/**
 * A declaration a level factory builds that no level record carries, which the instantiating module
 * must export because grizzle's descOf reaches a declaration only through a module's exports: a
 * query a derived relation, a law or another query of the level reads, or a layer the factory
 * builds inside itself under the level it returns. Next exports no common type for the two; this is
 * their union.
 */
export type Declaration = g.AnyQueryProgram | g.Layer<string>;

/**
 * A root level: `g.schema(name, relations, statements)`, the record of its relations, and
 * `declarations`, its layer, the one declaration it builds: what an instantiating module spreads
 * into its one array of every level's declarations, so grizzle's descOf reaches the layer (a
 * relation and every other member reaches through it).
 *
 * @param name - The layer's name.
 * @param relations - Its relations.
 * @param statements - Its statements: constraints and other members.
 * @returns The level, with its declarations.
 */
export const rootLevel = <const Rs extends ReadonlyArray<AnyRelation>>(
  name: string,
  relations: Rs,
  statements: ReadonlyArray<g.Member>,
): Level<g.RelationsByName<Rs[number]>> & { readonly declarations: ReadonlyArray<Declaration> } => {
  const layer = g.schema(name, relations, statements);

  return { declarations: [layer], layer, relations: layer.relations };
};

/**
 * A level over others: `g.layer(name, bases' layers, relations, statements)` and the record of its
 * relations and its bases'.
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
  statements: ReadonlyArray<g.Member>,
): Level<g.RelationsByName<Rs[number] | g.RelationsOf<Bs[number]["layer"]>>> => {
  const [first, ...rest] = bases;
  const layer = g.layer(
    name,
    [first.layer, ...rest.map((base) => base.layer)],
    relations,
    statements,
  );

  return { layer, relations: layer.relations };
};

/**
 * The schema names C4 (the QTI service's v1 database, beside which Next installs for the crossing)
 * holds live or claims at adoption. Read from QTI-service's offline C4 evidence, not inferred:
 *
 * - Live schemas of its two databases,
 *   `~/.cache/qti-service/cutover3/catalog/ps1280-timeback/schemas.csv` and
 *   `.../catalog/rds-metis/schemas.csv` (their `qti`-rooted and level names);
 * - The names its adoption under key `qti` renames its levels to, and its private schema,
 *   `~/.cache/qti-service/cutover3/heads/qti/OWNERSHIP.md` (qti_qti, qti_qti_traits, qti_rubrics,
 *   qti_timeback_stored, qti_timeback, qti_timeback_lists, __grizzle_qti);
 * - V1's schema names under key `qti`, `~/.cache/qti-pie/v1-names/ps1280-rename-map.txt`, the V1
 *   names map Bjorn approved on 14 Dec (qti_content, qti_traits, qti_rubrics, qti_history,
 *   qti_current, qti_lists). The catalog CSVs miss these because they list grizzle's hashed
 *   internals (__qti_content_…, __qti_history_…, __qti_current_…). No layer of root `qti` may take
 *   one of these names ({@link levelSuffixes}).
 */
export const c4LiveSchemas = [
  "__grizzle_qti",
  "qti",
  "qti_content",
  "qti_current",
  "qti_history",
  "qti_lists",
  "qti_lom",
  "qti_lom_vocabulary",
  "qti_media",
  "qti_media_policy",
  "qti_qti",
  "qti_qti_traits",
  "qti_queries",
  "qti_rubrics",
  "qti_speech",
  "qti_timeback",
  "qti_timeback_lists",
  "qti_timeback_stored",
  "qti_traits",
  "qti_views",
  "rubrics",
  "timeback",
  "timeback_lists",
  "timeback_stored",
] as const;

/**
 * Each level's layer-name suffix, one table for every root (grizzle's ruling (ii), 15 Dec): a level
 * of root `r` is the layer `${r}_${suffix}`. No factory states a suffix of its own, and no root
 * overrides one. Every `qti_${suffix}` is clear of {@link c4LiveSchemas}, which tsc holds
 * ({@link levelSuffixesClearOfC4}): the stored level is `documents`, the traits `item_traits` and
 * the rubrics `scoring_rubrics`, since C4 holds qti_traits and qti_rubrics.
 */
export const levelSuffixes = {
  delivery: "delivery",
  documents: "documents",
  ledger: "ledger",
  registry: "registry",
  registryRoster: "registry_roster",
  rubrics: "scoring_rubrics",
  sessions: "sessions",
  traits: "item_traits",
} as const;

/**
 * Every layer root `qti` names, one per suffix.
 */
type QtiLayerName = `qti_${(typeof levelSuffixes)[keyof typeof levelSuffixes]}`;

/**
 * The layer names of root `qti` that C4 already holds: none, or tsc refuses
 * {@link levelSuffixesClearOfC4}.
 */
export type C4Clashes = Extract<QtiLayerName, (typeof c4LiveSchemas)[number]>;

/**
 * Holds by type that no `qti_${suffix}` is a schema C4 holds: a suffix that clashes makes
 * {@link C4Clashes} non-empty, and this declaration a type error.
 */
export const levelSuffixesClearOfC4: [C4Clashes] extends [never] ? true : never = true;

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
