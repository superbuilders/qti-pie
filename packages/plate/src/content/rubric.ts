/**
 * Rubric Block: a `qti-rubric-block`, read, redacted, copied and coded for the views
 * its `view` names, and for no other; the server shell writes it as one `div`
 * (`#plate/ui/item/contents/rubric.tsx`).
 *
 * The block is shown only to the views its `view` list names (reading `section-rubric-display`:
 * "Each block is shown only to the views its `view` names"): the item model holds only the blocks
 * the candidate's view names (`inCandidateView` in `#plate/model/body.ts`), and the redaction keeps
 * a block when the view the item is shown to is among them and drops it otherwise, withholding its
 * content, so a scorer's rubric is in neither a candidate's page nor the redacted copy a host sends
 * to a page. The item is shown to the candidate's view when the host names none, so a candidate
 * render holds no scorer, proctor, tutor, author or test-constructor rubric. A block the view names
 * is placed in document order, where it stands in the body, whatever its `use`; a block that
 * carries `qti-rubric-discretionary-placement` is placed there too, since the class gives the
 * delivery leave to place the block for its view actors elsewhere and does not oblige it.
 *
 * One reader for every rubric block a document holds: an item body's, a stimulus body's, a test's
 * and a test part's (`buildTestRubrics` in `#plate/model/item.ts` reads a test's and a part's
 * through the same body walk, which hands each to this module), and one test of whether a block
 * is the candidate's ({@link candidateSees}), which the model's walk, the redaction and the said
 * parts (`#plate/speech/said.ts`) all read, so a block for the candidate is the same block wherever
 * it stands. What the block holds is read as its document's XSD places it: its `qti-content-body`'s
 * content, then its own `qti-printed-variable`, which only a test's block may hold (the XSD's
 * TestRubricBlockDType, information model §5.160.6), so admission decides which blocks have one
 * and the reader asks nothing of where the block stands. Its `qti-stylesheet` is a mark, as an
 * item's own is, since plate writes all content under its own stylesheets. Its `qti-catalog-info`
 * joins its document's catalogs, read by the catalog module as the root's own is: "catalog ids
 * within assessment content files (items, sections, stimulus, parts/tests) MUST be unique"
 * (implementation guide §3.7.10.2), so one document's catalogs are one set, and a reference from
 * any content of the document, a block's or the body's, a part's block or the test's, names a
 * card of that set wherever the card is held. A section's rubric block is shown with each item the
 * section holds (reading `section-rubric-display`), which plate does not write yet: an accepted
 * test marks each one for the candidate.
 *
 * @module
 */
import { Option } from "effect";
import type { BodyContentModule } from "#plate/content/contract.ts";
import { namesCandidate, viewsIn } from "#plate/content/view.ts";
import { qtiNamespace } from "#plate/document/source.ts";
import type { SourceElement } from "#plate/document/source.ts";
import { identifierOf, valueOf } from "#plate/model/attributes.ts";
import type { ByLevel } from "#plate/interactions/contract.ts";
import type { Level, ModelLevel, Nodes, RedactedLevel } from "#plate/model/item.ts";

/**
 * The QTI element Rubric Block is read from.
 */
const element = "qti-rubric-block";

/**
 * The directions a block's `dir` names, the XSD's enumeration of it.
 */
const textDirections = ["auto", "ltr", "rtl"] as const;

/**
 * A direction a block's `dir` names.
 */
type TextDirection = (typeof textDirections)[number];

/**
 * Read the views a rubric block's `view` lists, as written and in order: the one reading of the
 * XSD's list, `view` of RubricBlockDType and of TestRubricBlockDType alike, which the XSD requires.
 *
 * @param block The `qti-rubric-block`.
 * @returns The views it names, none when it writes no `view`.
 */
export const viewsOf = (block: SourceElement): readonly string[] =>
  Option.match(valueOf(block, "view"), {
    onNone: () => [],
    onSome: viewsIn,
  });

/**
 * Report whether a rubric block is shown to the candidate: "The views in which the rubric block's
 * content are to be shown" (information model RubricBlock `view` 5.120.2 and TestRubricBlock `view`
 * 5.160.1) list `candidate` (`namesCandidate`, `#plate/content/view.ts`, the reading Alpha's body
 * flow shares). An item body's block, a test's and a test part's are judged by this one test,
 * which reads the same views the redaction keeps the block by.
 *
 * @param block The `qti-rubric-block`.
 * @returns Whether its `view` lists `candidate`.
 */
export const candidateSees = (block: SourceElement): boolean =>
  Option.exists(valueOf(block, "view"), namesCandidate);

/**
 * A rubric block, an item body's or a test's or test part's: the content of its `qti-content-body`
 * in document order, then its own `qti-printed-variable`, its `use` as written, the views its
 * `view` names as written, and its `xml:lang`. The redaction keeps the node only for a view among
 * its `views`.
 *
 * Its `qti-stylesheet` and `qti-catalog-info` children are not in the node: the stylesheet is a
 * mark on the verdict, and the catalog joins the document's catalogs.
 *
 * @template L The level of its content.
 */
