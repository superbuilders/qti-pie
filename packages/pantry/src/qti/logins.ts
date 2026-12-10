/**
 * Pantry's two logins over `Qti` and their programs, plain grizzle values: {@link uploaderAppOf}'s
 * login, the import's, whose one workload is the publish ({@link insertWrite}) and the one read it
 * needs before it, the traits of the items of other packages its item refs name
 * ({@link itemTraitsOf}), and {@link authorAppOf}'s login, the export's, whose workloads are reads
 * alone ({@link authorReads}, {@link cnPartsOf}). A login is the trust boundary (whoever holds its
 * password opens any of its roles), so a process that uploads content holds no author read and a
 * process that reads content can write nothing.
 *
 * Which login publishes a package depends on what is installed above `Qti`:
 *
 * - **Where the ledger is installed** (`@qti-pie/ledger`, whose levels stand above `Qti` in every
 *   installation that grades), the one door is the ledger's login, `PublisherApp` (`publisher_app`,
 *   `publisherOf` of `@qti-pie/ledger/publication.ts`), whose one program, `publish`, writes a
 *   package's rows ({@link insertWrite}) and its compile's verdicts in one transaction.
 *   {@link uploaderAppOf}'s login is no door there: its write founds a package with no verdict,
 *   which the ledger's "Compiled at publication" refuses as `refused` of kind `above`, and no
 *   application composes {@link insertWrite} with the verdicts' insert by hand.
 * - **Where no ledger is installed** (pantry's own tests and command line), {@link uploaderAppOf}'s
 *   login is the door: its grizzle config's `logins` lists it, and {@link authorAppOf}'s login if
 *   it serves the author reads, beside its own logins over its top level. grizzle installs a login
 *   over any level of a listed schema, and its PostgreSQL role carries its level
 *   (`qti__uploader_app`), so its process serves the committed `served/uploader_app.json` and
 *   compiles nothing of the levels above `Qti`, whose laws over a `Qti` write refuse it as
 *   `refused` of kind `above`.
 *
 * A login that writes rows of its own level beside a package's, as the ledger's publisher writes
 * the verdicts, holds a role over that level that holds `Qti` whole and spreads
 * {@link uploaderWrites} into its insert and write lists beside its own relations, and puts the
 * union of {@link insertWrite} and its own ChangeSet (`ChangeSet.union`) in that role's workload.
 *
 * Login and role names are unique across an installation, so the application names none of its own
 * `uploader_app`, `author_app`, `uploader` or `author` where it lists pantry's.
 *
 * A package is published whole and never changed or removed: every relation of `Qti` is closed, so
 * its name is one revision forever, `(package, item)` names the exact tree a child was served in
 * every install, and a fix is a package of its own under a new name, beside the old one, which
 * stays as history (Bjorn, 2026-11-23: "closed = never changed or deleted"). The publish
 * ({@link insertWrite}) is declared with no rows, an empty array for each relation an import
 * inserts, so each insert is an array member that takes a package's rows with each call. grizzle
 * compiles it wherever it compiles a workload: `grizzle generate`, which writes the compiled login
 * as the served file (`migrations/qti/served/uploader_app.json` for this package's own), and
 * `grizzle check`, which compiles it again and holds the file to it. A schema whose writes cannot
 * compile then fails there, never at the first import (R87, whose one unfilled field made every
 * import's ChangeSet refuse once a migrated schema ran it). A process serves that file and compiles
 * nothing: it applies the served `insertWrite` member to each package's rows (`importRowsOf` of
 * `#pantry/import/program.ts`; the W5 amendment's C19).
 *
 * @see https://github.com/bjornpagen/grizzle/blob/ba267d2a60aa526167e00b2395cbe17d9dc12b68/docs/operations.md#migrations
 * @see https://github.com/bjornpagen/grizzle/blob/ba267d2a60aa526167e00b2395cbe17d9dc12b68/docs/schema.md#levels
 */
import * as g from "@bjornpagen/grizzle";
import { pipe, Record as Rec, Struct } from "effect";
import { documentScan, entriesOf } from "#pantry/export/scan.ts";
import { packageFactsOf } from "#pantry/import/write.ts";
import { EntryPath, PackageName } from "#pantry/qti/limits.ts";
import { CnPartText } from "#pantry/qti/overlay-queries/mathml-cn.ts";
import { ItemTrait } from "#pantry/qti/overlay-queries/tests.ts";
import { PackageItemRef } from "#pantry/qti/package.ts";
import { Author, Uploader } from "#pantry/qti/roles.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { ItemRefDocument } from "#pantry/qti/tests.ts";

