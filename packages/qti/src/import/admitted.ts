/**
 * The two values admission mints, opaque: a package admission kept ({@link QtiPackage}, minted by
 * `admitEntries` of `#qti/import/admit.ts`) and the rows it is written as ({@link PackageProgram},
 * minted by `admitPackage` of `#qti/import/program.ts`). Each is an instance of a class this module
 * holds and never exports, whose private key no other declaration can state, as processing's
 * `Graded` is keyed by a symbol its module never exports (`grade.ts` of `@qti-pie/processing`): no
 * code can make one by a literal (the key cannot be stated), by a cast (casts are banned) or
 * through `any` (banned too). A private member, unlike a symbol key, is no property a spread
 * copies, so an admitted value spread with a field replaced (`{ ...program, insert }`) is no
 * admitted value either. Every consumer that takes one, the import's write (`importPackages`,
 * `importAdmittedThrough`), the ledger's publication (`publishInputOf`) and qti-history's publish
 * (`publishFactsOf`, whose facts the PUT's input reads), writes only what admission judged.
 *
 * This module is no entry of the package's `exports` map, so no other package reaches its mints.
 * Within qti they are called by the minters alone: {@link admittedPackage} by `admitEntries`;
 * {@link admittedProgram} by `admitPackage`, by `programNamed` (an admitted program under another
 * name, the program `admitPackage` builds under it) and by `programOf` of `#qti/import/wire.ts`,
 * which reads back what an admission worker's `admitPackage` built, after the structured clone
 * dropped its class.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import type {
  AdmittedDocument,
  CanonicalDocument,
  MediaEntry,
  QtiPackageFields,
} from "#qti/import/admit.ts";
import type { ForeignItemRef, Insert } from "#qti/import/extract.ts";
import type { PackageProgramFields } from "#qti/import/program.ts";

/**
 * An admitted package: its fields, each an own property, and a private key only this class states.
 */
class AdmittedPackage implements QtiPackageFields {
  /**
   * The key: no value at run time, a member no other declaration states.
   */
  declare private readonly admitted: true;
  readonly documents: readonly AdmittedDocument[];
  readonly manifest: CanonicalDocument;
  readonly media: readonly MediaEntry[];
  readonly usageDataRoots: ReadonlyMap<string, string>;

  /**
   * @param fields - The package admission kept.
   */
  constructor(fields: QtiPackageFields) {
    this.documents = fields.documents;
    this.manifest = fields.manifest;
    this.media = fields.media;
    this.usageDataRoots = fields.usageDataRoots;
  }
}

/**
 * An admitted program: its fields, each an own property (the wire's `wireOf` reads them), and a
 * private key only this class states.
 */
class AdmittedProgram implements PackageProgramFields {
  /**
   * The key: no value at run time, a member no other declaration states.
   */
  declare private readonly admitted: true;
  readonly documents: PackageProgramFields["documents"];
  readonly foreign: readonly ForeignItemRef[];
  readonly insert: Insert;
  readonly media: readonly MediaEntry[];
  readonly package: g.Sha256;

  /**
   * @param fields - The program's rows.
   */
  constructor(fields: PackageProgramFields) {
    this.documents = fields.documents;
    this.foreign = fields.foreign;
    this.insert = fields.insert;
    this.media = fields.media;
    this.package = fields.package;
  }
}

/**
 * A package as admission keeps it (`admitEntries` of `#qti/import/admit.ts`): its fields
 * ({@link QtiPackageFields}), minted only by admission.
 */
export type QtiPackage = AdmittedPackage;

/**
 * Everything one admitted package is written as (`admitPackage` of `#qti/import/program.ts`): its
 * fields ({@link PackageProgramFields}), minted only by `admitPackage` and its kin.
 */
export type PackageProgram = AdmittedProgram;

/**
 * Mint an admitted package. Only `admitEntries` calls it.
 *
 * @param fields - The package admission kept.
 * @returns The package.
 */
export const admittedPackage = (fields: QtiPackageFields): QtiPackage =>
  new AdmittedPackage(fields);

/**
 * Mint an admitted program. Only `admitPackage`, `programNamed` and the wire's `programOf` call it.
 *
 * @param fields - The program's rows.
 * @returns The program.
 */
export const admittedProgram = (fields: PackageProgramFields): PackageProgram =>
  new AdmittedProgram(fields);
