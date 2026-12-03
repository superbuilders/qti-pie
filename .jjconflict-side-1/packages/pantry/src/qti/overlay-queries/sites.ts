/**
 * The sites as the database derives them (spec readings `inclusion-cycles`,
 * `include-as-information-model` and `include-target`): each section ref, which places the section
 * document it refers to in its test's assembly (information model §7.5: it "functions as a facade
 * for the qti-assessment-section to which it refers"), and each include pantry reads, under a
 * parent whose content model holds an explicit include particle; with each site's href path where
 * its href resolves to a path of the package.
 *
 * {@link sites} and {@link sitePaths} are queries any rule over `QtiBase` reads; {@link Site} and
 * {@link SitePath} are the same rows as relations of `Qti`, which the laws judge.
 */
import * as g from "@bjornpagen/grizzle";
import { includeParentKinds, NodeKind } from "#pantry/grammar/install.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { attributeValues } from "#pantry/qti/names.ts";
import { Node } from "#pantry/qti/node.ts";
import { Entry, Reference, ReferencePath } from "#pantry/qti/package.ts";
import { SiteTarget } from "#pantry/qti/tests.ts";
import { includeKind, sectionRefKind } from "#pantry/vocab/terms/tests.ts";

/**
 * The `xpointer` of each `xi:include` that writes one, by the include's place.
 */
export const xpointers = attributeValues("xpointer", [includeKind]);

/**
 * The `parse` of each `xi:include` that writes one, by the include's place, its value the
 * attribute's `xs:token` collapsed.
 */
export const parses = attributeValues("parse", [includeKind]);

/**
 * The includes pantry does not read, by the include's place: each that writes an `xpointer`, which
 * names a part of its resource by an XPointer pantry does not evaluate, or a `parse` of `text`,
 * which includes its resource "as the character information items" (XInclude 1.0 Second Edition,
 * §3.1), whose bytes pantry does not hold. Both are valid QTI: the information model's Include is
 * "the use of the XInclude feature" (§9.4.1), and XInclude and its XSD admit both (`XInclude.xsd`
 * lines 22 to 24). Valid content a system does not support is ignored, never refused (QTI 3.0
 * Conformance §3: "the applications must be able to ignore or remove the unsupported data"), so
 * such an include is stored as written, no site, and never included (spec reading
 * `inclusion-cycles`).
 */
const unreadIncludes = g
  .query(QtiBase)
  .rule((r) => {
    const { package: pkg, path, start } = g.v(xpointers, "xpointer");

    return r.match(xpointers, { package: pkg, path, start }).find({ package: pkg, path, start });
  })
  .rule((r) => {
    const { package: pkg, path, start } = g.v(parses, "parse");

    return r
      .match(parses, { package: pkg, path, start, value: "text" })
      .find({ package: pkg, path, start });
  });

/**
 * The site nodes, by their place, each with its node's context within its document: every section
 * ref, and every `xi:include` under a parent whose content model holds an explicit include particle
 * (spec reading `include-as-information-model`) but one pantry does not read ({@link
 * unreadIncludes}).
 */
const siteNodes = g
  .query(QtiBase)
  .rule((r) => {
    const n = g.v(Node, "site");

    return r
      .match(Node, {
        ancestry: n.ancestry,
        children: n.children,
        governor: n.governor,
        kind: sectionRefKind,
        nearest: n.nearest,
        nearestKind: n.nearestKind,
        package: n.package,
        parent: n.parent,
        parentKind: n.parentKind,
        path: n.path,
        start: n.start,
      })
      .find({
        ancestry: n.ancestry,
        children: n.children,
        governor: n.governor,
        kind: NodeKind.handle(sectionRefKind),
        nearest: n.nearest,
        nearestKind: n.nearestKind,
        package: n.package,
        parent: n.parent,
        parentKind: n.parentKind,
        path: n.path,
        start: n.start,
      });
  })
  .rule((r) => {
    const n = g.v(Node, "site");

    return r
      .match(Node, {
        ancestry: n.ancestry,
        children: n.children,
        governor: n.governor,
        kind: includeKind,
        nearest: n.nearest,
        nearestKind: n.nearestKind,
        package: n.package,
        parent: n.parent,
        parentKind: n.parentKind,
        path: n.path,
        start: n.start,
      })
      .where(r.in(n.parentKind, includeParentKinds))
      .where(r.not(unreadIncludes, { package: n.package, path: n.path, start: n.start }))
      .find({
        ancestry: n.ancestry,
        children: n.children,
        governor: n.governor,
        kind: NodeKind.handle(includeKind),
        nearest: n.nearest,
        nearestKind: n.nearestKind,
        package: n.package,
        parent: n.parent,
        parentKind: n.parentKind,
        path: n.path,
        start: n.start,
      });
  });