/**
 * The relations the publish derives and inserts in its second stratum, its resolution, never from
 * rows the importer builds: each item ref's item ({@link resolvedTargets}) and that item's traits
 * ({@link resolvedTraits}). The importer's roster names them on the XML side of pantry's split
 * (`resolvedNames` of `#pantry/import/roster.ts`), which this side does not import
 * (`import/boundary.test.ts`); `import/roster.test.ts` holds that list to the relations
 * {@link insertWrite}'s second stratum inserts.
 */
const resolvedRelations = ["ItemRefTarget", "ItemRefTrait"] as const;

/**
 * Each relation an import writes (grizzle's `insertableNamesOf`), inserted once by its key with no
 * row (`insertAll`, which types and checks each key's rows as that relation's own insert), every
 * owner in the same stratum as its whole family (the W5 amendment's A, C19): {@link insertWrite}'s
 * inserts.
 *
 * GRIZZLE-PENDING: Q2: the rowless ChangeSet builder declares these inserts by relation name with
 * no rows.
 */
const packageInserts = packageFactsOf(
  pipe(
    Struct.pick(Qti.relations, g.insertableNamesOf(Qti)),
    Struct.omit(resolvedRelations),
    Rec.map(() => new Map<string, never>()),
  ),
);

/**
 * The heading of the packages a publish founds, its one parameter `packages`: a relation parameter
 * of one field, each package's name, so one call founds any number of packages, each its own unit,
 * which the call borrows exclusively. Its caller states exactly the names its rows are keyed by,
 * as `importPackages` of `#pantry/import/package.ts` derives them from the rows. The laws hold the
 * stored rows to the definitions whatever the list: a package left out whose rows need a
 * resolution is refused at the COMMIT ("Own item ref resolved", "Every trait stated"), one that
 * needs none is stored as it would be listed, and a name added that the call writes no row of only
 * takes its unit's borrow, its resolution at a stored package's rows deriving rows it holds. A
 * level that writes beside the publish (`@qti-pie/ledger/publication.ts` publisherOf) keys its own
 * resolution by the same parameter, through this heading.
 */
export const writtenPackagesHeading = { package: PackageName } as const;

/**
 * The item each item ref of the packages written names (`ItemRefTarget`, `#pantry/qti/tests.ts`),
 * read from the rows the publish's first stratum wrote: an item document of the item ref's own
 * package, by the item ref's `ItemRefDocument`, the item's package the item ref's; or one of
 * another package, by its `PackageItemRef` (spec reading `package-item-ref`).
 */
const resolvedTargets = g
  .query(Qti)
  .rule((r) => {
    const written = r.relation("packages", writtenPackagesHeading);
    const { package: pkg } = g.v(written, "ownWritten");
    const { path, start, target } = g.v(ItemRefDocument, "ownTarget");

    return r
      .match(written, { package: pkg })
      .match(ItemRefDocument, { package: pkg, path, start, target })
      .find({ itemPackage: pkg, itemPath: target, package: pkg, path, start });
  })
  .rule((r) => {
    const written = r.relation("packages", writtenPackagesHeading);
    const { package: pkg } = g.v(written, "otherWritten");
    const { itemPackage, itemPath, path, start } = g.v(PackageItemRef, "otherTarget");

    return r
      .match(written, { package: pkg })
      .match(PackageItemRef, { itemPackage, itemPath, package: pkg, path, start })
      .find({ itemPackage, itemPath, package: pkg, path, start });
  });

/**
 * Each trait of the item each item ref of the packages written names, where that item is a
 * document of a package the same call writes (`ItemRefTrait`, `#pantry/qti/tests.ts`): the item's
 * `ItemTrait` (`#pantry/qti/overlay-queries/tests.ts`), read from the rows the first stratum wrote,
 * of the item ref's own package by its `ItemRefDocument`, or of another package of the call by its
 * `PackageItemRef`. An item of a package the call does not write is the caller's to state
 * ({@link itemTraitsOf}): a write that founds a package reads no package it does not hold, whose
 * key it binds to nothing it holds, so a founding it missed could follow it in no serial order
 * (grizzle's `BorrowRefused`).
 */
