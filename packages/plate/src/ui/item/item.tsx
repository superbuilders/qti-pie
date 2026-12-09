/**
 * Plate's server shell: `<Item>`, a React Server Component that writes an opened item's whole
 * body as server React elements and hands each interaction to its island, or, in review and
 * solution, to its plain server markup, a Media to its replay island, which posts nothing.
 *
 * The host renders it on the server and passes it as `children` to its own client form, which
 * wraps it in `<Responses value onChange>` (`@qti-pie/plate/ui/client`). It holds no state, renders
 * no `Responses`, fetches nothing and suspends on nothing. It builds the page from plate's own
 * redaction, so nothing an item withholds (a correct response, a mapping, hidden feedback, a
 * template value it does not print) reaches the page, and everything QTI decides (the seeded
 * shuffle, each response's declaration, the feedback and template content the record shows, the
 * printed variables) is the core's.
 *
 * @module
 */
import { Option, Result } from "effect";
import type { Key, ReactNode } from "react";
import { defaultView } from "#plate/content/contract.ts";
import { copyItemContent, itemContentNodes } from "#plate/content/modules.ts";
import type { ItemPayloadsHeld } from "#plate/content/modules.ts";
import { checkInstance, scopedId } from "#plate/instance.ts";
import { message } from "#plate/messages.ts";
import { redactedInteractionsIn } from "#plate/model/interactions.ts";
import type { Namer } from "#plate/read-aloud/naming.ts";
import type { Interaction, RedactedLevel, RedactedNode } from "#plate/model/item.ts";
import type { PackagePath } from "#plate/model/url.ts";
import { interactionPayload } from "#plate/payload.ts";
import type { PairedInteraction, View } from "#plate/payload.ts";
import { redact } from "#plate/redact.ts";
import type { Redacted } from "#plate/redact/walk.ts";
import { noSupports } from "@qti-pie/afa-pnp/supports.ts";
import {
  feedbackOf,
  firstFeedbackIn,
  headingOffsetOf,
  missingInNodes,
  noSlots,
  noSpoken,
  nodesOf,
  spokenBeside,
  spokenBefore,
} from "#plate/ui/item/content.tsx";
import { choiceKey, elementKey, planOf, promptKey } from "#plate/read-aloud/placement.ts";
import type { Reference } from "#plate/read-aloud/placement.ts";
import { modalReferences, referencesIn } from "#plate/read-aloud/references.ts";
import { addressOf } from "#plate/speech/spoken.ts";
import type { Sentences } from "#plate/speech/voiced.ts";
import type { Holding, InteractionAt, VerdictAt, Walk } from "#plate/ui/item/content.tsx";
import { glossaryOf, listing, missingInCatalog } from "#plate/ui/item/contents/catalog.tsx";
import {
  companionMaterials,
  missingInMaterials,
} from "#plate/ui/item/contents/companion-materials.tsx";
import type {
  ContentOptions,
  IslandContext,
  Rendering,
  ReviewContext,
  Shows,
} from "#plate/ui/item/context.ts";
import {
  AssetMissing,
  InvalidInstance,
  OutputTooLarge,
  ReadAloudRefused,
} from "#plate/ui/item/errors.ts";
import { feedbackBlockOf, verdictOf } from "#plate/ui/item/feedback.tsx";
import type { Addressing } from "#plate/ui/item/html.ts";
import type { FileAddress } from "#plate/ui/item/played.ts";
import {
  renderAfter,
  renderAnswer,
  renderContainer,
  renderInteraction,
} from "#plate/ui/item/interactions/index.tsx";
import {
  missingInStimulus,
  placementsOf,
  shownStimuli,
  stimulusArticle,
  stimulusPane,
} from "#plate/ui/item/stimuli.tsx";
import type { ShownStimulus, StimulusSetting } from "#plate/ui/item/stimuli.tsx";
import type { Renderers } from "#plate/ui/registry/contract.ts";
import type { ItemProps, ModeProps } from "#plate/ui/props.ts";
import { ReadAloudItem } from "#plate/ui/read-aloud/session.tsx";
import { contentRootOf } from "#plate/ui/attributes.ts";
import { missingRecording, speechReadAloud } from "#plate/ui/read-aloud/speech.ts";
import { carriedClass } from "#plate/vocabulary.ts";

/**
 * Give a record keyed by identifier as the map a view holds.
 *
 * @param record The record.
 * @returns Its entries as a map.
 */
