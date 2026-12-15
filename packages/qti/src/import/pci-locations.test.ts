/**
 * Admission of a portable custom interaction's module locations (`pci-module-location`,
 * `pci-configuration-location` and the grammar's content model), held to cases whose verdicts the
 * QTI 3.0.1 sources decide, each quoted beside its case. Each case is a one-item package
 * (`#qti/test/pci-admission.ts`) admitted whole by `admitHeldEntries`, as the offline check and the
 * import admit one.
 *
 * Oracle: the specification. The base and the extension are the implementation guide's (§3.7.12.2:
 * "Otherwise it should be assumed to be a QTI content package relative path"; appendix D: "'.js'
 * will be assumed") and the information model's (§5.77.1: "Relative URLs indicate relative paths
 * in the QTI content package"); the content model is the ASI XSD's; and an address outside the
 * package is refused by Bjorn's ruling of 2026-12-15 (no third-party runtime download: every
 * executable comes from the package).
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { admitHeldEntries } from "#qti/import/admit.ts";
import { memoryMediaStore } from "#qti/package/media.ts";
import { entriesOf, pciAdmissionCases } from "#qti/test/pci-admission.ts";

describe("admission of a PCI's module locations", () => {
  for (const { name, pkg, rules, source } of pciAdmissionCases) {
    it.effect(`${name} (${source})`, () =>
      Effect.gen(function* admitCase() {
        const judged = yield* Effect.result(
          admitHeldEntries(entriesOf(pkg)).pipe(Effect.provide(memoryMediaStore)),
        );

        assert.deepStrictEqual(
          judged._tag === "Success"
            ? []
            : judged.failure._tag === "ImportRefused"
              ? judged.failure.rules
              : [judged.failure._tag],
          rules,
          judged._tag === "Failure" && judged.failure._tag === "ImportRefused"
            ? judged.failure.detail
            : name,
        );
      }),
    );
  }
});
