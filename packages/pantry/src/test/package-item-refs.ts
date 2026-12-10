/**
 * The item refs `qti/package-item-ref.db.test.ts` imports beside a pool, with PostgreSQL as the
 * judge.
 */

/**
 * Each way an item ref can fail to name an item of another package, or name one with a variable
 * mapping or a template default its item's declarations refuse: its label, the package it is
 * imported as, its item ref, written beside a pool published under the package's name and `_pool`
 * as its `href` names it, and the one law the database refuses it under, with that law's rule.
 */
export const itemRefRefusals = [
  {
    label: "a path the pool lacks",
    law: "Package item ref target",
    name: "pkgref_lacks",
    ref: (held: string) => ({ href: `qti-package:${held}/items/k.xml`, identifier: "k" }),
    rule: "package-item-ref-target",
  },
  {
    label: "a document of the pool that is no item, its stimulus",
    law: "Package item ref target",
    name: "pkgref_stimulus",
    ref: (held: string) => ({ href: `qti-package:${held}/stimuli/s.xml`, identifier: "s" }),
    rule: "package-item-ref-target",
  },
  {
    label: "a package never published",
    law: "Package item ref target",
    name: "pkgref_nowhere",
    ref: (held: string) => ({
      href: `qti-package:${held}_unpublished/items/i.xml`,
      identifier: "i",
    }),
    rule: "package-item-ref-target",
  },
  {
    label: "the test's own package, by its own name, whose items a relative href names",
    law: "Package item ref target",
    name: "pkgref_own",
    ref: () => ({ href: "qti-package:pkgref_own/items/own.xml", identifier: "own2" }),
    rule: "package-item-ref-target",
  },
  {
    label: "an identifier other than its item's",
    law: "Item ref identifier",
    name: "pkgref_identifier",
    ref: (held: string) => ({ href: `qti-package:${held}/items/i.xml`, identifier: "other" }),
    rule: "item-ref-identifier",
  },
  {
    label: "the pool's item, mapping a variable the item does not declare",
    law: "Variable mapping source",
    name: "pkgref_mapsource",
    ref: (held: string) => ({
      content: '<qti-variable-mapping source-identifier="MISSING" target-identifier="MAPPED"/>',
      href: `qti-package:${held}/items/i.xml`,
      identifier: "i",
    }),
    rule: "variable-mapping-source",
  },
  {
    label: "the pool's item, mapping onto a variable the item declares",
    law: "Variable mapping target",
    name: "pkgref_maptarget",
    ref: (held: string) => ({
      content: '<qti-variable-mapping source-identifier="SCORE" target-identifier="RESPONSE"/>',
      href: `qti-package:${held}/items/i.xml`,
      identifier: "i",
    }),
    rule: "variable-mapping-target",
  },
  {
    label: "the pool's item, with a template default of its outcome",
    law: "Template default target",
    name: "pkgref_default",
    ref: (held: string) => ({
      content:
        '<qti-template-default template-identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-template-default>',
      href: `qti-package:${held}/items/i.xml`,
      identifier: "i",
    }),
    rule: "template-default-target",
  },
  {
    label: "a name that is no package name, an NCName that starts with a digit",
    law: "Href form",
    name: "pkgref_malformed",
    ref: () => ({ href: "qti-package:1pool/items/i.xml", identifier: "i" }),
    rule: "href-form",
  },
] as const;