const mapOf = <A,>(record: Readonly<Record<string, A>>): ReadonlyMap<string, A> =>
  new Map(Object.entries(record));

/**
 * Build the view each interaction's payload node is given by from the props: the configuration's
 * seed, the host's facts, the empty record when it gave none, and the responses the mode shows,
 * none in `answering`, where the host's `<Responses>` holds them.
 *
 * @param props The props.
 * @returns The view.
 */
const viewOf = (props: ItemProps): View => ({
  host: props.host ?? {},
  instance: props.instance,
  seed: props.configuration.seed,
  values: props.mode === "answering" ? new Map() : mapOf(props.values),
});

/**
 * What a review or a solution shows of each response, beside its mode: the server data its
 * interactions' contexts carry ({@link ReviewContext}), which an `answering` render has none of.
 */
interface Reviewing extends Pick<ReviewContext, "shows" | "values"> {
  readonly mode: Exclude<ModeProps["mode"], "answering">;
}

/**
 * Give what a review or a solution shows of each response: in `solution` the correct responses; in
 * `review` the candidate's answers with the marks the host handed.
 *
 * @param props The mode and its data.
 * @returns What the render shows.
 */
const showsOf = (props: Exclude<ModeProps, { readonly mode: "answering" }>): Shows =>
  props.mode === "solution" ? { kind: "solution" } : { kind: "answers", marks: props.graded.marks };

/**
 * Check everything `<Item>` refuses, before it renders any of the item.
 *
 * @param props The props.
 * @param redacted The redacted item.
 * @param content The payload nodes of its item-placed content, each module's `copy` of a node
 *   the redaction kept.
 * @param stimuli The stimuli it shows, each of whose files is looked up against its own location.
 * @throws {AssetMissing} When a package URL in what the page shows names a file `assets` gives no
 *   address: in the body, an interaction's content, a modal feedback, a content module's node, a
 *   MathML formula's own URLs among them, a catalog card's content or files, a companion
 *   material's file or icon, or anything a stimulus shows, its document's location then named.
 */
const refuse = (
  props: ItemProps,
  redacted: Redacted,
  content: ItemPayloadsHeld,
  stimuli: readonly ShownStimulus[],
): void => {
  const { document } = redacted;
  const addressing = { assets: props.configuration.assets, document };
  const path =
    missingInNodes(
      [
        ...redacted.body,
        ...redacted.modalFeedback.flatMap((feedback) => feedback.content),
        ...itemContentNodes(content),
      ],
      addressing,
    ) ??
    missingInCatalog(content["qti-catalog-info"], addressing) ??
    missingInMaterials(content["qti-companion-materials-info"], addressing);

  if (path !== undefined) {
    throw new AssetMissing({ document, item: redacted.identifier, path });
  }

  for (const shown of stimuli) {
    const missing = missingInStimulus(shown, props.configuration.assets);

    if (missing !== undefined) {
      throw new AssetMissing({
        document: shown.redacted.document,
        item: redacted.identifier,
        path: missing,
      });
    }
  }
};

/**
 * Give the author's `class` on an interaction, as written.
 *
 * @param paired The interaction and its payload node.
 * @returns Its class, none when absent.
 */
const classOf = (paired: PairedInteraction): Option.Option<string> => paired.payload.class;

