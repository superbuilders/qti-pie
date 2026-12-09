/**
 * Read-aloud's facts beside a package's content, `QtiSpeech`, the level over pantry's LOM level
 * (`@qti-pie/pantry/qti/lom.ts`) that the registry and every level above it read: each spoken
 * document read-aloud accepted ({@link SaidDocument}), each said sentence of one by its key
 * ({@link SaidSentence}), and the recording each key plays ({@link SpeechRecording}).
 *
 * **The sentences are the content's.** A document's said sentences are plate's (`saidSentences`,
 * `@qti-pie/plate/speech/voiced`): each part of the document a read-aloud control reads that the
 * computer voices, keyed by the SHA-256 of its script (`@qti-pie/plate/speech/key`), fixed by the
 * document alone. A part its author recorded, a catalog's recorded `spoken` card, plays the
 * package's own file and has no row here. The
 * publication reads them from each document as the export writes it and writes them beside the
 * package's rows, in the one transaction that founds it (`#ledger/publication.ts`), so they sit in
 * the package's sealed unit like the rest of its content and are never computed again. A document
 * plate's read-aloud accepts is a {@link SaidDocument}, its sentences under it, none among them
 * where it says none; one it refuses (its QC level, or a said part that reads to no script) is
 * none and has no sentence, so acceptance is read off a row, never off an absence of sentences.
 *
 * **The recording is the host's.** A recording is a file the host's voicing made, named by the
 * SHA-256 of its own bytes in the host's content-addressed store, which never removes one. Its
 * key's row names that file; a re-voice is a new file, and the key's row moves to it, so every byte
 * any cache holds at a file's address stays right. The row is the one mutable fact here, changed
 * under its key's own unit, so two re-voices of one sentence never interleave. Who spoke it (a
 * model, a voice) is the host's own fact, above this level.
 *
 * **The read joins them.** An item's read (`#ledger/served-reads.ts` `saidOf`) delivers each
 * recorded sentence of its documents with its recording's digest, which the opening turns into an
 * address by the host's `mediaUrlOf`, the one address of every file a page loads
 * (`#ledger/served-item.ts`). A sentence with no recording delivers nothing, so its page draws no
 * control for it.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { QtiLom } from "@qti-pie/pantry/qti/lom.ts";
import type { SpeechKey } from "@qti-pie/plate/speech/key";
import type { Refusal } from "@qti-pie/plate/speech/qc";
import { saidSentencesOfXml } from "@qti-pie/plate/speech/xml";
import { Effect, Schema } from "effect";
import { named } from "#ledger/laws.ts";

const { Document } = QtiLom.relations;

/**
 * The documents plate reads aloud, by their root: an item, the stimuli its passages are, and a
 * test, whose rubric blocks the candidate reads. The publication reads each such document's said
 * sentences (`#ledger/publication.ts` saidOfPackage), and only such a document is a
 * {@link SaidDocument}.
 */
export const spokenRoots = [
  "qti-assessment-item",
  "qti-assessment-stimulus",
  "qti-assessment-test",
] as const;

/**
 * Each spoken document of a published package plate's read-aloud accepted, by its key: an item, a
 * stimulus or a test ({@link spokenRoots}) whose said parts pass plate's QC level and each read to
 * a script, however many sentences it says, none among them. A spoken document read-aloud refuses
 * ({@link SpeechRefused}) has no row, so "this document was accepted" is a stored fact, which a
 * host that holds read-aloud's QC level states its publish law over ({@link SpokenDocument},
 * `#ledger/publication.ts`). Written by the transaction that founds the package, keyed by it, so it
 * sits in the package's sealed unit like the rest of its content and is never computed again.
 */
export const SaidDocument = named(
  "One acceptance a document",
  g.relation("SaidDocument", { package: Document.fields.package, path: Document.fields.path }, [
    "package",
    "path",
  ]),
);

/**
 * Each said sentence of a published document, by its key: a document says one key once here
 * however often it says the sentence, since one sentence is one recording wherever it stands.
 * Keyed by its {@link SaidDocument} first, which it sits under ("Said in its document"), so it sits
 * in the package's sealed unit.
 */
export const SaidSentence = named(
  "Said sentence of a document",
  g.relation(
    "SaidSentence",
    { key: g.sha256, package: Document.fields.package, path: Document.fields.path },
    ["package", "path", "key"],
  ),
);

/**
 * Every spoken document of every package, by its key: each document whose root is one of
 * {@link spokenRoots}, whether read-aloud accepted it or not. The read-aloud level lists it nowhere:
 * it is the side of the law a host that holds read-aloud's QC level states in its own level,
 * listing it there, `contained(on(SpokenDocument, "package", "path"), on(SaidDocument, "package",
 * "path"))`, so a package with a document read-aloud refuses is refused at its publish's commit
 * (`#ledger/publication.ts`).
 */
export const SpokenDocument = g.derived(
  "SpokenDocument",
  g.query(QtiLom).rule((r) => {
    const { package: pkg, path, rootKind } = g.v(Document, "spoken");

    return r
      .match(Document, { package: pkg, path, rootKind })
      .where(r.in(rootKind, spokenRoots))
      .find({ package: pkg, path });
  }),
);

