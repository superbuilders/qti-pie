/**
 * The packages of the assembled-share cases (spec reading `fragment-placement`): each case is a
 * package of one or two items and the fragment they include, with the verdict the law oracle gives
 * it. The host's judgment (`#pantry/test/share-assembly.test.ts`) and PostgreSQL's
 * (`#pantry/test/share-assembly.db.test.ts`) read the same cases.
 *
 * @module
 */
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";

/**
 * The QTI items' namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The MathML namespace declaration every document of a case carries.
 */
const mathns = 'xmlns:m="http://www.w3.org/1998/Math/MathML"';

/**
 * An item whose body is the given markup, with the one choice interaction and the scoring the base
 * item has (the case's own markup is the only thing that differs between cases).
 *
 * @param identifier - The item's identifier.
 * @param body - The markup after the item's choice interaction.
 * @returns The item's document.
 */
const itemOf = (identifier: string, body: string): string =>
  `<qti-assessment-item xmlns:xi="http://www.w3.org/2001/XInclude" ${mathns} xmlns="${asi}" identifier="${identifier}" title="Item" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
    <qti-correct-response><qti-value>A</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <p id="intro">Pick one.</p>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-simple-choice identifier="A">A</qti-simple-choice>
      <qti-simple-choice identifier="B">B</qti-simple-choice>
    </qti-choice-interaction>
    ${body}
  </qti-item-body>
  <qti-response-processing>
    <qti-response-condition>
      <qti-response-if>
        <qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match>
        <qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value>
      </qti-response-if>
    </qti-response-condition>
  </qti-response-processing>
</qti-assessment-item>`;

/**
 * The manifest of a package of the given items, each depending on the one fragment.
 *
 * @param items - The items' file names.
 * @returns The manifest's document.
 */
const manifestOf = (
  items: readonly string[],
): string => `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M">
  <metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata>
  <organizations/>
  <resources>${items
    .map(
      (href, at) =>
        `<resource identifier="R${at}" type="imsqti_item_xmlv3p0" href="${href}"><file href="${href}"/><dependency identifierref="F"/></resource>`,
    )
    .join(
      "",
    )}<resource identifier="F" type="imsqti_fragment_xmlv3p0" href="fragment.xml"><file href="fragment.xml"/></resource></resources>
</manifest>`;

/**
 * The include every item's body ends with.
 */
const include = '<xi:include href="fragment.xml"/>';

/**
 * A fragment of a division holding the given markup.
 *
 * @param inner - The markup inside the division.
 * @returns The fragment's document.
 */
const divFragment = (inner: string): string => `<div xmlns="${asi}" ${mathns}>${inner}</div>`;

/**
 * What the law oracle gives a case's package: accepted, or refused under one law, "MathML share
 * cycle", which only the database judges (a rule over a recursive query), or "Idref target", which
 * the host judges too (its containment over the placed shares).
 */
export type Verdict =
  | { readonly kind: "accepted" }
  | { readonly kind: "refused"; readonly law: "Idref target" | "MathML share cycle" };

/**
 * A case: the markup of each item's body (before the include) and the fragment's document, and the
 * verdict the oracle gives the package.
 */
export interface Case {
  readonly fragment: string;
  readonly items: readonly string[];
  readonly name: string;
  readonly verdict: Verdict;
}

/**
 * The verdict of a case the oracle accepts.
 */
const accepted: Verdict = { kind: "accepted" };

/**
 * The verdict of a case refused by a share cycle.
 */
const cycle: Verdict = { kind: "refused", law: "MathML share cycle" };

/**
 * A case whose items' bodies end with the include.
 */
