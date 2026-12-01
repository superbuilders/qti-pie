/**
 * The identity overlays' rules over a query (`#pantry/qti/identity.ts`): an {@link SsmlScope} row's
 * fragment and a {@link CatalogScope} row's scope are each read up the tree, which needs the
 * element's kind and parent, and only `Node` holds them; and the ID/IDREF tables of a document and
 * of an assembly, the ids its IDREFs name ({@link IdrefTarget}), the IDs' values ({@link IdValue})
 * and the values a fragment's SSML attributes hold ({@link SsmlValue}), are
 * projections no table stores, so the laws over them are rules over a query.
 */
import * as g from "@bjornpagen/grizzle";
import { QtiBase } from "#pantry/qti/base.ts";
import { CatalogScope, PlacedId, ShareFragment, SsmlScope } from "#pantry/qti/identity.ts";
import { Document } from "#pantry/qti/chardata.ts";
import { PlacedShareTarget, ShareTarget } from "#pantry/qti/mathml-share.ts";
import {
  attributeValues,
  Idref,
  IdValue,
  QtiViews,
  SsmlValue,
  TextIdref,
} from "#pantry/qti/names.ts";
import { documentStart, Node } from "#pantry/qti/node.ts";
import { instanceAnchors } from "#pantry/qti/overlay-queries/tests.ts";
import { Instance, Site } from "#pantry/qti/tests.ts";
import { includeKind } from "#pantry/vocab/terms/tests.ts";
import { anyText } from "#pantry/grammar/install.ts";
import { declared } from "#pantry/qti/law-entries.ts";

/**
 * Each SSML scope beside its element's kind and parent, by the element's place.
 */
const SsmlScopeNode = g.derived(
  "SsmlScopeNode",
  g.query(QtiBase).rule((r) => {
    const { fragment, package: pkg, path, start } = g.v(SsmlScope, "scope");
    const { kind, parent } = g.v(Node, "node");

    return r
      .match(SsmlScope, { fragment, package: pkg, path, start })
      .match(Node, { kind, package: pkg, parent, path, start })
      .find({ fragment, kind, package: pkg, parent, path, start });
  }),
);

/**
 * Each catalog scope beside its element's kind and parent, by the element's place.
 */
const CatalogScopeNode = g.derived(
  "CatalogScopeNode",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, scope, start } = g.v(CatalogScope, "scope");
    const { kind, parent } = g.v(Node, "node");

    return r
      .match(CatalogScope, { package: pkg, path, scope, start })
      .match(Node, { kind, package: pkg, parent, path, start })
      .find({ kind, package: pkg, parent, path, scope, start });
  }),
);

/**
 * The ID/IDREF table of each document, a projection of its IDs' values onto (package, path,
 * idDigest, owner) ({@link IdValue}): the bindings of admitted elements' IDs, each by its SHA-256,
 * which "DocumentId key" holds to one element per (document, id) and "Idref target" resolves an
 * IDREF among by its digest (R2). An element the grammar does not admit where it stands keeps its
 * `DocumentId` but binds nothing.
 */
const IdBinding = g.derived(
  "IdBinding",
  g.query(QtiViews).rule((r) => {
    const { idDigest, owner, package: pkg, path } = g.v(IdValue, "id");

    return r
      .match(IdValue, { admitted: true, idDigest, owner, package: pkg, path })
      .find({ idDigest, owner, package: pkg, path });
  }),
);

/**
 * The ID/IDREF table of each assembly, a projection of its placed IDs: an id, by its SHA-256
 * (`PlacedId.idDigest`), the element it is bound to (its document's `path` and its `owner`
 * position), and the instance of the document that holds it, which "Idref target" resolves IDREFs
 * among. "DocumentId key" keys it through
 * {@link AnchoredId} and {@link CopiedId}: an included fragment's ID is distinct from its item's, a
 * fragment placed twice in one item holds its IDs twice, as its merged document does (information
 * model §2.12), and a section document a test references twice holds its IDs once (§7.5.3).
 */
export const AssembledId = g.derived(
  "AssembledId",
  g.query(QtiBase).rule((r) => {
    const { assembly, idDigest, instance, owner, package: pkg, path } = g.v(PlacedId, "placed");

    return r
      .match(PlacedId, { assembly, idDigest, instance, owner, package: pkg, path })
      .find({ assembly, idDigest, instance, owner, package: pkg, path });
  }),
);