interface RubricBlock<L extends Level = ModelLevel> {
  /**
   * The block's `dir` (BaseSequenceXBaseDType, one of the XSD's `ltr`, `rtl` and `auto`), none
   * where it writes none.
   */
  readonly dir: Option.Option<TextDirection>;
  /**
   * The block's `id` (an `xs:ID`, its outer white space collapsed away), none where it writes none.
   */
  readonly id: Option.Option<string>;
  /**
   * The body nodes of the block's `qti-content-body`, flow content, printed variables and template
   * content, which hold no interaction, then the block's own `qti-printed-variable`, the XSD's last
   * child of a test's block, where it stands.
   */
  readonly content: Nodes<L>;
  /**
   * The block's `xml:lang` as written, none when the block carries none.
   */
  readonly lang: Option.Option<string>;
  /**
   * The block's `use` as written: `instructions`, `scoring`, `navigation` or an `ext:` name, none
   * where it writes none. An item's block always writes one (information model 5.120.1,
   * multiplicity [1]), which admission holds; a test's may write none (5.160.2, multiplicity
   * [0..1]; reading `rubric-use-optional`).
   */
  readonly use: Option.Option<string>;
  /**
   * The views the block's `view` lists, as written and in order: each of `author`, `candidate`,
   * `proctor`, `scorer`, `testConstructor` and `tutor` the block is shown to.
   */
  readonly views: readonly string[];
}

/**
 * A rubric block's model node at each level.
 */
interface RubricByLevel extends ByLevel {
  readonly node: RubricBlock<this["level"]>;
}

/**
 * The payload node of a rubric block: what {@link RubricBlock} gives the page, its content, which
 * the server shell writes as it writes the body.
 */
export interface RubricBlockPayload {
  /**
   * The block's `dir`, which the server shell writes on its `div`.
   */
  readonly dir: Option.Option<TextDirection>;
  /**
   * The block's `id`, which the server shell writes on its `div`, scoped by the instance as every
   * author `id` is.
   */
  readonly id: Option.Option<string>;
  /**
   * The block's `xml:lang`, which the server shell writes as `lang`.
   */
  readonly lang: Option.Option<string>;
  /**
   * The block's content as body nodes, in document order.
   */
  readonly nodes: Nodes<RedactedLevel>;
  /**
   * The block's `use` as written, which the server shell writes as `data-use`, none where the
   * block writes none.
   */
  readonly use: Option.Option<string>;
  /**
   * The views the block names, as written and in order.
   */
  readonly views: readonly string[];
}

/**
 * The Rubric Block module.
 *
 * It reads a `qti-rubric-block` of a body, an item's, a stimulus's or a test's, into a
 * {@link RubricBlock}, keeps it in the redacted item only for the views its `view` names, and gives
 * the page its `use`, its views, its `xml:lang` and its content in document order. A rubric block
 * in another block's content body stands where it is written.
 */
export const rubricModule: BodyContentModule<typeof element, RubricByLevel, RubricBlockPayload> = {
  /**
   * Give the body nodes the server shell writes as the block's content, which its asset check
   * and its heading shift read as they read a Prompt's, so a heading in a rubric shifts with the
   * body's.
   *
   * @param payload The block's payload node.
   * @returns Its content, in document order.
   */
  content: (payload) => payload.nodes,
  /**
   * Give the payload node of a block the redaction kept: what the page may know of it.
   *
   * @param node The block the redaction kept.
   * @returns The block's payload node.
   */
  copy: (node) => ({
    dir: node.dir,
    id: node.id,
    lang: node.lang,
    nodes: node.content,
    use: node.use,
    views: node.views,
  }),
  element,
  /**
   * Rebuild the block with its content replaced.
   *
   * @param node The block.
   * @param map The content's replacement.
   * @returns The block with its content replaced.
   */
  mapNodes: (node, map) => ({ ...node, content: map(node.content) }),
  namespace: qtiNamespace,
  normalise: (source) => source,
  /**
   * Read a `qti-rubric-block` into its {@link RubricBlock}: its `use` where it writes one, its
   * `view`, its `dir`, its `id`, its `xml:lang`, the children of its `qti-content-body` as body
   * nodes and then its own `qti-printed-variable`. Its `qti-stylesheet` children are recorded as
   * marks in document order, as the verdict names them, and its `qti-catalog-info` is read into the
   * document's catalogs as the root's is (`ReaderKit.itemContent`).
   *
   * @param source The `qti-rubric-block` element.
   * @param context The body walk's context, whose reader kit reads the element and records its
   *   marks.
   * @returns The block.
   */
  parse: (source, context) => {
    const { read } = context;

    read.markElement(source);
    for (const stylesheet of read.childrenNamed(source, "qti-stylesheet")) {
      read.mark(stylesheet, read.nameOf(stylesheet));
    }

    const body = read.requiredChild(source, "qti-content-body");

    read.markElement(body);

    const content = [
      ...read.nodes(body, {}),
      ...read.nodes(source, { children: read.childrenNamed(source, "qti-printed-variable") }),
    ];

    for (const catalog of read.childrenNamed(source, "qti-catalog-info")) {
      read.itemContent(catalog);
    }

    return {
      content,
      dir: read.enumerated(source, "dir", textDirections),
      id: Option.map(read.valueOf(source, "id"), identifierOf),
      lang: read.valueOf(source, "xml:lang"),
      use: read.valueOf(source, "use"),
      views: viewsOf(source),
    };
  },
  placement: "body",
  /**
   * Decide what the redacted item keeps of a block: the block, its content walked through the kit,
   * when the view the item is shown to is among the views the block names; otherwise none, the
   * content withheld, so a view the block does not name never receives its content,
   * and a printed variable, template content or notice inside it is still reached.
   *
   * @param node The block.
   * @param kit The redaction's walk and the view the item is shown to.
   * @returns The block kept for the view, or none.
   */
  redact: (node, kit) =>
    node.views.includes(kit.view)
      ? {
          kept: Option.some({
            content: kit.nodes(node.content),
            dir: node.dir,
            id: node.id,
            lang: node.lang,
            use: node.use,
            views: node.views,
          }),
          withheld: [],
        }
      : { kept: Option.none(), withheld: node.content },
};
