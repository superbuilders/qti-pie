/**
 * The key-text bounds of `#pantry/qti/limits.ts` against grizzle's
 * own entry accounting: each bound fits the binding key its doc names, the bound beside every other
 * text of that key, by grizzle's `keyTextBytes`, the check its compile makes when it refuses a key
 * whose B-tree entry a text could outgrow (`UnrepresentableKey`). A key the ledger or the QTI
 * database binds a bound by (the identifier's, the base value's) is held where it is declared.
 * `TaxonEntry`'s heading of three LOM texts at `lomTextBytes` is held by the schema's own compile,
 * which refuses a key whose fields do not fit, naming every fault (`UnrepresentableKey`).
 * `keyTextBytes` weighs a text beside fields at their worst order and padding, so it allows a
 * LOM text fewer bytes (797) than that compile's judgment of the one heading admits.
 */
import * as g from "@bjornpagen/grizzle";
import { assert, describe, it } from "@effect/vitest";
import {
  EntryPath,
  entryPathBytes,
  identifierBytes,
  langTextBytes,
  literalTextBytes,
  PackageName,
} from "#pantry/qti/limits.ts";

/**
 * A closed id's column, a code of its roster, as a key holds it.
 */
const code = g.int2;

describe("qti/key-bounds", () => {
  it("fits each key text's bound beside the other texts of the key it binds, by grizzle's entry accounting", () => {
    assert.isAtMost(
      entryPathBytes,
      g.keyTextBytes([PackageName, code, EntryPath, g.natural, EntryPath, g.natural]),
      "Instance's lookup (package, assemblyKind, assembly, document, parent, siteDocument, site), three paths, within grizzle's keyTextBytes, the most bytes a text holds beside a key's other fields, which its compile refuses a key past",
    );
    assert.isAtMost(
      identifierBytes,
      g.keyTextBytes([PackageName, EntryPath, EntryPath, g.natural, code, g.natural, g.natural]),
      "NumberedReading's key (package, assembly, path, start, attribute, scopeInstance, scope, number), its number a stretch of its reference's identifier",
    );
    assert.isAtMost(
      literalTextBytes,
      g.keyTextBytes([PackageName, EntryPath, g.natural, code]),
      "Literal's reference target (package, path, start, text, baseType)",
    );
    assert.isAtMost(
      langTextBytes,
      g.keyTextBytes([g.natural, PackageName, EntryPath]),
      "ListedLang's heading (general, lang, package, path), and \"Document lang\"'s by value",
    );
  });
});