const resolvedTraits = g
  .query(Qti)
  .rule((r) => {
    const written = r.relation("packages", writtenPackagesHeading);
    const { package: pkg } = g.v(written, "traitWritten");
    const { path, start, target } = g.v(ItemRefDocument, "ownTraits");
    const { trait } = g.v(ItemTrait, "ownTrait");

    return r
      .match(written, { package: pkg })
      .match(ItemRefDocument, { package: pkg, path, start, target })
      .match(ItemTrait, { package: pkg, path: target, trait })
      .find({ package: pkg, path, start, trait });
  })
  .rule((r) => {
    const written = r.relation("packages", writtenPackagesHeading);
    const { package: pkg } = g.v(written, "refWritten");
    const { package: itemPackage } = g.v(written, "itemWritten");
    const { itemPath, path, start } = g.v(PackageItemRef, "writtenRef");
    const { trait } = g.v(ItemTrait, "writtenTrait");

    return r
      .match(written, { package: pkg })
      .match(PackageItemRef, { itemPackage, itemPath, package: pkg, path, start })
      .match(written, { package: itemPackage })
      .match(ItemTrait, { package: itemPackage, path: itemPath, trait })
      .find({ package: pkg, path, start, trait });
  });

/**
 * The publish of packages under their names, the import's write program, insert-only:
 * {@link packageInserts} and no delete, so a role that holds only INSERT on `Qti` (grizzle's
 * `insert` option) runs it, and a package's name is one revision forever. An import applies it to
 * the rows of any number of packages in one transaction, `db.workload.insertWrite.once({ facts: {
 * insert: rows }, params: { packages } })`, the rows `importRowsOf` builds for each
 * (`#pantry/import/program.ts`), concatenated relation by relation, and `packages` their names
 * ({@link writtenPackagesHeading}); `importPackages` of `#pantry/import/package.ts` is that call.
 *
 * It is two strata of one transaction, which founds every package of the call, each its own
 * sealed unit. The first inserts the rows the importer built; the second, its resolution, inserts
 * what the database derives of them and stores: each item ref's item ({@link resolvedTargets}),
 * and the traits of an item of a package the call writes ({@link resolvedTraits}), each a query
 * over the state the first stratum left; and the traits of an item of a package it does not
 * write, which its caller read before the write through {@link itemTraitsOf} and states as
 * `facts.insert.ItemRefTrait` (`foreignTraitsOf` of `#pantry/import/program.ts`), since a write
 * that founds a package reads no package it does not hold. So a test and the items it names by
 * `qti-package:` publish in one call as in two. No reader derives either again: a reader of a test
 * reads its members' items and traits at the test's own package, never by a read of another
 * package (grizzle's sealed-reference limit, `docs/grizzle-findings.md`). Their laws hold the
 * stored rows sound and complete: "Foreign item ref resolved", "Own item ref resolved", "Item ref
 * target named", "Trait of its item" and "Every trait stated".
 *
 * Every row is keyed by its package's name, which its caller gives it, and the paths and
 * positions in it, and every relation of `Qti` is closed. A package under a name no package holds
 * is inserted whole; the same package again under its name inserts nothing; and another package
 * under a stored name meets `Package`'s key and the keys the two share, and is refused, so nothing
 * stored is ever replaced in place: a replace in one transaction that kept an item's identifier
 * would pass a ledger's containment, deferred to COMMIT, and change the tree under a session it
 * recorded. Two packages that share a manifest identifier under two names are two packages. The
 * read-back `founded` names each package whose `Package` row the call added, so the outcome says
 * of each package whether the call founded it or found it stored, and a write whose commit got no
 * answer is settled by running it again. The call is one transaction: a refusal of any package
 * refuses every one.
 *
 * It is over the schema, so a workload of any role that holds `Qti` whole and inserts every
 * relation of it holds it: the uploader role's ({@link uploaderAppOf}'s login), where no ledger is
 * installed, and the ledger's publisher's, which unions it with the compile's verdicts
 * (`@qti-pie/ledger/publication.ts` publisherOf), where one is.
 */
