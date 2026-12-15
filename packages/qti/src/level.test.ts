/**
 * The level record's types hold what the layer admits: a relation the layer does not admit cannot
 * be named, a relation is read at its own heading only, and a level over others admits its bases'
 * relations. The oracle is the layer's own `relationNames` and each relation's declared heading,
 * stated beside each case. The suffix table keeps root `qti`'s layers clear of the schemas C4
 * holds; that oracle is C4's own catalog and adoption evidence, which `c4LiveSchemas` lists with
 * its source.
 */
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, expect, it } from "vitest";
import {
  c4LiveSchemas,
  layerName,
  levelOver,
  levelSuffixes,
  levelSuffixesClearOfC4,
  rootLevel,
} from "#qti/level.schema.ts";

const Doc = g.relation("Doc", { path: g.natural, title: g.natural }, (r) => [r.path]);
const Note = g.relation("Note", { n: g.natural, path: g.natural }, (r) => [r.path, r.n]);
const Root = rootLevel("probe_root", [Doc], []);
const Over = levelOver("probe_over", [Root], [Note], []);

/**
 * Each case reads the record at a name or a heading; the function is never called.
 */
const cases = () => {
  /**
   * A root level admits its own relation, at its own type.
   */
  const doc: typeof Doc = Root.relations.Doc;
  /**
   * A level over others admits its bases' relations and its own.
   */
  const base: typeof Doc = Over.relations.Doc;
  const own: typeof Note = Over.relations.Note;
  // @ts-expect-error a relation the root layer does not admit: Note is the over level's own
  const foreign: unknown = Root.relations.Note;
  // @ts-expect-error a relation no layer declares
  const missing: unknown = Over.relations.Missing;
  // @ts-expect-error a relation read at another relation's heading: Doc has no attribute n
  const wrongHeading: typeof Note = Over.relations.Doc;
  const query = g.query("probe", Over.layer).rule((r) => {
    const { path } = r.vars({ doc: Over.relations.Doc }).doc;
    // @ts-expect-error an attribute the relation's heading does not have: Doc has path and title, not n
    return r.atom(Over.relations.Doc, { n: path, path }).project({ path });
  });

  return [doc, base, own, foreign, missing, wrongHeading, query];
};

describe("level records", () => {
  it("hold each relation under its own name, own and bases', and nothing else", () => {
    expect(cases).toBeTypeOf("function");
    assert.sameMembers(Object.keys(Root.relations), [...Root.layer.relationNames]);
    assert.sameMembers(Object.keys(Over.relations), [...Over.layer.relationNames]);
    expect(Over.relations.Doc).toBe(Doc);
    expect(Over.relations.Note).toBe(Note);
  });
});

describe("the level suffixes", () => {
  it("name no layer of root qti that C4 holds", () => {
    const held: ReadonlySet<string> = new Set(c4LiveSchemas);
    const levels = Object.keys(levelSuffixes).filter(
      (level): level is keyof typeof levelSuffixes => level in levelSuffixes,
    );
    const clashes = levels.map((level) => layerName("qti", level)).filter((name) => held.has(name));
    assert.deepStrictEqual(clashes, []);
    assert.isTrue(levelSuffixesClearOfC4);
  });

  it("are refused by type where one would clash", () => {
    /**
     * A suffix that names a schema C4 holds, as the table's `traits` did before `item_traits`.
     */
    type Clashing = Extract<`qti_${"traits"}`, (typeof c4LiveSchemas)[number]>;
    // @ts-expect-error qti_traits is a schema C4 holds, so the guard's type is never.
    const refused: [Clashing] extends [never] ? true : never = true;
    expect(refused).toBe(true);
  });
});