/**
 * Each placed ID, by its SHA-256 (`PlacedId.idDigest`), with the anchor of its instance
 * (`instanceAnchors`, `#pantry/qti/overlay-queries/tests.ts`): the copy of a section or of the
 * assembly's root that holds it. Its key on `(package, assembly, anchor, idDigest)` is cvc-id
 * clause 2 within a copy, so a fragment placed twice in one item, or in one test's copy, holds its
 * IDs twice, as the merged document does. The bound element's document is its instance's, so it is
 * no field.
 */
const anchoredIdRows = g.query(QtiBase).rule((r) => {
  const {
    anchor,
    anchorDocument,
    assembly,
    instance,
    package: pkg,
  } = g.v(instanceAnchors, "anchor");
  const { idDigest, owner } = g.v(PlacedId, "placed");

  return r
    .match(instanceAnchors, { anchor, anchorDocument, assembly, instance, package: pkg })
    .match(PlacedId, { assembly, idDigest, instance, owner, package: pkg })
    .find({ anchor, anchorDocument, assembly, idDigest, instance, owner, package: pkg });
});

/**
 * {@link anchoredIdRows} as a relation of `Qti`, each ID by its copy and its bound element's
 * instance and position: the copy's document and the bound element's are each the document of an
 * instance, so neither is a field. Its key on `(package, assembly, anchor, idDigest)` is cvc-id
 * clause 2 within a copy.
 */
const AnchoredId = g.derived(
  "AnchoredId",
  g.query(QtiBase).rule((r) => {
    const { anchor, assembly, idDigest, instance, owner, package: pkg } = g.v(anchoredIdRows, "id");

    return r
      .match(anchoredIdRows, { anchor, assembly, idDigest, instance, owner, package: pkg })
      .find({ anchor, assembly, idDigest, instance, owner, package: pkg });
  }),
);

/**
 * The documents whose copies bind each ID of an assembly, by the assembly, the ID's SHA-256 and
 * the copy's document. Two copies of one section document a test references twice are one
 * document's, and hold its IDs once, since "A test may refer to the same section multiple times
 * within a test" (information model §7.5.3); two copies of one document hold the same bindings, and
 * {@link AnchoredId}'s key holds a copy to one binding per ID, so its key on `(package, assembly,
 * idDigest)` is cvc-id clause 2 across the merged document.
 */
const CopiedId = g.derived(
  "CopiedId",
  g.query(QtiBase).rule((r) => {
    const { anchorDocument, assembly, idDigest, package: pkg } = g.v(anchoredIdRows, "id");

    return r
      .match(anchoredIdRows, { anchorDocument, assembly, idDigest, package: pkg })
      .find({ anchorDocument, assembly, idDigest, package: pkg });
  }),
);

/**
 * The assemblies that hold an external include, by the assembly: an instance whose document holds
 * an include whose href resolves outside the package, stored as written and never fetched (spec
 * reading `include-target`).
 */
const externalAssemblies = g.query(QtiBase).rule((r) => {
  const { assembly, document, package: pkg } = g.v(Instance, "instance");

  return r
    .match(Instance, { assembly, document, package: pkg })
    .match(Site, { external: true, kind: includeKind, package: pkg, path: document })
    .find({ assembly, package: pkg });
});

/**
 * The ids a document's IDREFs name (spec reading `fragment-placement`), by the document and the
 * id's SHA-256, `idDigest`, with the document's `assembled`: each {@link Idref} token, each
 * {@link TextIdref} token, and each same-document `m:share`'s id ({@link ShareFragment}, MathML 3
 * §4.2.7), every one a view of its document's tree, so the set is no stored projection. A document
 * in no assembly resolves each in its own IDs; one in an assembly, in its assembly's, once per
 * instance ({@link JudgedPlacedIdref}).
 */
