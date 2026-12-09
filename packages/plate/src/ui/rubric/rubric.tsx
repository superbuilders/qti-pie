/**
 * Plate's test rubric: `<Rubric>`, a React Server Component that writes the rubric blocks a test,
 * or one of its parts, shows the candidate, the way `<Item>` writes an item body.
 *
 * "Test content rubric block content (including parts and sections) must be presented to the
 * candidate ... when they initially enter the structure they are defined in. Test- or Part-level
 * rubric blocks are not required to be visible after their initial presentation, but must remain
 * available to candidates" (implementation guide §4.6.1, Rubric Blocks). So the host renders
 * `<Rubric>` for a structure as the candidate enters it, and keeps it within the candidate's reach
 * after; when and where it stands is the delivery's, which plate does not decide. Only the views a
 * block's `view` names see it ("The views in which the rubric block's content are to be shown",
 * information model §5.160.1), and plate writes the candidate's page alone, so the accepted test
 * holds only the blocks whose `view` names the candidate, and the redaction keeps each for the
 * candidate's view.
 *
 * One path with an item body's rubric. Each block is the Rubric Block module's node
 * (`#plate/content/rubric.ts`), redacted by the item's redaction walk (`redactTestRubric` in
 * `#plate/redact/walk.ts`), and written by the body walk (`nodesOf` in
 * `#plate/ui/item/content.tsx`) through the Rubric Block's view
 * (`#plate/ui/item/contents/rubric.tsx`), so its content is written element for element as an item
 * body's is, under plate's own parts, vocabulary and stylesheets (`plate-test-rubric` is styled as
 * `plate-item` is: both spread the one content root's attributes, `contentRootOf` in
 * `#plate/ui/attributes.ts`), each block a `plate-rubric` part. Its catalogs, the test document's
 * one set, are presented as an item's are: a glossary card beside its term, and read-aloud's
 * controls, one per said sentence of the blocks at the part that shows it, under the candidate's
 * supports and the host's speech, named by the page's one namer the host hands every `<Item>` and
 * `<Rubric>` of the page, every control in one read-aloud session keyed by the instance, and every
 * other kept card listed after the blocks (`#plate/ui/item/contents/catalog.tsx`). The voicing job
 * and the publish law find the same blocks' said parts (`saidOf`, `#plate/speech/said.ts`). A
 * rubric holds no interaction (reading `test-rubric-feedback-content`), so the walk's interaction
 * seams are defects, as a stimulus's are, and it has no review or solution state: what it shows is
 * the same whenever the candidate opens it.
 *
 * The parts it writes: `plate-test-rubric`, the root, a `div` carrying a content root's attributes
 * (the content-root marker and `data-keyword-emphasis` while the candidate's keyword emphasis
 * holds; no `lang`, since a test and a test part write no `xml:lang` admission admits, and each
 * block writes its own as its part's `lang`), with the scoped id `<instance>-rubric` and
 * `data-structure` naming the structure's kind (`test` or `test-part`), holding each block's
 * `plate-rubric` part in document order, then the listing of the kept cards.
 *
 * @module
 */
import { Option, Result } from "effect";
import type { ReactNode } from "react";
import { defaultView } from "#plate/content/contract.ts";
import { copyItemContent, itemContentNodes } from "#plate/content/modules.ts";
import { checkInstance, scopedId } from "#plate/instance.ts";
import { message } from "#plate/messages.ts";
import type { StructureRubric, TestStructure } from "#plate/model/item.ts";
import type { Namer } from "#plate/read-aloud/naming.ts";
import { planOf } from "#plate/read-aloud/placement.ts";
import { referencesIn } from "#plate/read-aloud/references.ts";
import { redactTestRubric } from "#plate/redact/walk.ts";
import { noSupports } from "@qti-pie/afa-pnp/supports.ts";
import {
  headingOffsetOf,
  missingInNodes,
  noSlots,
  noSpoken,
  nodesOf,
} from "#plate/ui/item/content.tsx";
import type { Holding, Walk } from "#plate/ui/item/content.tsx";
import { glossaryOf, listing, missingInCatalog } from "#plate/ui/item/contents/catalog.tsx";
import { InvalidInstance, UnrenderedNode } from "#plate/ui/item/errors.ts";
import type { Addressing } from "#plate/ui/item/html.ts";
import type { RubricProps } from "#plate/ui/props.ts";
import { contentRootOf } from "#plate/ui/attributes.ts";
import { ReadAloudItem } from "#plate/ui/read-aloud/session.tsx";
import { addressOf } from "#plate/speech/spoken.ts";
import { missingRecording, speechReadAloud } from "#plate/ui/read-aloud/speech.ts";
import {
  RubricAssetMissing,
  RubricReadAloudRefused,
  RubricMissing,
  RubricOutputTooLarge,
} from "#plate/ui/rubric/errors.ts";