/**
 * Render an opened item: its body, as server React elements, then each modal feedback the record
 * shows, inside the item's root.
 *
 * The parts it writes:
 *
 * - `plate-item`, the root, a `div` carrying a content root's attributes (`contentRootOf` in
 *   `#plate/ui/attributes.ts`): plate's content-root marker, the item's `lang`, and
 *   `data-keyword-emphasis` when the host enabled the candidate's keyword emphasis (A-23), under
 *   which the stylesheet emphasises the body's `qti-keyword-emphasis` text; with the scoped id
 *   `<instance>-item`, and the interaction states (`interactionStates` there): `data-mode` naming
 *   the mode, and `data-hotspot-list` and `data-hotspot-picks`, the configuration's `hotspotList`
 *   and `hotspotPicks`, by which the stylesheet shows a Hotspot's list of areas and its picked
 *   areas;
 * - `plate-companion-materials`, before the body, an `aside` listing the materials the item says the
 *   candidate may use, each with the data attributes a host reads to supply it
 *   (`#plate/ui/item/contents/companion-materials.tsx`), outside the item's flow;
 * - `plate-item-flow`, a `div` after the materials holding everything else of the item's own: its
 *   body, what each interaction writes after it, the catalog's listing and the feedback, so no part
 *   a host shows or hides beside the flow is ever its first or last block;
 * - The body, element for element as the author wrote it, within the XSD's HTML subset: `class`,
 *   `lang` (`xml:lang`), `dir`, ARIA and an author's `data-*` kept, every id and IDREF scoped
 *   `<instance>--<id>`, each package URL written as its address in `assets`, headings shifted to
 *   the configuration's `headingLevel`, each run of a table's rows in a `tbody`;
 * - `plate-notice`, a note in place of each part plate does not render;
 * - `plate-glossary`, the disclosure of a catalog's `glossary-on-screen` card after the block of each
 *   term of the body that references the catalog, `plate-read-aloud`, in `answering` where the
 *   candidate's supports read aloud by computer, read-aloud's control on each said part the page
 *   shows of the item, its modal feedback and its passages, playing its catalog card's files
 *   (`#plate/read-aloud/placement.ts` says where each stands), every one of the item's in one
 *   read-aloud session keyed by the instance, in which each plays its own part alone at its own
 *   press (`#plate/ui/read-aloud/session.tsx`), and `plate-catalog`, after the body, the listing of
 *   every other card the supports the host enabled keep but a spoken card, which is never drawn on
 *   the page (`#plate/ui/item/contents/catalog.tsx`);
 * - Each interaction, through its kind's renderer in `renderers`: in `answering` its island inside
 *   its own `<Suspense fallback={null}>`, a hydration unit that suspends on nothing; in `review`
 *   and `solution` its server markup, with no boundary;
 * - In `answering`, after the body, the island each interaction's renderer writes there, in the order
 *   of the interactions (`renderAfter` in `#plate/ui/item/interactions/index.tsx`): plate's Text
 *   Entry renderer writes its on-screen keypad (`plate-text-entry-keypad`) where the host's
 *   `textEntryKeypad` is `on-screen` and its response has keys;
 * - `plate-feedback`, feedback the record shows (`feedbackOf` in `#plate/ui/item/content.tsx`): one
 *   `div` in place of each run of adjacent feedback blocks, each block a `plate-feedback-block`,
 *   the item's explanation after its title (`plate-feedback-why`), and one after the body for the
 *   modal feedback, each a `plate-feedback-block` `section` named by its `title` through
 *   `aria-label` when it has one. Where the host graded the attempt a credit, the review's verdict
 *   (`plate-verdict`) heads the first of them, the one holding the body's first feedback block at a
 *   flow position, else the one after the body, which then stands even where the page shows no
 *   feedback; and each carries the credit as `data-credit` (`full`, `partial` or `none`). Its words
 *   are the item's own, but for the verdict and the explanation's title
 *   (`#plate/ui/item/feedback.tsx`).
 *
 * Feedback blocks and inlines, template blocks and inlines, and printed variables are the
 * redaction's: what the record shows stands in place, a feedback block in its part, and what it
 * hides is not there. Where the host says the page shows no feedback (`showFeedback` `false`, the
 * test's `show-feedback`), no feedback block, inline or modal feedback is there at all.
 *
 * One read-aloud session per item session, so nothing of one item's carries into another's.
 *
 * @example
 *   <Item
 *     item={accepted}
 *     configuration={configuration}
 *     instance="sitting-42.1"
 *     mode="answering"
 *     namer={namer}
 *     renderers={standardRenderers}
 *     showFeedback={false}
 *   />;
 *
 * @param props The item, the configuration, the instance, the mode and the database's results,
 *   with `renderers`, the renderer of every interaction kind as the host composed them once at its
 *   root: plate's `standardRenderers`, or `renderersOf` them with extensions
 *   (`#plate/ui/registry/compose.ts`). It is required, and has no default, so every host names the
 *   renderers it draws with. And `namer`, the page's one namer of its read-aloud controls
 *   (`pageNamer`, reading `read-aloud-controls`), which the host makes once for the page and hands
 *   to every `<Item>` and `<Rubric>` the page shows, so no two controls of the page share a name.
 * @returns The item's root.
 * @throws {InvalidInstance} When the instance breaks a requirement of `checkInstance`.
 * @throws {OutputTooLarge} When a printed variable on content the page shows printed nothing,
 *   since its text passed its bound.
 * @throws {AssetMissing} When a package URL in what the page shows names a file the
 *   configuration's `assets` gives no address, a recorded part's file among them where the page
 *   reads aloud.
 * @throws {ReadAloudRefused} Where the page reads aloud and read-aloud refuses the item's document
 *   or a stimulus it shows: it fails closed, never silent.
 */