const idrefTargetRows = g
  .query(QtiViews)
  .rule((r) => {
    const { package: pkg, path, tokenDigest } = g.v(Idref, "token");
    const { assembled } = g.v(Document, "document");

    return r
      .match(Idref, { package: pkg, path, tokenDigest })
      .match(Document, { assembled, package: pkg, path })
      .find({ assembled, idDigest: tokenDigest, package: pkg, path });
  })
  .rule((r) => {
    const { package: pkg, path, tokenDigest } = g.v(TextIdref, "token");
    const { assembled } = g.v(Document, "document");

    return r
      .match(TextIdref, { package: pkg, path, tokenDigest })
      .match(Document, { assembled, package: pkg, path })
      .find({ assembled, idDigest: tokenDigest, package: pkg, path });
  })
  .rule((r) => {
    const { assembled, idDigest, package: pkg, path } = g.v(ShareFragment, "share");

    return r
      .match(ShareFragment, { assembled, idDigest, package: pkg, path })
      .find({ assembled, idDigest, package: pkg, path });
  });

/**
 * {@link idrefTargetRows} as a relation of the schema, which "Idref target" reads for a document
 * in no assembly.
 */
const IdrefTarget = g.derived("IdrefTarget", idrefTargetRows);

/**
 * The IDREF targets of documents in no assembly, each an id of its own document; an assembled
 * document's resolve per instance ({@link JudgedPlacedIdref}).
 */
const unassembledTargets = g.select(IdrefTarget, (t) => t.eq(t.assembled, false));

/**
 * Each id an instance's IDREFs name, its document's {@link idrefTargetRows}, by its assembly and
 * its SHA-256, in an assembly that holds no external include: "Idref target" holds each to its
 * assembly's IDs. An assembly that holds one merges a resource pantry never fetches, whose IDs an
 * IDREF of the assembly may name (XInclude 1.0 Second Edition §4: the result "merges the source
 * infoset with the infosets of resources identified by URI references"), so pantry cannot tell a
 * dangling IDREF from one the resource binds: it admits the assembly's IDREFs unjudged, and the
 * assembly's include is `UnplacedInclude`'s `external`, so no player delivers its item (QTI 3.0
 * Conformance §3, "ignore or remove the unsupported data").
 */
const JudgedPlacedIdref = g.derived(
  "JudgedPlacedIdref",
  g.query(QtiViews).rule((r) => {
    const { assembly, document, package: pkg } = g.v(Instance, "instance");
    const { idDigest } = g.v(idrefTargetRows, "target");

    return r
      .match(Instance, { assembly, document, package: pkg })
      .match(idrefTargetRows, { idDigest, package: pkg, path: document })
      .where(r.not(externalAssemblies, { assembly, package: pkg }))
      .find({ assembly, idDigest, package: pkg });
  }),
);

/**
 * Every MathML `share`'s `src`, by its element's place, with its value ({@link attributeValues}).
 */
const shareSrcs = attributeValues("src", ["m:share"]);

/**
 * The `src`s of the MathML `share`s whose value is a fragment of its own document, each by its
 * element's place, with its value, its lexical form collapsed (an `xs:anyURI`'s whiteSpace): those
 * that start with `#` and are more than the `#` alone, exactly MathML 3 §4.2.7's same-document
 * reference, `#` and one or more characters, as the oracle reads it (`fragmentOfSrc`,
 * `#pantry/test/oracle.ts`). Its length is stated as `value ≠ "#"`, which beside the `#` it starts
 * with is `charLength(value) > 1`, since grizzle reads a length in no query. A `src` whose value
 * has text before its `#`, or none after it, names a file (spec reading `file-references`), which
 * no law here reads.
 */
const shareSources = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value, valueDigest } = g.v(shareSrcs, "src");

  return r
    .match(shareSrcs, { package: pkg, path, start, value, valueDigest })
    .where(r.and([r.eq(g.Text.startsWith(value, "#"), true), r.ne(value, "#")]))
    .find({ package: pkg, path, start, value, valueDigest });
});

/**
 * {@link shareSources} as a relation of the schema, which "E1 derived" holds both ways to the
 * {@link ShareFragment} rows: each such `src` has its row, and each row is one.
 */
const ShareSource = g.derived("ShareSource", shareSources);

/**
 * Each {@link ShareFragment} beside its `src`'s value ({@link shareSources}), by the share's place:
 * what "E1 derived" holds its `id` to, the value after its `#`.
 */