/**
 * Each site, by its element: its node's context within its document ({@link siteNodes}) and
 * `external`, whether its href resolves outside the package (its `href` {@link Reference}'s scope,
 * readings `absolute-hrefs` and `href-resolution`): an external include is stored as written and
 * never fetched, and an external section ref names no section of the package.
 */
export const sites = g
  .query(QtiBase)
  .rule((r) => {
    const s = g.v(siteNodes, "site");

    return r
      .match(siteNodes, s)
      .match(Reference, {
        name: "href",
        package: s.package,
        path: s.path,
        scope: "external",
        start: s.start,
      })
      .find({ ...s, external: true });
  })
  .rule((r) => {
    const s = g.v(siteNodes, "site");

    return r
      .match(siteNodes, s)
      .where(
        r.not(Reference, {
          name: "href",
          package: s.package,
          path: s.path,
          scope: "external",
          start: s.start,
        }),
      )
      .find({ ...s, external: false });
  });

/**
 * Each site's href path, by the site's element, where its href resolves to a path of the package
 * (its `href` {@link ReferencePath}): its `target`, the site's `kind`, and `entry`, whether
 * the package holds an entry at that path, which "File exists" requires. A site that writes no
 * href, or whose href resolves outside the package, has none (spec reading `include-target`).
 */
export const sitePaths = g
  .query(QtiBase)
  .rule((r) => {
    const { kind, package: pkg, path, start } = g.v(siteNodes, "site");
    const { target } = g.v(ReferencePath, "href");

    return r
      .match(siteNodes, { kind, package: pkg, path, start })
      .match(ReferencePath, { name: "href", package: pkg, path, start, target })
      .match(Entry, { package: pkg, path: target })
      .find({ entry: true, kind, package: pkg, path, start, target });
  })
  .rule((r) => {
    const { kind, package: pkg, path, start } = g.v(siteNodes, "site");
    const { target } = g.v(ReferencePath, "href");

    return r
      .match(siteNodes, { kind, package: pkg, path, start })
      .match(ReferencePath, { name: "href", package: pkg, path, start, target })
      .where(r.not(Entry, { package: pkg, path: target }))
      .find({ entry: false, kind, package: pkg, path, start, target });
  });

/**
 * {@link sites} as a relation of `Qti`, which "Include target", "Section ref target" and "Test
 * overlay" judge.
 */
export const Site = g.derived("Site", sites);

/**
 * {@link sitePaths} as a relation of `Qti`, which "File exists", "Include target" and "Section ref
 * target" judge.
 */
export const SitePath = g.derived("SitePath", sitePaths);

/**
 * The derived relations of the sites, each carrying its own name.
 */
export const siteRelations = [Site, SitePath] as const;

/**
 * The sites whose href stays in the package, of one kind, each with an href that names a path of
 * the package (spec reading `include-target`): a site whose href resolves outside it is stored as
 * written and never fetched, and names none.
 *
 * @param kind - The sites' kind.
 * @returns The selection.
 */
const internalSitesOf = (kind: typeof includeKind | typeof sectionRefKind) =>
  g.select(Site, (s) => s.and([s.eq(s.kind, kind), s.not(s.external)]));

/**
 * The section refs' hrefs whose path an entry holds, each naming a document of the package.
 */
const sectionRefPaths = g.select(SitePath, (s) => s.and([s.eq(s.kind, sectionRefKind), s.entry]));

/**
 * The laws over the sites, by the law each states:
 *
 * - **File exists:** a site's href path is an entry's (`File_exists`);
 * - **Include target:** an include whose href stays in the package has its href path;
 * - **Section ref target:** a section ref whose href stays in the package has its href path, and one
 *   whose path an entry holds names a document ({@link SiteTarget});
 * - **Test overlay:** a site's target is a site's, at its kind, context and href path.
 */
export const siteLawsByName = {
  "File exists": declared("File exists", [g.check("File_exists", SitePath, (s) => s.entry)]),
  "Include target": declared("Include target", [
    g.contained(
      g.on(internalSitesOf(includeKind), "package", "path", "start", "kind"),
      g.on(SitePath, "package", "path", "start", "kind"),
    ),
  ]),
  "Section ref target": declared("Section ref target", [
    g.contained(
      g.on(internalSitesOf(sectionRefKind), "package", "path", "start", "kind"),
      g.on(SitePath, "package", "path", "start", "kind"),
    ),
    g.contained(
      g.on(sectionRefPaths, "package", "path", "start"),
      g.on(SiteTarget, "package", "path", "start"),
    ),
  ]),
  "Test overlay": declared("Test overlay", [
    g.contained(
      g.on(SiteTarget, "package", "path", "start", "kind", "nearest", "nearestKind", "parentKind"),
      g.on(Site, "package", "path", "start", "kind", "nearest", "nearestKind", "parentKind"),
    ),
    g.contained(
      g.on(SiteTarget, "package", "path", "start", "target"),
      g.on(SitePath, "package", "path", "start", "target"),
    ),
  ]),
} as const;