/**
 * Report whether a structure's rubric is the one a host names.
 *
 * @param rubric The structure's rubric.
 * @param structure The structure the host names.
 * @returns Whether they are the same structure.
 */
const isStructure = (rubric: StructureRubric, structure: TestStructure): boolean =>
  structure.kind === "test"
    ? rubric.structure.kind === "test"
    : rubric.structure.kind === "test-part" && rubric.structure.identifier === structure.identifier;

/**
 * The defect of a rubric walk that meets a part only an item's body holds: a test rubric holds no
 * interaction, which the database refuses there, so the walk gave any its notice, and no module's
 * container.
 *
 * @param detail What the walk met.
 * @returns Never: it throws {@link UnrenderedNode}.
 */
const noItemPart = (detail: string): never => {
  throw new UnrenderedNode({ detail: `${detail} in a test's rubric block` });
};

/**
 * Render the rubric blocks one structure of an accepted test shows the candidate.
 *
 * @example
 *   <Rubric
 *     configuration={configuration}
 *     instance="sitting-42.part-1"
 *     namer={namer}
 *     outcomes={testOutcomes}
 *     structure={{ identifier: "P1", kind: "test-part" }}
 *     supports={supports}
 *     test={accepted}
 *   />;
 *
 * @param props The accepted test, the structure, the configuration, the instance, the test's
 *   outcome values and the candidate's supports ({@link RubricProps}), with `namer`, the page's one
 *   namer of its read-aloud controls, which the host hands every `<Item>` and `<Rubric>` the page
 *   shows (`pageNamer`, reading `read-aloud-controls`).
 * @returns The rubric's root.
 * @throws {RubricMissing} When the test lists no candidate rubric for the structure.
 * @throws {InvalidInstance} When the instance breaks a requirement of `checkInstance`.
 * @throws {RubricOutputTooLarge} When a printed variable of the rubric printed nothing, since its
 *   text passed its bound.
 * @throws {RubricAssetMissing} When a package URL in the rubric, its kept cards among it, names a
 *   file the configuration's `assets` gives no address.
 * @throws {RubricReadAloudRefused} Where the candidate reads aloud and read-aloud refuses the
 *   test's rubric: it fails closed, never silent.
 */