const ShareFragmentValue = g.derived(
  "ShareFragmentValue",
  g.query(QtiBase).rule((r) => {
    const { id, package: pkg, path, start } = g.v(ShareFragment, "share");
    const { value, valueDigest } = g.v(shareSources, "src");

    return r
      .match(ShareFragment, { id, package: pkg, path, start })
      .match(shareSources, { package: pkg, path, start, value, valueDigest })
      .find({ id, package: pkg, path, start, value, valueDigest });
  }),
);

/**
 * The marks a trim names, by the trim's `speak`, its own fragment, and the `mark`: each `mark` of
 * the trim's fragment whose name is the trim's value, the one statement that a trim names a `mark`,
 * each name by its SHA-256 ({@link SsmlValue}'s `valueDigest`). "SSML trim mark" holds every trim
 * to one, and keys them by the trim's value's digest, so a name a trim names is defined once; a
 * mark name no trim names may repeat.
 */
const TrimmedMark = g.derived(
  "TrimmedMark",
  g.query(QtiViews).rule((r) => {
    const { package: pkg, path, start: fragment, valueDigest } = g.v(SsmlValue, "trim");
    const { start } = g.v(SsmlValue, "mark");

    return r
      .match(SsmlValue, { kind: "ssml:speak", package: pkg, path, start: fragment, valueDigest })
      .match(SsmlValue, { fragment, kind: "ssml:mark", package: pkg, path, start, valueDigest })
      .find({ fragment, package: pkg, path, start, valueDigest });
  }),
);

/**
 * The names a `lookup` refers to a `lexicon` by, each in its element's fragment.
 */
const lookupRefs = g.select(SsmlValue, (l) => l.eq(l.kind, "ssml:lookup"));

/**
 * The names each fragment's `lexicon`s define.
 */
const lexiconIds = g.select(SsmlValue, (d) => d.eq(d.kind, "ssml:lexicon"));

/**
 * A `speak`'s `startmark` and `endmark`, each of which names a `mark` of its own fragment.
 */
const speakTrims = g.select(SsmlValue, (t) => t.eq(t.kind, "ssml:speak"));

/**
 * The SSML scopes whose fragment is read from the parent: every element but a `speak` and a
 * document's root.
 */
const inheritedScopes = g.select(SsmlScopeNode, (s) =>
  s.and([s.ne(s.kind, "ssml:speak"), s.ne(s.parent, documentStart)]),
);

/**
 * The catalog scopes read from the parent: every element but a `qti-catalog-info` and a document's
 * root.
 */
const inheritedCatalogScopes = g.select(CatalogScopeNode, (s) =>
  s.and([s.ne(s.kind, "qti-catalog-info"), s.ne(s.parent, documentStart)]),
);

/**
 * The identity overlays' rules over a query, each named by its oracle law:
 *
 * - **"DocumentId key":** one admitted element per (document, id), one binding per (assembly, anchor,
 *   id) within a copy, and one per (assembly, id) across the copies, two copies of one referenced
 *   section holding its bindings once (cvc-id clause 2; information model §7.5.3);
 * - **"E1 derived":** a placed ID is an ID of its document, its value and owner {@link IdValue}'s;
 *   each `share`'s same-document `src` has its {@link ShareFragment} and each row is one
 *   ({@link ShareSource}), its `id` the `src`'s value after the `#` ({@link ShareFragmentValue}); a
 *   `qti-catalog-info` is its own catalog scope and a `speak` its own fragment, a root that is
 *   neither the document node's, and every other element's its parent's;
 * - **"Idref target":** an IDREF of a document in no assembly names an admitted binding of its
 *   document, and a placed one a binding of its assembly;
 * - **"SSML lexicon reference"** (spec reading `ssml-document-is-fragment`; SSML 1.1 §3.1.5.2 and
 *   §3.1.5.1): a `lookup`'s `ref` names a `lexicon` of its own fragment, the one statement that a
 *   lookup names a `lexicon`;
 * - **"SSML trim mark"** (spec reading `ssml-document-is-fragment`; SSML 1.1 §3.1.1.1: "Only markers
 *   defined once in the document, i.e. that are unique, are permitted as the value of either
 *   startmark or endmark"): a `speak`'s `startmark` and `endmark` each name a `mark` its own
 *   fragment defines exactly once, a `speak` being its own fragment ({@link TrimmedMark}). A mark
 *   name may otherwise repeat.
 */
