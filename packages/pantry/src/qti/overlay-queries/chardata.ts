/**
 * The foreign elements' rules over their node (`#pantry/qti/chardata.ts`). An
 * {@link OpenElementName} row holds an element's expanded name and an {@link OpenElementType} row
 * its governing type, nothing more. Their laws pair those with the element's kind, parent and
 * governor, its parent's kind, and its parent's namespace, which are `Node`'s, or the parent's
 * own name where the parent is foreign.
 *
 * A parent's namespace is no stored value: under a parent of a kind it is `KindNamespace`'s, which
 * a check reads, and under a foreign parent it is that parent's own {@link OpenElementName}, which a
 * query matches. So each law that reads it is stated twice, once over each.
 *
 * And "N6 ancestry" over the flags each node stands under, its ancestry within its document with
 * its document's context (`ContextNode`, `#pantry/qti/names.ts`), to which each site's ancestry
 * is held too.
 */
import * as g from "@bjornpagen/grizzle";
import { openElementClasses } from "#pantry/grammar/kinds.ts";
import {
  Banned,
  HeldRootsUnder,
  KindByNameUnder,
  KindNamespace,
  Needs,
  NodeKind,
  StrictlyHeld,
  TypeAvailable,
  vocabularyNamespaceNames,
} from "#pantry/grammar/install.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { OpenElementName, OpenElementType } from "#pantry/qti/chardata.ts";
import { ContextNode } from "#pantry/qti/names.ts";
import { SiteTarget } from "#pantry/qti/tests.ts";
import { Node, typeGovernorOf } from "#pantry/qti/node.ts";
import { declared } from "#pantry/qti/law-entries.ts";

/**
 * Each foreign element's name, its namespace and its expanded spelling, beside its node's kind,
 * parent and its parent's kind, by the element's place.
 */
const OpenNameNode = g.derived(
  "OpenNameNode",
  g.query(QtiBase).rule((r) => {
    const { expanded, namespace, package: pkg, path, start } = g.v(OpenElementName, "name");
    const { kind, parent, parentKind } = g.v(Node, "node");

    return r
      .match(OpenElementName, { expanded, namespace, package: pkg, path, start })
      .match(Node, { kind, package: pkg, parent, parentKind, path, start })
      .find({ expanded, kind, namespace, package: pkg, parent, parentKind, path, start });
  }),
);

/**
 * Each foreign element under a foreign parent, by the element's place: its kind and namespace, and
 * its parent's namespace, the parent's own name's.
 */
const OpenNameUnderForeign = g.derived(
  "OpenNameUnderForeign",
  g.query(QtiBase).rule((r) => {
    const { namespace, package: pkg, path, start } = g.v(OpenElementName, "name");
    const { kind, parent } = g.v(Node, "node");
    const { namespace: parentNamespace } = g.v(OpenElementName, "parentName");

    return r
      .match(OpenElementName, { namespace, package: pkg, path, start })
      .match(Node, { kind, package: pkg, parent, path, start })
      .match(OpenElementName, { namespace: parentNamespace, package: pkg, path, start: parent })
      .find({ kind, namespace, package: pkg, parentNamespace, path, start });
  }),
);

/**
 * Each foreign element's governing type beside its node's kind, governor and parent's
 * kind, by the element's place.
 */
const OpenTypeNode = g.derived(
  "OpenTypeNode",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, type } = g.v(OpenElementType, "type");
    const { governor, kind, parentKind } = g.v(Node, "node");

    return r
      .match(OpenElementType, { package: pkg, path, start, type })
      .match(Node, { governor, kind, package: pkg, parentKind, path, start })
      .find({ governor, kind, package: pkg, parentKind, path, start, type });
  }),
);

/**
 * Each foreign element's governing type under a foreign parent, by the element's place, with the
 * parent's namespace, the parent's own name's.
 */
const OpenTypeUnderForeign = g.derived(
  "OpenTypeUnderForeign",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, type } = g.v(OpenElementType, "type");
    const { parent } = g.v(Node, "node");
    const { namespace: parentNamespace } = g.v(OpenElementName, "parentName");

    return r
      .match(OpenElementType, { package: pkg, path, start, type })
      .match(Node, { package: pkg, parent, path, start })
      .match(OpenElementName, { namespace: parentNamespace, package: pkg, path, start: parent })
      .find({ package: pkg, parentNamespace, path, start, type });
  }),
);

/**
 * The foreign elements' rules over their node, each named by its oracle law:
 *
 * - **"E1 derived":** a foreign element's governing type gives its node's governor
 *   (`typeGovernorOf`);
 * - **"Foreign element class":** an element's stored namespace agrees with its class against its
 *   parent's, `KindNamespace`'s under a parent of a kind and the parent's own name's under a
 *   foreign one;
 * - **"OpenElementName canonical":** no foreign element bears the expanded name of an element kind
 *   its parent admits there;
 * - **"XsiType available":** a foreign element's governing type is one its parent's namespace's
 *   schema set holds, or any under a namespace no vocabulary names;
 * - **"Strictly held":** a foreign element its parent's model holds only by `strict` wildcards has
 *   its governing type, unless its expanded name is one of the roots its schema set declares
 *   there.
 */
