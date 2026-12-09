/**
 * The said sentences of a document and the publish law over them: every said part's script and
 * key, and {@link voiced}, the one way to the {@link Voiced} a publish takes. Pure and
 * effect-free; the one reading of the host's store is the `recorded` the caller hands in.
 *
 * **The sentences.** Each said part (`saidOf`, `#plate/speech/said.ts`) the computer voices is read
 * once (`read`, `#plate/speech/read.ts`) into its script, the exact words a recording says, and
 * keyed by the script's SHA-256 (`speechKey`, `#plate/speech/key.ts`), which names the sentence and
 * is no address. A part its author recorded (`RecordedPart`) is its own sentence, its recording a
 * catalog card's files in the package, which no host records and no key names. Every consumer
 * derives the same sentences from the same page: the voicing job what to record, the publish law
 * what must be recorded, the page what each control plays. A document with any QC refusal (`qcOf`,
 * `#plate/speech/qc.ts`), or with a said part that reads to no script, has no sentences: its
 * refusals stand in their place.
 *
 * **The publish law.** Publishing refuses while any voiced sentence has no recording. The host
 * answers `recorded(key)` from its store before its publishing transaction begins, never inside it:
 * no I/O runs inside a database transaction. The check is sound because a key, once recorded, is
 * never unrecorded: a recording is a file named by the digest of its bytes, which the store never
 * removes, and a re-voice is a new file to which the key's one recording moves, so a key recorded
 * before the commit is recorded after it.
 * {@link Voiced} is minted here alone, so a publish that takes one cannot be written without the
 * check.
 *
 * @module
 */
import type { SourceDocument } from "#plate/document/source.ts";
import { speechKey } from "#plate/speech/key.ts";
import type { SpeechKey } from "#plate/speech/key.ts";
import { qcOf } from "#plate/speech/qc.ts";
import type { Refusal } from "#plate/speech/qc.ts";
import { read } from "#plate/speech/read.ts";
import type { Script } from "#plate/speech/read.ts";
import { saidOf } from "#plate/speech/said.ts";
import type { RecordedPart, VoicedPart } from "#plate/speech/said.ts";

/**
 * A voiced part with its script and its key: what one control of the page plays, and what one
 * recording the host keeps says.
 */
export interface VoicedSentence extends VoicedPart {
  readonly key: SpeechKey;
  readonly script: Script;
}

/**
 * What one control of the page plays, by its part's reading: a voiced part's script, recorded by
 * the host under its key, or a recorded part's own recording, the package's files.
 */
export type SaidSentence = RecordedPart | VoicedSentence;

/**
 * Give the voiced sentences among a document's sentences, in document order: the ones a host
 * records, by key.
 *
 * @param sentences The sentences.
 * @returns The voiced ones.
 */
export const voicedSentencesOf = (sentences: readonly SaidSentence[]): readonly VoicedSentence[] =>
  sentences.filter((sentence): sentence is VoicedSentence => sentence.reading === "voiced");

/**
 * A document's said sentences, or the refusals that leave it none: its QC level's, or a said part
 * that reads to no script.
 */
export type Sentences =
  | { readonly ok: false; readonly refusals: readonly Refusal[] }
  | { readonly ok: true; readonly sentences: readonly SaidSentence[] };

/**
 * The said sentences of a document, in document order: an item's or a stimulus's, or a test's, in
 * its own and its parts' rubric blocks for the candidate; or its refusals.
 *
 * @param document The document's source.
 * @returns Its sentences, or its refusals.
 */
export const saidSentences = (document: SourceDocument): Sentences => {
  const refusals = qcOf(document);
  if (refusals.length > 0) {
    return { ok: false, refusals };
  }

  const sentences: SaidSentence[] = [];
  const unread: Refusal[] = [];
  for (const part of saidOf(document).parts) {
    if (part.reading === "recorded") {
      sentences.push(part);
      continue;
    }

    const said = read(part.spoken, part.document);
    if (said.ok) {
      sentences.push({ ...part, key: speechKey(said.script), script: said.script });
    } else {
      unread.push({ law: "sayable", path: part.path, why: `no reading of "${said.character}"` });
    }
  }
  if (unread.length > 0) {
    return { ok: false, refusals: unread };
  }

  return { ok: true, sentences };
};

/**
 * A document the publish law passed: its location and its said sentences, every voiced one recorded
 * when the host was asked. A class whose ES private field only its own constructor sets, and whose
 * constructor this module never exports, so no code outside it can make one: not by writing an
 * object (it lacks the field), and not by copying one onto another document (a spread drops it).
 */
class Voiced {
  /**
   * The field that makes a Voiced, which only this class's constructor writes.
   */
  readonly #voiced = true;

  /**
   * The document's location, as its source carries it.
   */
  readonly location: string;

  /**
   * Its said sentences, each voiced one recorded when the host was asked.
   */
  readonly sentences: readonly SaidSentence[];

  /**
   * Make the verdict of {@link voiced}, its one caller.
   *
   * @param location The document's location.
   * @param sentences Its said sentences.
   */
  constructor(location: string, sentences: readonly SaidSentence[]) {
    this.location = location;
    this.sentences = sentences;
  }

  /**
   * Whether this verdict is one {@link voiced} made, always true: the field exists only on
   * instances of this class.
   *
   * @returns True.
   */
  get passed(): boolean {
    return this.#voiced;
  }
}

export type { Voiced };

/**
 * The publish law's verdict on a document: {@link Voiced}, or why not: its QC refusals, or the
 * keys of its voiced sentences no recording holds, each once, in document order.
 */
export type Voicing =
  | { readonly missing: readonly SpeechKey[]; readonly ok: false; readonly refusals: readonly [] }
  | { readonly missing: readonly []; readonly ok: false; readonly refusals: readonly Refusal[] }
  | { readonly ok: true; readonly voiced: Voiced };

/**
 * Judge a document under the publish law: it passes the QC level, and the host holds a recording
 * of every one of its voiced sentences.
 *
 * @param document The document's source.
 * @param recorded The host's answer, read from its store before its publishing transaction:
 *   whether a recording of a key is stored.
 * @returns The voiced document, or its refusals or missing keys.
 */
export const voiced = (
  document: SourceDocument,
  recorded: (key: SpeechKey) => boolean,
): Voicing => {
  const said = saidSentences(document);
  if (!said.ok) {
    return { missing: [], ok: false, refusals: said.refusals };
  }

  const missing = [
    ...new Set(voicedSentencesOf(said.sentences).map((sentence) => sentence.key)),
  ].filter((key) => !recorded(key));
  if (missing.length > 0) {
    return { missing, ok: false, refusals: [] };
  }

  return {
    ok: true,
    voiced: new Voiced(document.location, said.sentences),
  };
};

/**
 * Every refusal of the QC level and the publish law on a document, as rows of one shape: its QC
 * refusals, else one `speech` refusal per voiced sentence no recording holds, at its part's path.
 * The check every host runs the same way, beside the other checks of its content.
 *
 * @param document The document's source.
 * @param recorded The host's answer, read from its store: whether a recording of a key is stored.
 * @returns Its refusals, none where it may be published.
 */
export const speechRefusals = (
  document: SourceDocument,
  recorded: (key: SpeechKey) => boolean,
): readonly Refusal[] => {
  const said = saidSentences(document);

  return said.ok
    ? voicedSentencesOf(said.sentences)
        .filter((sentence) => !recorded(sentence.key))
        .map((sentence): Refusal => ({
          law: "speech",
          path: sentence.path,
          why: `no recording of "${sentence.script}" (${sentence.key})`,
        }))
    : said.refusals;
};