export const Item = (
  props: ItemProps & { readonly namer: Namer; readonly renderers: Renderers },
): ReactNode => {
  const { configuration, instance, item, mode, renderers } = props;
  const supports = props.supports ?? noSupports;
  const breach = checkInstance(instance);

  if (Option.isSome(breach)) {
    throw new InvalidInstance({ breach: breach.value, token: instance });
  }

  const redacted = Result.getOrElse(
    redact(item, { supports, view: props.view ?? defaultView }, props),
    ({ bound, identifier, limit }) => {
      throw new OutputTooLarge({ bound, identifier, item: item.item.identifier, limit });
    },
  );
  const credit = props.mode === "review" ? props.graded.credit : Option.none();
  const itemContent = copyItemContent(redacted.content);
  const stimuli = shownStimuli(
    itemContent["qti-assessment-stimulus-ref"],
    props.stimuli ?? [],
    { supports, view: props.view ?? defaultView },
    props.showFeedback,
    redacted,
    instance,
  );

  refuse(props, redacted, itemContent, stimuli);

  const view = viewOf(props);
  const addressing: Addressing = {
    assets: configuration.assets,
    document: redacted.document,
    instance,
    writing: "original",
  };
  /**
   * The one resolver's addresses of a document of the page, the item's or a stimulus's: a file
   * the configuration's assets give no address, or withhold, fails the item closed.
   *
   * @param document The document's location.
   * @returns Its files' addresses.
   */
  const fileAddressIn =
    (document: PackagePath): FileAddress =>
    (href) =>
      Result.getOrThrowWith(
        addressOf(href, { assets: configuration.assets, document }),
        (path) => new AssetMissing({ document, item: redacted.identifier, path }),
      );
  const headingOffset = headingOffsetOf(
    [
      ...redacted.body,
      ...redacted.modalFeedback.flatMap((feedback) => feedback.content),
      ...itemContentNodes(itemContent),
    ],
    configuration.headingLevel,
  );
  const catalogs = itemContent["qti-catalog-info"];
  const { namer } = props;
  /**
   * Read-aloud plays its recordings while the candidate answers alone, a review's and a solution's
   * page shipping no island but a Media's replay, where the candidate's supports read aloud by
   * computer (`Supports.readAloud`, the Access for All PNP's `spoken` reading type): each said
   * part's catalog card's files; else the page presents none.
   */
  const reads =
    mode === "answering" &&
    Option.exists(supports.readAloud, (reading) => reading === "computer-read-aloud");
  /**
   * The read-aloud controls of one document of the page, the item's or a passage's: a control for
   * each of its said sentences, computed from its source when it was accepted (`said` of
   * `Accepted`), each playing its card's one file, at the part of its body or its modal feedback
   * that shows it (`planOf` in `#plate/read-aloud/placement.ts`). A document whose sentences
   * read-aloud refused (its QC level, or a said part no recording reads) fails the page closed
   * ({@link ReadAloudRefused}), never rendered silent. The walk of each makes a control as it
   * writes the part it stands at, so the page's namer names them in the order the page shows them.
   *
   * @param references The parts of the document's body and modal feedback, as the page shows
   *   them, that may hold a control (`referencesIn`, `modalReferences`).
   * @param inPlace The paths of the conditionals the page shows in place (`shownInPlace` of
   *   `Redacted`): none for a passage, which shows none.
   * @param said The document's said sentences, or its refusals.
   * @param document The document's location, against which its recorded sentences' files resolve.
   * @returns The document's holding.
   * @throws {AssetMissing} When a recorded sentence's file is one the configuration's `assets`
   *   gives no address.
   * @throws {ReadAloudRefused} Where the page reads aloud and the document's said sentences are
   *   refused.
   */
  const holdingOf = (
    references: readonly Reference[],
    inPlace: ReadonlySet<string>,
    said: Sentences,
    document: PackagePath,
  ): Holding => {
    if (!reads) {
      return noSpoken;
    }

    if (!said.ok) {
      throw new ReadAloudRefused({ document, item: redacted.identifier, refusals: said.refusals });
    }

    const located = { assets: configuration.assets, document };
    const { sentences } = said;
    const missing = missingRecording(sentences, located);
    if (missing !== undefined) {
      throw new AssetMissing({ document, item: redacted.identifier, path: missing });
    }

    return {
      plan: planOf(references, sentences, inPlace),
      readAloud: speechReadAloud(located, namer, configuration.locale),
    };
  };
  const spoken = holdingOf(
    [...referencesIn(redacted.body), ...redacted.modalFeedback.flatMap(modalReferences)],
    redacted.shownInPlace,
    item.said,
    redacted.document,
  );
  const stimulusHoldings = new Map(
    stimuli.map((shown) => [
      shown,
      holdingOf(referencesIn(shown.redacted.body), new Set(), shown.said, shown.redacted.document),
    ]),
  );
  const content = (nodes: readonly RedactedNode[], options: ContentOptions): ReactNode => {
    const position = options.position ?? "phrasing";
    const walk: Walk = {
      addressing: { ...addressing, writing: options.writing ?? "original" },
      credit,
      fileAddress: fileAddressIn(redacted.document),
      formulas: options.formulas ?? "drawn",
      headingOffset,
      locale: configuration.locale,
      scope: options.own === undefined ? { kind: "plain" } : { kind: "owned", own: options.own },
      slots: noSlots,
      spoken: options.writing === "copy" ? noSpoken : spoken,
      standing: position === "flow" ? "flow" : "phrasing-only",
    };

    return nodesOf(nodes, walk);
  };
  const shared = {
    bankCaption: configuration.bankCaption,
    body: redacted.body,
    content,
    fileAddress: fileAddressIn(redacted.document),
    instance,
    locale: configuration.locale,
    stimulus: stimuli.length > 0,
    textEntryKeypad: configuration.textEntryKeypad,
  };
  /**
   * Each interaction's island context, made once, at its first use: its prompt's control is made
   * with it, so the namer names each prompt once, however often the page asks for the context.
   */
  const contexts = new Map<Interaction<RedactedLevel>, IslandContext>();
  const islandOf = (paired: PairedInteraction): IslandContext => {
    const known = contexts.get(paired.model);

    if (known !== undefined) {
      return known;
    }

    const made: IslandContext = {
      ...shared,
      className: carriedClass(paired.kind, classOf(paired), supports),
      spokenChoice: (identifier, part, key) =>
        spokenBeside(spoken, choiceKey(paired.model, identifier), part, key),
      spokenPrompt: spokenBeside(spoken, promptKey(paired.model), "readAloudPrompt", "read-aloud"),
    };

    contexts.set(paired.model, made);

    return made;
  };
  /**
   * What a review or a solution shows of each response, which its interactions' contexts carry;
   * none while the child answers, whose mode carries none.
   */
  const reviewing: Option.Option<Reviewing> =
    props.mode === "answering"
      ? Option.none()
      : Option.some({ mode: props.mode, shows: showsOf(props), values: mapOf(props.values) });
  /**
   * What an interaction renders in: its island context alone while the child answers; in a review
   * or a solution, the island context with what the mode shows of each response.
   *
   * @param paired The interaction and its payload node.
   * @returns The rendering.
   */
  const renderingOf = (paired: PairedInteraction): Rendering =>
    Option.match(reviewing, {
      onNone: () => ({ context: islandOf(paired), mode: "answering" }),
      onSome: ({ mode: shownIn, shows, values }) => ({
        context: { ...islandOf(paired), shows, values },
        mode: shownIn,
      }),
    });
  const interaction: InteractionAt = (model: Interaction<RedactedLevel>, key: Key) => {
    const paired = interactionPayload(model, view);

    return renderInteraction(renderers, paired, renderingOf(paired), key);
  };
  const answer: InteractionAt = (model: Interaction<RedactedLevel>, key: Key) => {
    const paired = interactionPayload(model, view);
    const rendering = renderingOf(paired);

    return rendering.mode === "answering"
      ? null
      : renderAnswer(renderers, paired, rendering.context, key);
  };
  const outside: Walk = {
    addressing,
    credit,
    fileAddress: fileAddressIn(redacted.document),
    formulas: "drawn",
    headingOffset,
    locale: configuration.locale,
    scope: { kind: "plain" },
    slots: noSlots,
    spoken: noSpoken,
    standing: "flow",
  };
  const verdict = credit.pipe(Option.map((earned) => verdictOf(earned, configuration.locale)));
  const verdictAt = verdict.pipe(
    Option.flatMap((part) =>
      firstFeedbackIn(redacted.body, "flow").pipe(Option.map((at): VerdictAt => ({ at, part }))),
    ),
  );
  const setting: StimulusSetting = {
    assets: configuration.assets,
    fileAddress: fileAddressIn,
    headingLevel: configuration.headingLevel,
    locale: configuration.locale,
    mode,
    spoken: (shown) => stimulusHoldings.get(shown) ?? noSpoken,
  };
  const placements = placementsOf(redacted.body, stimuli);
  const placed = new Set(placements.values());
  const pane = stimulusPane(
    stimuli.filter((shown) => !placed.has(shown)),
    setting,
  );
  /**
   * The item's body, written before what each interaction writes after it, so the page makes its
   * controls, and its namer names them, in the order the page shows them: each interaction's
   * context, its prompt's control with it, made first by the body's walk.
   */
  const body = nodesOf(redacted.body, {
    ...outside,
    scope: {
      answer,
      container: renderContainer(mode, view),
      glossary: glossaryOf(catalogs, redacted.body, addressing, configuration.locale),
      interaction,
      kind: "body",
      stimulus: (element) =>
        Option.map(Option.fromUndefinedOr(placements.get(element)), (shown) =>
          stimulusArticle(shown, setting, "stimulus"),
        ),
      verdict: verdictAt,
    },
    spoken,
  });
  /**
   * What each interaction writes after the body while the child answers, in the order of the
   * interactions, a Text Entry's on-screen keypad among them: below everything the child reads, so
   * the keys never split a sentence or an equation, never stand over the box, a line or a picture,
   * and never come between the box and a line after it. A review and a solution write none.
   */
  const afterBody =
    mode === "answering"
      ? redactedInteractionsIn(redacted.body).map((model, index) => {
          const paired = interactionPayload(model, view);

          return renderAfter(renderers, paired, islandOf(paired), `after-${String(index)}`);
        })
      : [];
  /**
   * The verdict after the body, where no feedback block of the body holds it: at the head of the
   * modal feedback, else alone. The modal feedback is written after the body, so the page's namer
   * names its read-aloud controls after the body's.
   */
  const verdictAfter = Option.isSome(verdictAt) ? [] : Option.toArray(verdict);
  const after = [
    ...verdictAfter,
    ...redacted.modalFeedback.flatMap((feedback, index) => [
      ...spokenBefore(elementKey(feedback.path), { spoken }),
      ...feedbackBlockOf(
        "section",
        index,
        false,
        feedback.title,
        configuration.locale,
        nodesOf(feedback.content, { ...outside, spoken }),
      ),
    ]),
  ];

  /**
   * The item's own content, which stands in `plate-question` beside the stimulus pane where the
   * item shows one: its companion materials, then `plate-item-flow`, the one container of its body,
   * what follows the body, its catalog's listing and its feedback. The materials stand outside the
   * flow, so its first and last blocks are the body's and its feedback's whether a host shows the
   * materials, hides them or the item lists none: a host that hid the part (`display: none`) left
   * it the item's first child, its question's top margin unreset by the edge's rule, 42 px lower
   * on metis's first screen.
   */
  const own = (
    <>
      {companionMaterials(
        itemContent["qti-companion-materials-info"],
        addressing,
        configuration.locale,
        configuration.headingLevel,
      )}
      <div data-slot="plate-item-flow">
        {body}
        {afterBody}
        {listing(catalogs, redacted.body, (nodes) => nodesOf(nodes, outside), addressing)}
        {after.length === 0 ? null : feedbackOf("div", "feedback", outside, after)}
      </div>
    </>
  );

  const shown = Option.match(pane, {
    onNone: () => own,
    onSome: (stimuliPane) => (
      <>
        {stimuliPane}
        <section aria-label={message(configuration.locale, "question")} data-slot="plate-question">
          {own}
        </section>
      </>
    ),
  });

  return (
    <div
      {...contentRootOf("plate-item", {
        keywordEmphasis: supports.display.keywordEmphasis,
        lang: redacted.lang,
      })}
      data-hotspot-list={configuration.hotspotList}
      data-hotspot-picks={configuration.hotspotPicks}
      data-mode={mode}
      id={scopedId(instance, "item")}
    >
      {mode === "answering" ? (
        <ReadAloudItem
          failed={{
            description: message(configuration.locale, "readAloudFailed"),
            title: message(configuration.locale, "readAloudFailedTitle"),
          }}
          key={instance}
        >
          {shown}
        </ReadAloudItem>
      ) : (
        shown
      )}
    </div>
  );
};