export const Rubric = (props: RubricProps & { readonly namer: Namer }): ReactNode => {
  const { configuration, instance, structure } = props;
  const { test } = props.test;
  const rubric = test.rubrics.find((each) => isStructure(each, structure));

  if (rubric === undefined) {
    throw new RubricMissing({ document: test.document, structure, test: test.identifier });
  }

  const breach = checkInstance(instance);

  if (Option.isSome(breach)) {
    throw new InvalidInstance({ breach: breach.value, token: instance });
  }

  const supports = props.supports ?? noSupports;
  const redacted = Result.getOrElse(
    redactTestRubric(props.test, rubric, { supports, view: defaultView }, props.outcomes),
    ({ bound, identifier, limit }) => {
      throw new RubricOutputTooLarge({ bound, identifier, limit, test: test.identifier });
    },
  );

  const catalogs = copyItemContent({
    "qti-assessment-stimulus-ref": [],
    "qti-catalog-info": redacted.content["qti-catalog-info"],
    "qti-companion-materials-info": [],
  })["qti-catalog-info"];
  const written = [
    ...redacted.body,
    ...itemContentNodes({
      "qti-assessment-stimulus-ref": [],
      "qti-catalog-info": catalogs,
      "qti-companion-materials-info": [],
    }),
  ];
  const addressing: Addressing = {
    assets: configuration.assets,
    document: redacted.document,
    instance,
    writing: "original",
  };
  const missing = missingInNodes(written, addressing) ?? missingInCatalog(catalogs, addressing);

  if (missing !== undefined) {
    throw new RubricAssetMissing({ document: test.document, path: missing, test: test.identifier });
  }

  /**
   * The rubric's read-aloud controls, as `<Item>`'s: a control for each said sentence of the test's
   * candidate rubric blocks, computed from the test's source when it was accepted (`said` of
   * `AcceptedTest`), each playing its card's one file, at the part of the shown blocks that shows
   * it (`planOf` in `#plate/read-aloud/placement.ts`), playing its catalog card's files, where the
   * candidate's supports read aloud by computer (`Supports.readAloud`); none otherwise. A test
   * whose rubric read-aloud refuses fails closed for a candidate who reads aloud
   * ({@link RubricReadAloudRefused}), never rendered silent. A test rubric shows no conditional
   * content, so nothing is shown in place. The walk makes each control as it writes the part it
   * stands at, so the page's namer names them in the order the page shows them.
   */
  const { said } = props.test;
  const reads = Option.exists(supports.readAloud, (reading) => reading === "computer-read-aloud");
  if (reads && !said.ok) {
    throw new RubricReadAloudRefused({
      document: test.document,
      refusals: said.refusals,
      test: test.identifier,
    });
  }

  const sentences = said.ok ? said.sentences : [];
  const unrecorded = reads ? missingRecording(sentences, addressing) : undefined;
  if (unrecorded !== undefined) {
    throw new RubricAssetMissing({
      document: test.document,
      path: unrecorded,
      test: test.identifier,
    });
  }

  const spoken: Holding = reads
    ? {
        plan: planOf(referencesIn(redacted.body), sentences, new Set()),
        readAloud: speechReadAloud(addressing, props.namer, configuration.locale),
      }
    : noSpoken;
  const outside: Walk = {
    addressing,
    credit: Option.none(),
    fileAddress: (href) =>
      Result.getOrThrowWith(
        addressOf(href, addressing),
        (path) => new RubricAssetMissing({ document: test.document, path, test: test.identifier }),
      ),
    formulas: "drawn",
    headingOffset: headingOffsetOf(written, configuration.headingLevel),
    locale: configuration.locale,
    scope: { kind: "plain" },
    slots: noSlots,
    spoken: noSpoken,
    standing: "flow",
  };

  return (
    <div
      {...contentRootOf("plate-test-rubric", {
        keywordEmphasis: supports.display.keywordEmphasis,
        lang: Option.none(),
      })}
      data-structure={structure.kind}
      id={scopedId(instance, "rubric")}
    >
      <ReadAloudItem
        failed={{
          description: message(configuration.locale, "readAloudFailed"),
          title: message(configuration.locale, "readAloudFailedTitle"),
        }}
        key={instance}
      >
        {nodesOf(redacted.body, {
          ...outside,
          scope: {
            answer: () => noItemPart("an interaction's answer"),
            container: (node) => noItemPart(`a container of ${node.module}`),
            glossary: glossaryOf(catalogs, redacted.body, addressing, configuration.locale),
            interaction: (interaction) => noItemPart(`a ${interaction.kind} interaction`),
            kind: "body",
            stimulus: () => Option.none(),
            verdict: Option.none(),
          },
          spoken,
        })}
        {listing(catalogs, redacted.body, (nodes) => nodesOf(nodes, outside), addressing)}
      </ReadAloudItem>
    </div>
  );
};
