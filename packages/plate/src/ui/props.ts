/**
 * Plate's UI's data, `@qti-pie/plate/ui/props`: the types of what a host hands `<Item>` and
 * `<Rubric>`, of how a
 * review graded the attempt it shows, and of the responses a host holds while the child answers,
 * with the contract that decides what it posts (`#plate/held.ts`), for server code that builds
 * or reads them, such as the ledger's, without loading the UI. No module this entry reaches renders
 * anything: the UI's entries (`@qti-pie/plate/ui`, `@qti-pie/plate/ui/client`) reach every
 * interaction's island, whose browser libraries a server's program resolves to their server builds,
 * so a program that imports the UI's entries compiles the islands, and one that imports this entry
 * compiles none of them.
 *
 * `@qti-pie/plate/ui/client` exports the held state and its contract too, for the host that
 * renders.
 *
 * @module
 */
import type { Configuration } from "#plate/configuration.ts";
import type { TestStructure } from "#plate/model/item.ts";
import type { RedactRecord, Showing } from "#plate/model/record.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import type { RenderMode } from "#plate/payload.ts";
import type { HostFacts } from "#plate/pci/host.ts";
import type { Supports } from "@qti-pie/afa-pnp/supports.ts";
import type { Graded } from "#plate/ui/item/context.ts";
import type { Accepted, AcceptedStimulus, AcceptedTest } from "#plate/validate/verdict.ts";
import type { OutcomeView } from "#plate/vocabulary.ts";

export type { Credit, Graded, GradedMarks, Reveals } from "#plate/ui/item/context.ts";

export type { AnswerMark, PartMark } from "#plate/ui/item/interactions/marks.ts";

export type { Held, Typed } from "#plate/held.ts";

export {
  answerOf,
  EndedUnheld,
  endedOf,
  heldOf,
  sameResponses,
  savedOf,
  Unread,
} from "#plate/held.ts";

/**
 * What `<Item>` takes besides what it shows the item by: the opened item, the configuration, the
 * instance the host names, the mode, the QTI database's results the page shows, and what the host
 * knows of where the item's scripts run.
 */
interface ItemFields {
  /**
   * The configuration `configure` gives: the address of each file in `assets`, the `locale` of
   * plate's own text, the `seed` a shuffle is keyed by with the response, the
   * and the `headingLevel` the item's shallowest heading lands at.
   */
  readonly configuration: Configuration;
  /**
   * What the host knows and plate does not, which the interaction modules that need it read: a
   * Portable Custom Interaction's frame page and module routes (`pci`, `PciHostFacts`), without
   * which a PCI is plate's Notice part, and the address of each recorded voiced sentence's
   * recording of the item and its passages (`speech`). A render input, never item data: none
   * reaches the page but what a module bakes into its own payload node and the recording each
   * read-aloud control plays. None when absent, as most of plate's own callers render it (a
   * catalog's, a glossary's, a seed's page): one path all the same, since a fact absent is a
   * module's Notice part, and a voiced sentence's read-aloud control is drawn only where `speech`
   * gives its recording's address, as ledger's answering opening does from its read of the item; a
   * recorded part's plays its catalog card's files from `assets`.
   */
  readonly host?: HostFacts;
  /**
   * The host's name for this use of the item, one per item session: it scopes every id and entry
   * name the item writes. A token `checkInstance` passes, unique per page among every `<Item>` and
   * `<Rubric>` the page shows (`checkInstance`'s rule), so no two share an id.
   */
  readonly instance: string;
  /**
   * The item `openAdmitted` accepted, as `acceptedItem` gives it.
   */
  readonly item: Accepted;
  /**
   * The state the item is shown in: `answering`, where each interaction is its island; `review`,
   * a recorded attempt; `solution`, the correct responses. In `review` and `solution` each
   * interaction is plain server markup and ships no JavaScript, but a Media, whose replay island
   * plays its media and posts nothing.
   */
  readonly mode: RenderMode;
  /**
   * How the attempt a review shows did, read in `review` alone: the credit its feedback carries
   * where the host shows the review's feedback, and the marks it draws, the database's
   * `AttemptMark` rows of the attempt, revealing the solution where the host may show it
   * (`show-solution`), else marking the candidate's own answers alone. None marks nothing and
   * carries no credit.
   */
  readonly graded?: Graded;
  /**
   * The stimuli the item's stimulus refs name, each the `acceptedStimulus` of its document opened
   * by `openAdmitted` at its path in the package, with its files' addresses in the configuration's
   * `assets`: the shared content the candidate reads to answer the item (information model §7.6),
   * which plate reads no file to find. The host may hand more than the item names; one the item
   * names and the host does not hand is refused (`StimulusMissing`). None when absent.
   */
  readonly stimuli?: readonly AcceptedStimulus[];
  /**
   * The accessibility supports the host enabled for the candidate, none enabled when absent.
   */
  readonly supports?: Supports;
  /**
   * The responses shown, by response identifier: in `review` the candidate's (`restore`'s
   * `values`), in `solution` the correct ones (`solution`'s). None in `answering`, where the host's
   * `<Responses>` holds them.
   */
  readonly values?: Readonly<Record<string, Value>>;
  /**
   * The view the item is shown to, one of QTI's six, the candidate's when absent.
   */
  readonly view?: OutcomeView;
}