export const insertWrite = g.ChangeSet.sequence(
  g.ChangeSet.empty(Qti).insertAll(packageInserts),
  g.ChangeSet.empty(Qti)
    .insert(Qti.relations.ItemRefTarget, resolvedTargets)
    .insert(Qti.relations.ItemRefTrait, resolvedTraits)
    .insertAll({ ItemRefTrait: [] }),
).read("founded", (delta) =>
  g.query(Qti).rule((r) => {
    const { package: pkg } = g.v(delta.added(Qti.relations.Package), "founded");

    return r.match(delta.added(Qti.relations.Package), { package: pkg }).find({ package: pkg });
  }),
);

/**
 * The traits of a package's item documents (`ItemTrait`, `#pantry/qti/overlay-queries/tests.ts`),
 * by the package's name: each item's path and trait. A publish reads them, before its write, for
 * each other package its item refs name (`foreignTraitsOf` of `#pantry/import/program.ts`), and
 * states them as its item refs' `ItemRefTrait` facts, which "Every trait stated" and "Trait of its
 * item" hold equal to these at its COMMIT. The package read is sealed, so they stand as read.
 */
export const itemTraitsOf = g.answered(
  g.query(Qti).rule((r) => {
    const { path, trait } = g.v(ItemTrait, "trait");

    return r
      .match(ItemTrait, { package: r.param("package", PackageName), path, trait })
      .find({ path, trait });
  }),
);

/**
 * The relations the uploader role writes, by name and by the mode it writes each by
 * ({@link Uploader}): every stored relation of `Qti`, each closed, so under `insert`, only inserted
 * into, never updated or deleted from. A role over a higher level that writes a package beside rows
 * of its own, in one transaction ({@link insertWrite}), spreads each list into its list of the
 * same mode beside its own relations, as the ledger's publisher does.
 */
export const uploaderWrites = g.wholeWritesOf(Qti);

/**
 * The author login's reads, as its first workload holds them, the export's: one document's ordered
 * scan and a package's entries with each entry's document or media digest
 * (`#pantry/export/scan.ts`), and `packageOf`, the `Package` row by its key, its name. Each is over
 * `Qti`, so a workload of any author role holds them.
 */
export const authorReads = {
  documentScan,
  entriesOf,
  packageOf: Qti.relations.Package,
} as const;

/**
 * Each part of the judged `m:cn`s of one document of a package ({@link CnPartText}), by the
 * package's name and the document's path: the read pantry's views suite holds those parts to the
 * item's text by (`src/qti/attribute-views.db.test.ts`). No process of pantry's runs it.
 *
 * It is in the committed workload because grizzle serves a program only from a workload of a login
 * of the installation: its plan reads the judged `cn`s' stored relation by an equality lookup on a
 * `cn`'s package, path, separators' count and start, an index no other program of the installation
 * asks for, which `grizzle generate` installs only for a program of the installation's own
 * workload. pantry has no installation of its tests' own, as the ledger's result suite has, with a
 * configuration and a database of its own (`packages/ledger/grizzle.result.config.ts`).
 *
 * So every installation carries what it asks: the law's index on the judged `cn`s, by package, path
 * and separators' count, is by start too, and a partial one, where the count is above 0, serves
 * this read alone, each kept at every write of the judged `cn`s. Since the first widened,
 * `qti.__recheck()` reads the judged `cn`s by package, path, count and start through it, where that
 * read scanned them whole.
 */
export const cnPartsOf = g.answered(
  g.query(Qti).rule((r) => {
    const { base, form, part, start, text, type } = g.v(CnPartText, "part");

    return r
      .match(CnPartText, {
        base,
        form,
        package: r.param("package", PackageName),
        part,
        path: r.param("path", EntryPath),
        start,
        text,
        type,
      })
      .find({ base, part, start, text, type });
  }),
);

/**
 * A login's connection limit as its installation states it: the most sessions of the login
 * PostgreSQL admits at once (grizzle's `connections`, its role's CONNECTION LIMIT), which the
 * installation sizes as the sessions its own processes open, each process's pool times the
 * processes, so no number is the library's. A positive integer: grizzle refuses 0 and any login
 * unbounded.
 */
export interface LoginLimit {
  readonly connections: number;
}