export const identityOverlayLawsByName = {
  "DocumentId key": declared("DocumentId key", [
    g.key(g.on(IdBinding, "package", "path", "idDigest")),
    g.key(g.on(AnchoredId, "package", "assembly", "anchor", "idDigest")),
    g.key(g.on(CopiedId, "package", "assembly", "idDigest")),
  ]),
  "E1 derived": declared("E1 derived", [
    g.contained(
      g.on(PlacedId, "package", "path", "start", "idDigest", "owner"),
      g.on(IdValue, "package", "path", "start", "idDigest", "owner"),
    ),
    g.mirrors(
      g.on(ShareSource, "package", "path", "start"),
      g.on(ShareFragment, "package", "path", "start"),
    ),
    g.check("E1_derived", ShareFragmentValue, (f) =>
      f.eq(f.value, g.Text.concat(g.Type.literal(anyText, "#"), f.id)),
    ),
    g.contained(
      g.on(ShareTarget, "package", "path", "idDigest", "targetStart"),
      g.on(IdBinding, "package", "path", "idDigest", "owner"),
    ),
    g.contained(
      g.on(
        PlacedShareTarget,
        "package",
        "assembly",
        "idDigest",
        "target",
        "targetStart",
        "targetInstance",
      ),
      g.on(AssembledId, "package", "assembly", "idDigest", "path", "owner", "instance"),
    ),
    g.check("E1_derived", CatalogScopeNode, (s) =>
      s.or([
        s.and([s.eq(s.kind, "qti-catalog-info"), s.eq(s.scope, s.start)]),
        s.and([
          s.ne(s.kind, "qti-catalog-info"),
          s.eq(s.parent, documentStart),
          s.eq(s.scope, documentStart),
        ]),
        s.and([s.ne(s.kind, "qti-catalog-info"), s.ne(s.parent, documentStart)]),
      ]),
    ),
    g.contained(
      g.on(inheritedCatalogScopes, "package", "path", "parent", "scope"),
      g.on(CatalogScope, "package", "path", "start", "scope"),
    ),
    g.check("E1_derived", SsmlScopeNode, (s) =>
      s.or([
        s.and([s.eq(s.kind, "ssml:speak"), s.eq(s.fragment, s.start)]),
        s.and([
          s.ne(s.kind, "ssml:speak"),
          s.eq(s.parent, documentStart),
          s.eq(s.fragment, documentStart),
        ]),
        s.and([s.ne(s.kind, "ssml:speak"), s.ne(s.parent, documentStart)]),
      ]),
    ),
    g.contained(
      g.on(inheritedScopes, "package", "path", "parent", "fragment"),
      g.on(SsmlScope, "package", "path", "start", "fragment"),
    ),
  ]),
  "Idref target": declared("Idref target", [
    g.contained(
      g.on(unassembledTargets, "package", "path", "idDigest"),
      g.on(IdBinding, "package", "path", "idDigest"),
    ),
    g.contained(
      g.on(JudgedPlacedIdref, "package", "assembly", "idDigest"),
      g.on(AssembledId, "package", "assembly", "idDigest"),
    ),
  ]),
  "SSML lexicon reference": declared("SSML lexicon reference", [
    g.contained(
      g.on(lookupRefs, "package", "path", "fragment", "valueDigest"),
      g.on(lexiconIds, "package", "path", "fragment", "valueDigest"),
    ),
  ]),
  "SSML trim mark": declared("SSML trim mark", [
    g.contained(
      g.on(speakTrims, "package", "path", "start", "valueDigest"),
      g.on(TrimmedMark, "package", "path", "fragment", "valueDigest"),
    ),
    g.key(g.on(TrimmedMark, "package", "path", "fragment", "valueDigest")),
  ]),
} as const;

/**
 * The queries of this module, each carrying its own name.
 */
export const identityOverlayRelations = [
  AnchoredId,
  AssembledId,
  JudgedPlacedIdref,
  CatalogScopeNode,
  CopiedId,
  IdBinding,
  IdrefTarget,
  ShareFragmentValue,
  ShareSource,
  SsmlScopeNode,
  TrimmedMark,
] as const;

/**
 * The rules of this module, {@link identityOverlayLawsByName} flattened.
 */
export const identityOverlayLaws = Object.values(identityOverlayLawsByName).flat();