/**
 * The recording a said sentence's key plays: `recording`, the SHA-256 of the recording file's
 * bytes, the address of the file in the host's content-addressed store. One a key; a re-voice puts
 * the key's row at its new file.
 */
export const SpeechRecording = named(
  "One recording a sentence",
  g.relation("SpeechRecording", { key: g.sha256, recording: g.sha256 }, ["key"]),
);

/**
 * The read-aloud level: pantry's QTI levels, its package media and LOM, with each spoken document
 * read-aloud accepted, contained in its package's spoken documents, each accepted document's said
 * sentences, contained in it, and each key's recording, mutable under the key's own unit.
 */
export const QtiSpeech = g.schema.extend(
  [QtiLom],
  "QtiSpeech",
  [SaidDocument, SaidSentence, SpeechRecording],
  [
    named(
      "Said document spoken",
      g.contained(
        g.on(SaidDocument, "package", "path"),
        g.on(
          g.select(Document, (d) => d.in(d.rootKind, spokenRoots)),
          "package",
          "path",
        ),
      ),
    ),
    named(
      "Said in its document",
      g.contained(g.on(SaidSentence, "package", "path"), g.on(SaidDocument, "package", "path")),
    ),
    g.unit("SpeechKey", { key: g.sha256 }),
    g.mutable(SpeechRecording),
  ],
);

/**
 * The grants of a host's voicing, by name and by the mode a role writes each by: each key's
 * recording, put, so a role's write list names it.
 */
export const speechWrites = {
  SpeechRecording: "write",
} as const;

/**
 * A document plate's read-aloud QC level refuses (`qcOf`, `@qti-pie/plate/speech/qc`), or whose
 * part reads to no script: it has no said sentences, and plate's publish law never publishes it,
 * so a host that holds that law refuses its package, naming the document and each refusal's law,
 * path and why.
 */
export class SpeechRefused extends Schema.TaggedError<SpeechRefused>()("SpeechRefused", {
  package: Schema.String,
  path: Schema.String,
  refusals: Schema.Array(
    Schema.Struct({ law: Schema.String, path: Schema.String, why: Schema.String }),
  ),
}) {}

/**
 * A said sentence's key that is no SHA-256's lowercase hex: plate keys every sentence by one
 * (`speechKey`), so this is a defect.
 */
export class SpeechKeyUnread extends Schema.TaggedError<SpeechKeyUnread>()("SpeechKeyUnread", {
  key: Schema.String,
}) {}

/**
 * The digest grizzle stores of a said sentence's key: its 32 bytes, read from its lowercase hex.
 *
 * @param key The key, as plate gives it.
 * @returns Its digest, or {@link SpeechKeyUnread}, a defect.
 */
export const keyDigestOf = (key: SpeechKey): Effect.Effect<g.Sha256> => {
  const read = g.Sha256.fromHex(key);

  return read.ok ? Effect.succeed(read.value) : Effect.die(new SpeechKeyUnread({ key }));
};

/**
 * The {@link SaidSentence} rows of one document of a package, each without the package's name, which
 * the publishing ChangeSet's `package` parameter states (`#ledger/publication.ts`): each key of its
 * voiced sentences once, in the order the document first says it, read from the document's bytes as
 * the export writes them, the bytes the delivery opens it from. A document this returns rows for,
 * none among them, is one read-aloud accepts, a {@link SaidDocument} (`#ledger/publication.ts`
 * saidOfPackage). A document plate's read-aloud refuses has no rows, and fails as
 * {@link SpeechRefused}, which the publication hands the host beside the publish's input
 * (`readAloudRefused`, `#ledger/publication.ts` publishInputOf) and does not refuse the package on.
 * The reader's failure dies: the bytes are pantry's export of a tree crust read, which crust reads
 * back as it wrote them (pantry's round trips hold it), and the path is a pantry entry path, every
 * one of which is a plate `PackagePath` (no empty, `.` or `..` segment), so neither a
 * `ReaderRefusal`, a `WellFormednessError` nor a `LocationNotInPackage` is a refusal of a document
 * pantry admitted: each is a defect of crust, pantry's writer or plate's reader, and refusing the
 * package for it would hide that.
 *
 * @param pkg The package's name, which a refusal names.
 * @param path The document's path in it.
 * @param xml The document's bytes.
 * @returns The rows, or the document's refusals.
 */
export const saidSentenceRowsOf = Effect.fn("speech.saidSentenceRows")(function* saidSentenceRowsOf(
  pkg: string,
  path: string,
  xml: Uint8Array,
) {
  const said = yield* Effect.orDie(saidSentencesOfXml(path, xml));

  if (!said.ok) {
    return yield* new SpeechRefused({
      package: pkg,
      path,
      refusals: said.refusals.map(({ law, path: at, why }: Refusal) => ({ law, path: at, why })),
    });
  }

  return yield* Effect.forEach(
    [
      ...new Set(
        said.sentences.flatMap((sentence) => (sentence.reading === "voiced" ? [sentence.key] : [])),
      ),
    ],
    (key) => Effect.map(keyDigestOf(key), (digest) => ({ key: digest, path })),
  );
});
