/**
 * The level record's types hold what the layer admits: a relation the layer does not admit cannot be named, a relation
 * is read at its own heading only, and a level over others admits its bases' relations. The oracle is the layer's own
 * `relationNames` and each relation's declared heading, stated beside each case.
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { assert, describe, expect, it } from "vitest";
import { levelOver, rootLevel } from "#qti/level.schema.ts";

const Doc = gSchema.relation("Doc", { path: gSchema.natural, title: gSchema.natural }, (r) => [r.path]);
const Note = gSchema.relation("Note", { n: gSchema.natural, path: gSchema.natural }, (r) => [r.path, r.n]);
const Root = rootLevel("probe_root", [Doc], []);
const Over = levelOver("probe_over", [Root], [Note], []);

/** Each case reads the record at a name or a heading; the function is never called. */
const cases = () => {
  /** A root level admits its own relation, at its own type. */
  const doc: typeof Doc = Root.relations.Doc;
  /** A level over others admits its bases' relations and its own. */
  const base: typeof Doc = Over.relations.Doc;
  const own: typeof Note = Over.relations.Note;
  // @ts-expect-error a relation the root layer does not admit: Note is the over level's own
  const foreign: unknown = Root.relations.Note;
  // @ts-expect-error a relation no layer declares
  const missing: unknown = Over.relations.Missing;
  // @ts-expect-error a relation read at another relation's heading: Doc has no attribute n
  const wrongHeading: typeof Note = Over.relations.Doc;
  const query = gSchema.query("probe", Over.layer).rule((r) => {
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
