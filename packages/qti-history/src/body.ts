/**
 * The body a stored version holds (`BodyContent`), the one builder every write of it uses: the bulk
 * loader of TimeBack's own store and the service's live writer (QTI-service's P1). A body is the
 * object beyond-qti-2 9d08345's `toDocument` (src/db/document-rows.ts) built from the row before
 * its column members, written as `JSON.stringify` writes it, each object's members in the order the
 * value holds them; a test's `toolsEnabled` is not in it but in its `TestTools` facts
 * (`#qti-history/tools.ts`), refused whole where the store cannot hold it. A document's metadata is
 * the latest change's, as RFC 8785 text (`metadataTextOf` of `#qti-history/metadata.ts`).
 *
 * An item a write sends has its body built from what the write takes of its XML
 * (`#qti-history/written.ts`): a create's the body defaults and the write's members, an update's
 * the stored body with the write's members over it (upstream's src/db/document-store.ts
 * `splitWrite` and `BODY_DEFAULTS`).
 *
 * @module
 */
import { Array as Arr, Effect, Option, Predicate, Record as Rec, Result, Schema } from "effect";
import { type MetadataValue, metadataTextOf } from "#qti-history/metadata.ts";
import {
  type ToolsChange,
  type ToolsFacts,
  toolsFactsOf,
  type ToolsRefused,
} from "#qti-history/tools.ts";
import {
  outcomeDeclarationJsonOf,
  responseDeclarationJsonOf,
  type WrittenItem,
} from "#qti-history/written.ts";

/**
 * A JSON object, its members in the order it holds them.
 */
export type JsonObject = { readonly [member: string]: MetadataValue };

/**
 * An item as TimeBack's store held it, each JSON column as its driver read it: `body` and
 * `metadata` jsonb, so each object's members in jsonb's key order, `metadata` none for SQL `NULL`.
 */
export type UpstreamItem = Readonly<{
  identifier: string;
  title: string;
  type: string;
  body: JsonObject;
  metadata: Option.Option<MetadataValue>;
}>;

/**
 * A test or a stimulus as TimeBack's store held it, `body` jsonb as its driver read it.
 */
export type UpstreamDocument = Readonly<{
  identifier: string;
  title: string;
  body: JsonObject;
}>;

/**
 * Place members as `{ ...earlier, ...later }` places them: a name `later` holds takes its value
 * where `earlier` placed it, and a new name is placed last.
 *
 * @param earlier - The members spread first.
 * @param later - The members spread over them.
 * @returns The object's members, in order.
 */
const spread = (
  earlier: readonly (readonly [string, MetadataValue])[],
  later: readonly (readonly [string, MetadataValue])[],
): readonly (readonly [string, MetadataValue])[] =>
  Arr.reduce(later, earlier, (members, [name, value]) =>
    Arr.some(members, ([held]) => held === name)
      ? Arr.map(members, ([held, each]) => [held, held === name ? value : each] as const)
      : Arr.append(members, [name, value] as const),
  );

/**
 * Build an item version's body text: `{ identifier, title, ...body }` with `type` set on it, as
 * upstream's `toDocument` built it, so a member of the jsonb body named `identifier` or `title`
 * wins over the row's, as it did upstream.
 *
 * @param item - The item as TimeBack's store held it.
 * @returns The body's text.
 */
export const itemBodyTextOf = (item: UpstreamItem): string =>
  JSON.stringify(
    Rec.fromEntries(
      spread(
        spread(
          [
            ["identifier", item.identifier],
            ["title", item.title],
          ],
          Rec.toEntries(item.body),
        ),
        [["type", item.type]],
      ),
    ),
  );

/**
 * Build an item's metadata as the latest change's stored text.
 *
 * @param item - The item as TimeBack's store held it.
 * @returns Its RFC 8785 text: none for SQL `NULL`, and JSON `null` kept as `null`.
 */
export const itemMetadataTextOf = (item: UpstreamItem): Option.Option<string> =>
  Option.map(item.metadata, metadataTextOf);

/**
 * List the members of `{ identifier, title, ...body }`, a body member named `identifier` or `title`
 * taking its place.
 *
 * @param document - The test or stimulus as TimeBack's store held it.
 * @returns The members, in order.
 */
const documentMembers = (
  document: UpstreamDocument,
): readonly (readonly [string, MetadataValue])[] =>
  spread(
    [
      ["identifier", document.identifier],
      ["title", document.title],
    ],
    Rec.toEntries(document.body),
  );

/**
 * Build a stimulus version's body text.
 *
 * @param stimulus - The stimulus as TimeBack's store held it.
 * @returns The body's text.
 */
export const stimulusBodyTextOf = (stimulus: UpstreamDocument): string =>
  JSON.stringify(Rec.fromEntries(documentMembers(stimulus)));

/**
 * Build a test version's body text: the document's members but `toolsEnabled`, which `TestTools`
 * holds.
 *
 * @param test - The test as TimeBack's store held it.
 * @returns The body's text.
 */
export const testBodyTextOf = (test: UpstreamDocument): string =>
  JSON.stringify(
    Rec.fromEntries(Arr.filter(documentMembers(test), ([name]) => name !== "toolsEnabled")),
  );