/**
 * What `<Item>` takes: {@link ItemFields}, and what the page shows the item by ({@link Showing}):
 * `showFeedback`, whether it shows the item's feedback, the item session control's `show-feedback`
 * the test states (information model 7.19.2), and `record`, the record of the attempt shown, such
 * as `restore`'s `record` after `score`, whose outcomes decide the feedback shown and the printed
 * variables' text, and its template values the template content and the choices shown. A page
 * that shows feedback is handed its record; one that hides it may have none, and then shows the
 * item as it reads with no record.
 */
export type ItemProps = ItemFields & Showing;

/**
 * What `<Rubric>` takes: the test, the structure whose rubric it shows, and what it is written
 * under. Every field is the host's, the database's or plate's own, and none is item data.
 */
export interface RubricProps {
  /**
   * The configuration `configure` gives: the address of each file the test's rubric blocks name,
   * resolved against the test's location, in `assets`, the `locale` of plate's own text, the and
   * the `headingLevel` the rubric's shallowest heading lands at. `seed` shuffles nothing here: a
   * rubric holds no interaction.
   */
  readonly configuration: Configuration;
  /**
   * The host's name for this showing of the rubric, one per structure of a test session: it scopes
   * every id the rubric writes and its read-aloud session. A token `checkInstance` passes, unique
   * per page among every `<Item>` and `<Rubric>` the page shows (`checkInstance`'s rule), so no
   * two share an id.
   */
  readonly instance: string;
  /**
   * The test's outcome values as the test session holds them when the page shows the rubric, by
   * identifier: what its printed variables print (information model §5.160.6). A printed variable
   * whose value is not here stays its notice. The values of the test's own outcome declarations
   * only; the test declares no template variable.
   */
  readonly outcomes: RedactRecord["outcomes"];
  /**
   * The structure whose rubric is shown: the test, or one of its parts by `identifier`. It must be
   * one the accepted test's `test.rubrics` lists, else `RubricMissing`.
   */
  readonly structure: TestStructure;
  /**
   * The accessibility supports the host enabled for the candidate, as `<Item>`'s: the catalog
   * supports keep the cards the rubric's content names, the `computer-read-aloud` reading type
   * draws read-aloud's controls, a voiced sentence's where `host` gives `speech`, and keyword
   * emphasis emphasises its `qti-keyword-emphasis` text. None enabled when absent.
   */
  readonly supports?: Supports;
  /**
   * What the host knows and plate does not, as `<Item>`'s: the rubric reads `speech` alone, the
   * address of each recorded voiced sentence's recording of the test's rubric blocks, without which
   * it draws no read-aloud control for a voiced sentence.
   */
  readonly host?: HostFacts;
  /**
   * The test `openAdmitted` accepted, as `acceptedTest` gives it.
   */
  readonly test: AcceptedTest;
}
