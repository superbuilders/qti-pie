/**
 * The public surface of `@qti-pie/plate`, published through the `exports` map in `package.json`:
 * the functions a host serving items calls, the types their signatures name and the errors they
 * fail with.
 *
 * `openAdmitted` opens a document the database admitted, and `acceptedItem` takes the accepted item
 * from its verdict. `configure` decodes the host's settings. `shuffleSeed` derives a served item's
 * shuffle seed from its decision's one seed, and `stageOrder` the order a stage's items show in;
 * `choiceSequences` gives the order each shuffled interaction presents its choices in under that
 * seed, which a CAT 1.0 report sends as `choiceSequence`. Plate grades nothing: the QTI database
 * runs template processing at the take, and response processing, openness and credit in the
 * statement that records an attempt, and the host hands plate the values that statement returns, as
 * an {@link ItemRecord} and a review's `graded`. `redact` copies the item into the form a page may
 * know, `shownResponses` names the responses its page's interactions write, and `startingResponses`
 * gives the responses an attempt starts from, which a host's `<Responses>` holds. A host posts them
 * typed, as `PostedResponses` in `@qti-pie/plate/codec` encodes them, and its server decodes them
 * once with the same Schema. A value is `@qti-pie/processing`'s `Value`, read and written by its
 * lexical reader and writer; plate adds a response's declaration typing (`Declared`,
 * `RecordDeclared`), `Responses`, and `fromSingles`, `singlesIn` and `writable`, which build and
 * read a value by its declared type. The QTI database admits or refuses the answers in the
 * statement that grades them, and `refusalMessages` words a refused answer's reasons for its page.
 * `textOfXhtml` reads an `xhtml` Extended Text's value back as the text its box shows, the text the
 * QTI database matches its `pattern-mask` against (reading `xhtml-pattern-mask-text`).
 * `typedResponseOf` reads a typed response from its boxes' texts as a Text Entry's and an Extended
 * Text's islands do, by `readTyped` and `readRecord`, one box's reading, so server code reads typed
 * text as a page does, a Text Entry's `base` read once by `radixOf` into the `Radix` its integers
 * are typed in, and `typedEntry` and `takesTyped` say which texts a box takes at all, its
 * `pattern-mask` among what decides it, as a page's boxes refuse the rest. `restore` reads a
 * record's shown values back, and `solution` gives the item's correct responses as its interactions
 * show them, and `writtenCorrectOf` one response's, typed only when asked, as processing's compile
 * types it. `assetPaths` names the package files a URL attribute names, of an element by its
 * expanded name (`qtiNamespace`, `mathmlNamespace`), from the item's location read once by
 * `isPackagePath` into a `PackagePath`, the form `openAdmitted` reads a location in. `<Item>`'s
 * `supports` is `@qti-pie/afa-pnp`'s `Supports`, the accessibility supports a host enables for one
 * candidate (`@qti-pie/afa-pnp/supports.ts`).
 *
 * A Portable Custom Interaction runs where the host says: `pciModulesIn` gives each PCI of an item
 * with its module facts as written, `resolvePciModules` resolves them against the package's files
 * into routes of package paths, the host places each path at the URL it serves it at
 * (`placedRoute`, each URL a `servedUrl`), and passes those, with its frame page's URL, as the
 * `pci` member of its `HostFacts`, which `<Item>` takes as `host`. The frame page itself is
 * `@qti-pie/plate/ui/pci-frame`'s (`src/ui/portable-custom/frame-page.ts`).
 *
 * The page is the UI's: `@qti-pie/plate/ui` (`src/ui/index.ts`) gives `<Item>`, the React Server
 * Component that renders an opened item, and `@qti-pie/plate/ui/client` (`src/ui/client.ts`) the
 * client islands and `<Responses>`, which holds an item's responses as the host's state.
 *
 * Plate judges no document's validity: the database does (pantry's laws), and a host serves only
 * what it admitted, through `openAdmitted`, which secures it by the ASI XSD's tables. What plate
 * judges is whether it can render an item at all: `printedTextRefusal` refuses, at upload, an item
 * some rendering of which would print more text than `<Item>` writes ("Printed text bound").
 *
 * `openAdmitted` and `configure` return Effects. Every other function is plain, callable with no
 * Effect runtime: it returns its value, or a `Result` when a caller can make it fail.
 *
 * Nothing else under `src/` is reachable from outside the package but the UI's four entries,
 * `./codec`, the posted body's codec and the value model's Schemas, which a browser bundle loads,
 * `./test/admitted`, the test support that tells a document the database
 * admitted, which specimen's UI suite sweeps the corpus by as plate's own sweeps do, and
 * `./test/records`, the record a test shows an item by before its first attempt. The tests' seams
 * (`acceptForTest` and its kin) are never exported, and the redacted item's brand constructor is
 * private to its module, so a host holds an `Accepted` only from `openAdmitted`, and a `Redacted`
 * only from `redact`.
 *
 * @module
 */