export const chardataOverlayLawsByName = {
  "E1 derived": declared("E1 derived", [
    g.check("E1_derived", OpenTypeNode, (t) => t.eq(t.governor, typeGovernorOf(t.kind, t.type))),
    g.contained(
      g.on(SiteTarget, "package", "path", "start", "ancestry"),
      g.on(ContextNode, "package", "path", "start", "ancestry"),
    ),
  ]),
  "Foreign element class": declared("Foreign element class", [
    g.check("Foreign_element_class", OpenNameNode, (o) => {
      const parentNamespace = KindNamespace.at("namespace", o.parentKind);

      return o.or([
        o.in(o.parentKind, openElementClasses),
        o.and([o.eq(o.kind, "no-namespace-element"), o.eq(o.namespace, "")]),
        g.Logic.whenHolds(
          KindNamespace.has(o.parentKind),
          () =>
            o.or([
              o.and([
                o.eq(o.kind, "own-namespace-element"),
                o.ne(o.namespace, ""),
                o.eq(o.namespace, parentNamespace),
              ]),
              o.and([
                o.eq(o.kind, "foreign-element"),
                o.ne(o.namespace, ""),
                o.ne(o.namespace, parentNamespace),
              ]),
            ]),
          false,
        ),
      ]);
    }),
    g.check("Foreign_element_class", OpenNameUnderForeign, (o) =>
      o.or([
        o.and([o.eq(o.kind, "no-namespace-element"), o.eq(o.namespace, "")]),
        o.and([
          o.eq(o.kind, "own-namespace-element"),
          o.ne(o.namespace, ""),
          o.eq(o.namespace, o.parentNamespace),
        ]),
        o.and([
          o.eq(o.kind, "foreign-element"),
          o.ne(o.namespace, ""),
          o.ne(o.namespace, o.parentNamespace),
        ]),
      ]),
    ),
  ]),
  "N6 ancestry": declared("N6 ancestry", [
    g.check("N6_ancestry", ContextNode, (n) =>
      n.and([
        g.Bit.disjoint(n.parentAncestry, Banned.row(n.kind)),
        g.Bit.subset(Needs.row(n.kind), n.parentAncestry),
      ]),
    ),
  ]),
  "OpenElementName canonical": declared("OpenElementName canonical", [
    g.check("OpenElementName_canonical", OpenNameNode, (o) =>
      g.Logic.whenHolds(
        KindByNameUnder.has(o.parentKind),
        () => o.not(g.Text.matches(o.expanded, KindByNameUnder.at("names", o.parentKind))),
        false,
      ),
    ),
  ]),
  "Strictly held": declared("Strictly held", [
    g.contained(
      g.on(
        g.select(OpenNameNode, (o) =>
          o.and([
            o.or(
              openElementClasses.map((kind) =>
                o.and([
                  o.eq(o.kind, kind),
                  o.not(g.Bit.disjoint(StrictlyHeld.row(o.parentKind), g.Bit.of(NodeKind, [kind]))),
                ]),
              ),
            ),
            g.Logic.whenHolds(
              HeldRootsUnder.has(o.parentKind),
              () => o.not(g.Text.matches(o.expanded, HeldRootsUnder.at("names", o.parentKind))),
              false,
            ),
          ]),
        ),
        "package",
        "path",
        "start",
      ),
      g.on(OpenElementType, "package", "path", "start"),
    ),
  ]),
  "XsiType available": declared("XsiType available", [
    g.check("XsiType_available", OpenTypeNode, (t) => {
      const parentNamespace = KindNamespace.at("namespace", t.parentKind);

      return t.or([
        t.in(t.parentKind, openElementClasses),
        g.Logic.whenHolds(
          KindNamespace.has(t.parentKind),
          () =>
            t.or([
              g.Text.matches(parentNamespace, TypeAvailable.at("namespaces", t.type)),
              t.not(t.in(parentNamespace, vocabularyNamespaceNames)),
            ]),
          false,
        ),
      ]);
    }),
    g.check("XsiType_available", OpenTypeUnderForeign, (t) =>
      t.or([
        g.Text.matches(t.parentNamespace, TypeAvailable.at("namespaces", t.type)),
        t.not(t.in(t.parentNamespace, vocabularyNamespaceNames)),
      ]),
    ),
  ]),
} as const;

/**
 * The queries of this module, each carrying its own name.
 */
export const chardataOverlayRelations = [
  OpenNameNode,
  OpenNameUnderForeign,
  OpenTypeNode,
  OpenTypeUnderForeign,
] as const;

/**
 * The rules of this module, {@link chardataOverlayLawsByName} flattened.
 */
export const chardataOverlayLaws = Object.values(chardataOverlayLawsByName).flat();
