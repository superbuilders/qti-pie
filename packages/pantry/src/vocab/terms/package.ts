/**
 * The terms of content packages that the schema (`#pantry/qti/package.ts`) and the importer
 * (`#pantry/import/program.ts`, `#pantry/import/overlays/package.ts`) both read. Loading this
 * module builds no relation of the schema, and reads no vocabulary: the generators that compose the
 * grammar read these constants (`#pantry/grammar/facets.ts`, `#pantry/grammar/include.ts`), and so
 * does a module pantry exports that writes a package without composing it
 * (`#pantry/package/admission.ts`).
 */
import type { RootOf } from "#pantry/grammar/package.ts";

/**
 * The path of a package's manifest, the one entry no `cp:file` need list and the one document that
 * is no resource's (spec reading `manifest-document`).
 */
export const manifestPath = "imsmanifest.xml";

/**
 * The resource type of an included fragment (QTI 3.0 Best Practice and Implementation Guide, §6.2:
 * `imsqti_fragment_xmlv3p0`, "QTI 3 inclusion (XInclude)").
 */
export const fragmentType = "imsqti_fragment_xmlv3p0";

/**
 * The resource type the content-packaging profile lists a document of each ASI root under, in the
 * profile's order: the ASI vocabulary's package roots (`#pantry/grammar/facets.ts` asi). A root
 * the schema types more than one way, a `qti-response-processing`, is listed under each.
 */
export const asiPackageRoots: readonly RootOf[] = [
  { root: "qti-assessment-item", type: "imsqti_item_xmlv3p0" },
  { root: "qti-assessment-test", type: "imsqti_test_xmlv3p0" },
  { root: "qti-assessment-section", type: "imsqti_section_xmlv3p0" },
  { root: "qti-assessment-stimulus", type: "imsqti_stimulus_xmlv3p0" },
  { root: "qti-response-processing", type: "imsqti_rptemplate_xmlv3p0" },
  { root: "qti-outcome-declaration", type: "imsqti_outcomes_xmlv3p0" },
  { root: "qti-response-processing", type: "imsqti_resprocessing_xmlv3p0" },
];
