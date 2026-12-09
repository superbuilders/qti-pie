/**
 * Alpha's attribute law (`#plate/alpha/attributes.ts`, spec reading `response-domain`): an item's
 * planted non-QTI attributes are each refused where they stand, and QTI's own are not. Oracle: the
 * ASI XSD's declarations (`standards` is declared on no element; `data-catalog-idref` and `class`
 * on `p`), QTI's shared vocabulary (`data-qti-aria-*`, section 1.1.1.4), the PCI configuration
 * object (a PCI's `data-*` are its properties) and MathML 3 (no `data-*`).
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { nonQtiAttributesOf } from "#plate/alpha/attributes.ts";

/**
 * An item holding each planted attribute beside QTI's own: `standards` on its root, a foreign
 * namespace's attribute on a paragraph, `data-x` on MathML and `data-grading-mode` on its text
 * entry.
 */
const planted = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:m="http://www.w3.org/1998/Math/MathML" xmlns:foo="urn:example:foo" identifier="i" title="i" adaptive="false" time-dependent="false" standards="CCSS.HSF.LE.A.2" xml:lang="en"><qti-response-declaration identifier="R" cardinality="single" base-type="string"/><qti-item-body><p data-qti-aria-label="x" data-catalog-idref="c1" foo:bar="1" class="a">Text <m:math display="block" data-x="1"><m:mi>x</m:mi></m:math></p><p><qti-text-entry-interaction response-identifier="R" data-grading-mode="math-equivalence" expected-length="5"/></p><qti-portable-custom-interaction response-identifier="R" module="m" custom-interaction-type-identifier="t" data-height="3"><qti-interaction-markup/></qti-portable-custom-interaction></qti-item-body></qti-assessment-item>`;

describe("the attribute law", () => {
  it.effect("refuses every attribute QTI does not define where it stands, and no other", () =>
    Effect.gen(function* plantedAttributes() {
      const found = yield* nonQtiAttributesOf("items/i.xml", new TextEncoder().encode(planted));
      assert.deepStrictEqual(found, [
        { attribute: "standards", path: "qti-assessment-item" },
        { attribute: "{urn:example:foo}bar", path: "qti-assessment-item/qti-item-body/p[1]" },
        {
          attribute: "data-x",
          path: "qti-assessment-item/qti-item-body/p[1]/{http://www.w3.org/1998/Math/MathML}math",
        },
        {
          attribute: "data-grading-mode",
          path: "qti-assessment-item/qti-item-body/p[2]/qti-text-entry-interaction",
        },
      ]);
    }),
  );
});