export type {
  AdmissionCode,
  Refusal,
  RefusalCount,
  RefusalMessage,
  RefusalNumber,
  RefusalReason,
  RefusalWord,
} from "#plate/admission.ts";

export { refusalMessages } from "#plate/admission.ts";

export type { Locale } from "#plate/messages.ts";

export type { Configuration, ConfigurationInput } from "#plate/configuration.ts";

export { configure, InvalidConfiguration } from "#plate/configuration.ts";

export { choiceSequences } from "#plate/choice-sequence.ts";

export { blockElements, textOfXhtml } from "#plate/interactions/xhtml-text.ts";

export {
  asTyped,
  radixOf,
  readRecord,
  readTyped,
  takesTyped,
  typedEntry,
  typedResponseOf,
} from "#plate/model/typed-text.ts";

export type {
  BoxReading,
  Radix,
  TypedDeclared,
  TypedEntry,
  TypedReading,
  UnreadReason,
  Written,
} from "#plate/model/typed-text.ts";

export type { StructureRubric, TestRubrics, TestStructure } from "#plate/model/item.ts";

export type { CompletionStatus, ItemRecord, Showing } from "#plate/model/record.ts";

export type { PackagePath } from "#plate/model/url.ts";

export { assetPaths, isPackagePath } from "#plate/model/url.ts";

export { mathmlNamespace, qtiNamespace } from "#plate/document/source.ts";

export type {
  Declared,
  DeliveredBaseType,
  RecordDeclared,
  Responses,
} from "#plate/model/values.ts";

export { deliveredBaseTypes, fromSingles, singlesIn, writable } from "#plate/model/values.ts";

export type { HostFacts, PciHostFacts, PciModuleRoute, ServedUrl } from "#plate/pci/host.ts";

export { servedUrl } from "#plate/pci/host.ts";

export type { PciInteractionModules } from "#plate/pci/modules.ts";

export { pciModulesIn } from "#plate/pci/modules.ts";

export type { ModuleRoute, PciModules, PciNotice, PciResolution } from "#plate/pci/resolve.ts";

export { resolvePciModules, scriptLocationOf } from "#plate/pci/resolve.ts";

export type { PrimaryWait, ScriptRoute } from "#plate/pci/route.ts";

export { placedRoute } from "#plate/pci/route.ts";

export { shownResponses, startingResponses } from "#plate/starting.ts";

export { redact } from "#plate/redact.ts";

export type { Redacted, RedactOptions, Unprinted } from "#plate/redact/walk.ts";

export type { Restored } from "#plate/restore.ts";

export { restore } from "#plate/restore.ts";

export type { ItemIdentity, ShuffleSeed } from "#plate/seed.ts";

export { previewSeed, shuffleSeed, stageOrder } from "#plate/seed.ts";

export { solution, writtenCorrectOf } from "#plate/solution.ts";

export { LocationNotInPackage } from "#plate/document/read.ts";

export { openAdmitted } from "#plate/validate/admitted.ts";

export {
  PrintedTextTooLarge,
  printedTextRefusal,
  printedTextRule,
  RubricPrintedTextTooLarge,
  rubricPrintedTextRefusal,
} from "#plate/validate/printed-text.ts";

export type {
  Accepted,
  AcceptedSection,
  AcceptedStimulus,
  AcceptedTest,
  Unchecked,
  Verdict,
} from "#plate/validate/verdict.ts";

export {
  acceptedItem,
  acceptedStimulus,
  acceptedTest,
  unsupportedFeatures,
} from "#plate/validate/verdict.ts";