export const cases: readonly Case[] = [
  {
    fragment: divFragment("<p>f</p>"),
    items: ['<m:math><m:mi id="x">x</m:mi><m:share src="#x"/></m:math>'],
    name: "a share beside the element it names, in the item",
    verdict: accepted,
  },
  {
    fragment: divFragment('<m:math><m:share src="#x"/></m:math>'),
    items: ['<m:math><m:mi id="x">x</m:mi></m:math>'],
    name: "a share in the fragment naming an element of its item",
    verdict: accepted,
  },
  {
    fragment: divFragment('<m:math><m:mi id="y">y</m:mi></m:math>'),
    items: ['<m:math><m:share src="#y"/></m:math>'],
    name: "a share in the item naming an element of its fragment",
    verdict: accepted,
  },
  {
    fragment: divFragment('<m:math><m:mi id="y">y</m:mi><m:share src="#y"/></m:math>'),
    items: [""],
    name: "a share beside the element it names, in the fragment",
    verdict: accepted,
  },
  {
    fragment: divFragment('<m:math><m:mi xref="x">z</m:mi></m:math>'),
    items: ['<m:math><m:mi id="x">x</m:mi></m:math>'],
    name: "an xref in the fragment naming an element of its item",
    verdict: accepted,
  },
  {
    fragment: divFragment("<p>f</p>"),
    items: ['<p id="h">h</p><m:math><m:share src="#h"/></m:math>'],
    name: "a share naming an HTML element outside any math",
    verdict: accepted,
  },
  {
    fragment: divFragment('<m:math><m:mrow id="y"><m:share src="#x"/></m:mrow></m:math>'),
    items: ['<m:math><m:mrow id="x"><m:share src="#y"/></m:mrow></m:math>'],
    name: "a cycle across the include",
    verdict: cycle,
  },
  {
    fragment: `<m:math xmlns="${asi}" ${mathns}><m:share src="#x"/></m:math>`,
    items: [`<div id="x">${include}</div>`],
    name: "a cycle through the include's site",
    verdict: cycle,
  },
  {
    fragment: `<m:math xmlns="${asi}" ${mathns} id="mm"><m:share src="#p"/></m:math>`,
    items: [`<m:math><m:mrow><m:share src="#mm"/></m:mrow></m:math><div id="p">${include}</div>`],
    name: "a cycle through the include's site, whose spliced element a share of the item reaches first",
    verdict: cycle,
  },
  {
    fragment: divFragment('<p>f <m:math><m:mrow><m:share src="#x"/></m:mrow></m:math></p>'),
    items: [`<div id="x">${include}</div>`],
    name: "a cycle through the include's site and the HTML elements around the fragment's math",
    verdict: cycle,
  },
  {
    fragment: `<m:math xmlns="${asi}" ${mathns}><m:mrow id="y"><m:share src="#x"/></m:mrow><m:mrow id="z"><m:share src="#w"/></m:mrow></m:math>`,
    items: [
      '<m:math><m:mrow id="x"><m:share src="#z"/></m:mrow><m:mi id="w">w</m:mi></m:math>',
      '<m:math><m:mi id="x">x</m:mi><m:mrow id="w"><m:share src="#y"/></m:mrow></m:math>',
    ],
    name: "a fragment in two items whose share edges close a cycle only across the two assemblies",
    verdict: accepted,
  },
  {
    fragment: divFragment('<m:math><m:share src="#nowhere"/></m:math>'),
    items: ['<m:math><m:mi id="x">x</m:mi></m:math>'],
    name: "a share in the fragment naming no element of its assembly",
    verdict: { kind: "refused", law: "Idref target" },
  },
];

/**
 * The entries of a case's package.
 *
 * @param drawn - The case.
 * @returns Its entries by path.
 */
export const entriesOf = (drawn: Case): PackageEntries => {
  const text = new TextEncoder();
  const names = drawn.items.map((_, at) => (at === 0 ? "item.xml" : `item${at + 1}.xml`));

  return new Map([
    ["imsmanifest.xml", text.encode(manifestOf(names))],
    ["fragment.xml", text.encode(drawn.fragment)],
    ...drawn.items.map(
      (body, at) =>
        [
          names[at] ?? "item.xml",
          text.encode(
            itemOf(
              at === 0 ? "item" : `item${at + 1}`,
              body.includes("xi:include") ? body : body + include,
            ),
          ),
        ] as const,
    ),
  ]);
};