/**
 * Build the facts of a test's `toolsEnabled` (`toolsFactsOf` of `#qti-history/tools.ts`), each tool
 * in the order the body holds them.
 *
 * @param change - The test's key and the change's seq.
 * @param test - The test as TimeBack's store held it.
 * @returns None where the body holds no `toolsEnabled`, else its facts, or {@link ToolsRefused}
 *   where the store cannot hold it: never a tool dropped.
 */
export const testToolsFactsOf = (
  change: ToolsChange,
  test: UpstreamDocument,
): Result.Result<Option.Option<ToolsFacts>, ToolsRefused> => {
  const toolsEnabled = test.body["toolsEnabled"];
  return toolsEnabled === undefined
    ? Result.succeed(Option.none())
    : Result.map(toolsFactsOf(change, toolsEnabled), Option.some);
};

/**
 * A stored text that does not decode as its contract says: a defect of the loader or the writer,
 * upstream's 500.
 */
export class StoredDocumentUnreadable extends Schema.TaggedError<StoredDocumentUnreadable>()(
  "StoredDocumentUnreadable",
  {
    identifier: Schema.String,
    part: Schema.Literals(["body", "metadata", "xml"]),
  },
) {
  /**
   * The document and the part that does not decode, and the repair.
   */
  override get message(): string {
    return `The stored ${this.part} of the document "${this.identifier}" does not decode as its contract says, a defect of the writer or the loader that stored it. Write the document again through Timeback's writer.`;
  }
}

/**
 * A JSON object's members.
 */
const JsonObjectSchema = Schema.Record(Schema.String, Schema.Json);

/**
 * Decode a stored body's text.
 */
const decodeBody = Schema.decodeEffect(Schema.fromJsonString(JsonObjectSchema));

/**
 * Decode a stored body: the object upstream's `toDocument` built before its column members.
 *
 * @param identifier - The document's identifier, which a refusal names.
 * @param text - The stored body's text.
 * @returns The body's members, or {@link StoredDocumentUnreadable}.
 */
export const bodyOf = (
  identifier: string,
  text: string,
): Effect.Effect<JsonObject, StoredDocumentUnreadable> =>
  decodeBody(text).pipe(
    Effect.mapError(() => StoredDocumentUnreadable.make({ identifier, part: "body" })),
  );

/**
 * Tell whether a JSON value is an object, not a list.
 *
 * @param value - The value.
 * @returns Whether it is an object.
 */
const isJsonObject = (value: MetadataValue | undefined): value is JsonObject =>
  Predicate.isObject(value) && !Arr.isArray(value);

/**
 * Read the body members a stored item version holds beside its key's fields: its body text with
 * `identifier`, `title` and `type` left out, `{}` where the text holds no object. A text that is no
 * JSON is a defect of the writer that stored it.
 *
 * @param text - The stored body's text.
 * @returns The members.
 */
export const storedBodyOf = (text: string): Effect.Effect<JsonObject> =>
  Schema.decodeEffect(Schema.fromJsonString(Schema.Json))(text).pipe(
    Effect.map((value) =>
      isJsonObject(value)
        ? Rec.filter(
            value,
            (_, name) => name !== "identifier" && name !== "title" && name !== "type",
          )
        : {},
    ),
    Effect.orDie,
  );

/**
 * Build the body members a write of the item sets (upstream's `splitWrite` of `itemFields`): the
 * declarations, the response processing where the item has one, and a portable custom
 * interaction's type identifier where it has one, which an update otherwise removes.
 *
 * @param written - What the write takes of the item's XML.
 * @returns The members.
 */
const writtenBodyOf = (written: WrittenItem): JsonObject =>
  Rec.fromEntries([
    ["responseDeclarations", Arr.map(written.responseDeclarations, responseDeclarationJsonOf)],
    ["outcomeDeclarations", Arr.map(written.outcomeDeclarations, outcomeDeclarationJsonOf)],
    ...Option.match(written.responseProcessing, {
      onNone: () => [],
      onSome: (value) => [["responseProcessing", value] as const],
    }),
    ...Option.match(written.customInteractionTypeIdentifier, {
      onNone: () => [],
      onSome: (value) => [["customInteractionTypeIdentifier", value] as const],
    }),
  ]);

/**
 * The body members every created item holds unless the write sets them (upstream's
 * `BODY_DEFAULTS.items`), in its order.
 */
const CREATED_BODY: JsonObject = Rec.fromEntries([
  ["qtiVersion", "3.0"],
  ["timeDependent", false],
  ["adaptive", false],
] satisfies (readonly [string, MetadataValue])[]);

/**
 * Build a created item's body: the defaults, then what the write sets.
 *
 * @param written - What the write takes of the item's XML.
 * @returns The body's members.
 */
export const createdBodyOf = (written: WrittenItem): JsonObject => ({
  ...CREATED_BODY,
  ...writtenBodyOf(written),
});

/**
 * Build an updated item's body: the stored body, the write's members over it, and a portable custom
 * interaction's type identifier removed where the item has none; every other stored member,
 * `responseProcessing` among them, stays as it was (upstream's `body - unset || set`).
 *
 * @param stored - The stored body's members ({@link storedBodyOf}).
 * @param written - What the write takes of the item's XML.
 * @returns The body's members.
 */
export const updatedBodyOf = (stored: JsonObject, written: WrittenItem): JsonObject => {
  const kept = Option.isNone(written.customInteractionTypeIdentifier)
    ? Rec.remove(stored, "customInteractionTypeIdentifier")
    : stored;
  return { ...kept, ...writtenBodyOf(written) };
};