/**
 * The uploader application's login over `Qti`, over its uploader role (`#pantry/qti/roles.ts`
 * `Uploader`), with one workload, the import's write program, {@link insertWrite}, every insert of
 * the importer's rows an array member, and the one read the import makes before it,
 * {@link itemTraitsOf}, the traits of another package's items its item refs name: so whoever holds
 * its password publishes packages and reads nothing else through it. grizzle compiles a ChangeSet
 * from its Description, which names each insert and none of its rows, so it is the program every
 * package's import applies, compiled once into the served file
 * (`migrations/qti/served/uploader_app.json`). Compiling it also guards the refusals of the write
 * program itself: the schema's own compile already refuses a column or a relation no write fills,
 * and this one refuses a write outside the uploader role (`OutsideRole`, an update or a delete
 * among them) and a stratum no order of its statements keeps every key at (`UnorderableStratum`).
 *
 * Its role holds `Qti`'s whole views, as grizzle requires of a role that runs a program over `Qti`
 * (`#pantry/qti/roles.ts` `Uploader`), but the login serves none of the author's reads: a `Db` of
 * it has `insertWrite` and `itemTraitsOf` as its workload's members.
 *
 * It is the door only where no ledger is installed above `Qti`: where one is, the ledger's
 * "Compiled at publication" refuses its write, a package with no compile's verdict, as `refused` of
 * kind `above`, and packages are published through the ledger's `PublisherApp`
 * (`@qti-pie/ledger/publication.ts` publisherOf) instead.
 *
 * Where it is installed, its PostgreSQL role is the one grizzle's `roleNameOf` gives it. A login
 * over `Qti` is a login of any installation whose levels include `Qti`. Its installation states its
 * connection limit ({@link LoginLimit}).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 * @see https://github.com/bjornpagen/grizzle/blob/ba267d2a60aa526167e00b2395cbe17d9dc12b68/docs/access.md#security-model
 */
export const uploaderAppOf = (limit: LoginLimit) =>
  g.login(Qti, "uploader_app", [Uploader], {
    connections: limit.connections,
    workload: [g.workload(Uploader, { insertWrite, itemTraitsOf })],
  });

/**
 * The uploader application's login, the type of {@link uploaderAppOf}'s: the type the runtime serves
 * the login's committed workload as (`#pantry/db/served.ts`), read by `import type` alone.
 */
export type UploaderAppLogin = ReturnType<typeof uploaderAppOf>;

/**
 * The author application's login over `Qti`, over its author role (`#pantry/qti/roles.ts`
 * `Author`), a read role, with two workloads and no write:
 *
 * - **the reads** ({@link authorReads}): one document's ordered scan and a package's entries with
 *   each entry's document or media digest, each compiled by `grizzle generate` into the login's
 *   served file, its access paths earning their indexes (the W5 amendment's C20); and `packageOf`,
 *   the `Package` row by its name, a key member whose handle's `get` the export reads to refuse a
 *   name no package has, so every read pantry runs is a member of the workload;
 * - **the views suite's read**: {@link cnPartsOf}, each part of one document's judged `m:cn`s, in the
 *   workload only so that the installation holds the index its plan reads through.
 *
 * Packages are published through {@link uploaderAppOf}'s login, or the ledger's `PublisherApp`
 * where the ledger is installed, never through this login.
 *
 * Where it is installed, its PostgreSQL role is the one grizzle's `roleNameOf` gives it. A login
 * over `Qti` is a login of any installation whose levels include `Qti`, so an application that
 * stacks levels over `Qti` lists it, with the connection limit it states ({@link LoginLimit}).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 * @see https://github.com/bjornpagen/grizzle/blob/eb56d58bb3191b6645f1334dc55f63c7a73c2dc4/packages/engine/src/program/names.ts#L61-L76
 */
export const authorAppOf = (limit: LoginLimit) =>
  g.login(Qti, "author_app", [Author], {
    connections: limit.connections,
    workload: [g.workload(Author, authorReads), g.workload(Author, { cnParts: cnPartsOf })],
  });

/**
 * The author application's login, the type of {@link authorAppOf}'s: the type the runtime serves the
 * login's committed workload as (`#pantry/db/served.ts`), read by `import type` alone.
 */
export type AuthorAppLogin = ReturnType<typeof authorAppOf>;
