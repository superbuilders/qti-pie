/**
 * Upload (Q-21), the `qti-upload-interaction`: its model node, parse and redaction, on the module
 * shape the interaction-module contract states. "The Upload Interaction allows the candidate to
 * upload a pre-prepared file representing their response" (QTI 3.0.1 information model §5.165).
 *
 * - **Binding.** "It must be bound to a response variable with base-type file and single cardinality"
 *   (§5.165): any other binding is the notice naming the one it breaks, as for every kind
 *   ({@link uploadBinding}).
 * - **Accepted types.** `type` is "The expected set of mime-types for the uploaded file" (§5.165.1),
 *   a `MimeTypeList` whose items the database admits as RFC 2045's type and subtype (spec reading
 *   `mime-type`). It is read into the list of its items, lower-cased, since RFC 2045 compares the
 *   names case-insensitively (§5.1), each once, none when the author wrote none, which accepts any
 *   type. An item whose subtype is `*` is the range of every subtype of its type, and one whose
 *   type is `*` too the range of every type, as HTML's `accept` and HTTP's `Accept` read them (spec
 *   reading `upload-type-ranges`, `#plate/interactions/upload-files.ts`).
 * - **The value.** A file value is the digest of its octets, its content type and its name (`QtiFile`
 *   in `@qti-pie/processing/value.ts`), never the octets: the host's upload capability
 *   (`FileUploads` in `#plate/ui/responses.tsx`) stores them and gives the digest and content type
 *   its server read, and the island writes the value. The item's declaration gives a file response
 *   no correct response, mapping or default a document can write (a file has no lexical form), so
 *   the redaction withholds nothing the payload node could carry.
 * - **Name.** The Prompt names the file chooser; with none, the author's `aria-labelledby`, then
 *   their `aria-label`, else plate's own name. The shell weighs them
 *   (`#plate/ui/item/interactions/labels.ts`).
 *
 * {@link uploadModule}'s `redact` gives the page the Prompt, the accepted types, the response's
 * declaration and the author's names as written; the server shell renders it
 * (`#plate/ui/item/interactions/upload.tsx`).
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Root_UploadInteraction
 */
import { Array as Arr, Option } from "effect";
import {
  bindingOf,
  boundRead,
  noReferencingChoices,
  promptRegion,
} from "#plate/interactions/contract.ts";
import type {
  ByLevel,
  InteractionModule,
  ModuleInteraction,
  Parsed,
} from "#plate/interactions/contract.ts";
import type { Level, ModelLevel, Nodes, RedactedLevel } from "#plate/model/item.ts";
import type { Declared } from "#plate/model/values.ts";
import { asciiTokens } from "#plate/model/whitespace.ts";

/**
 * Upload's identifier in the QTI 3.0 conformance list, Appendix A: the last of the 21
 * interactions, Associate to Upload in alphabetical order.
 */
const feature = "Q-21";

/**
 * The QTI element Upload is read from.
 */
const element = "qti-upload-interaction";

/**
 * The binding Upload renders with: a single `file` response (§5.165).
 */
export const uploadBinding = bindingOf({ baseTypes: ["file"], cardinalities: ["single"] });

/**
 * An Upload as the model holds it: the fields every module's node shares, and the upload's own.
 *
 * @template L The level of its content.
 */
interface UploadInteraction<L extends Level = ModelLevel> extends ModuleInteraction<"upload"> {
  /**
   * The media types `type` lists, lower-cased, each once, in the order written; none when the
   * author wrote no `type`, which accepts a file of any type.
   */
  readonly accepted: readonly string[];
  /**
   * The author's `class`, as written, none when absent.
   */
  readonly class: Option.Option<string>;
  readonly prompt: Option.Option<Nodes<L>>;
}

/**
 * An Upload's model node at each level.
 */
interface UploadByLevel extends ByLevel {
  readonly node: UploadInteraction<this["level"]>;
}

/**
 * An Upload as the page may know it: what the module's `redact` copies of the model node, so the
 * server shell needs no more. It holds nothing of the response's value: the island reads the file
 * the response holds from the host's `<Responses>`, and a review from the values it is handed.
 */
interface UploadPayload {
  /**
   * The media types the island's chooser offers and checks a chosen file against ({@link
   * UploadInteraction.accepted}), none for any type.
   */
  readonly accepted: readonly string[];
  /**
   * The author's `aria-label`, as written, none when absent.
   */
  readonly ariaLabel: Option.Option<string>;
  /**
   * The author's `aria-labelledby`, as written, none when absent.
   */
  readonly ariaLabelledby: Option.Option<string>;
  /**
   * The author's `class`, as written, none when absent.
   */
  readonly class: Option.Option<string>;
  /**
   * The response the upload writes, as its declaration types it: a single `file`.
   */
  readonly declared: Declared<"file", "single">;
  readonly prompt: Option.Option<Nodes<RedactedLevel>>;
  readonly response: string;
}

/**
 * Read `type` into the accepted media types: its items, as the list's `collapse` separates them,
 * each lower-cased and kept once, in the order first written.
 *
 * @param written `type` as written, none when absent.
 * @returns The accepted types, none for any type.
 */
const acceptedOf = (written: Option.Option<string>): readonly string[] =>
  Arr.dedupe(
    Option.match(written, {
      onNone: () => [],
      onSome: (list) => asciiTokens(list).map((item) => item.toLowerCase()),
    }),
  );

/**
 * The Upload module.
 */
export const uploadModule: InteractionModule<"upload", UploadByLevel, UploadPayload> = {
  element,
  feature,
  /**
   * The Upload with its Prompt's content emptied.
   */
  hollow: (interaction) => ({
    ...interaction,
    prompt: interaction.prompt.pipe(Option.map(() => [])),
  }),
  kind: "upload",
  /**
   * Read a `qti-upload-interaction` into its model node. The body walk has bound it to a single
   * `file` response ({@link uploadBinding}); its `type` is read into the accepted types
   * ({@link acceptedOf}).
   */
  read: boundRead(uploadBinding, (source, { bound, path, read }) => {
    read.markElement(source);

    const interaction: Parsed<UploadInteraction> = {
      accepted: acceptedOf(read.valueOf(source, "type")),
      ariaLabel: read.valueOf(source, "aria-label"),
      ariaLabelledby: read.valueOf(source, "aria-labelledby"),
      class: read.valueOf(source, "class"),
      kind: "upload",
      path,
      prompt: read.content(source, "qti-prompt"),
      response: bound.identifier,
    };

    return interaction;
  }),
  /**
   * Copy the model node into its payload node: the Prompt through the kit, the accepted types, the
   * names, and the response's declaration.
   */
  redact: (interaction) => ({
    accepted: interaction.accepted,
    ariaLabel: interaction.ariaLabel,
    ariaLabelledby: interaction.ariaLabelledby,
    class: interaction.class,
    declared: { baseType: "file", cardinality: "single", identifier: interaction.response },
    prompt: interaction.prompt,
    response: interaction.response,
  }),
  referencingChoices: noReferencingChoices,
  /**
   * The Prompt, the one content an Upload holds.
   */
  regions: promptRegion,
};
