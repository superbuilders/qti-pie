/**
 * Plate's read-aloud driven in headless Chrome as a child and a host drive it: pages of the
 * synthetic items of `#specimen/ui/read-aloud-items.ts`, each opened as content the database
 * admitted, rendered by `<Item>` and hydrated as a host hydrates its items
 * (`#specimen/ui/hydrated.ts`), its recordings on the harness's server. A rule presses controls by
 * their accessible names, moves the host between items, plays media of the host's own, and reads
 * the page's account of its media (`#specimen/ui/hydrate-account.ts`). Every wait ends on what is
 * certain to come whether the page is right or broken: the frames after an action and the page's
 * next idle period, every play the page asked for settled, an event of a recording the rule saw
 * begin, or the server's report that it was asked for a held-back recording or began to deliver it;
 * never a delay. A rule then reads the page and gives its faults.
 *
 * Test support for plate's UI suite under `src/ui/`.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { Data, Effect, Option, Schema } from "effect";
import { singlesIn } from "@qti-pie/plate";
import { PostedResponses } from "@qti-pie/plate/codec";
import { writeValue } from "@qti-pie/processing/lexical.ts";
import type { Scope } from "effect";
import type { Locator, Page } from "playwright-core";
import { acceptedItem, acceptedStimulus, configure, startingResponses } from "@qti-pie/plate";
import type { Accepted } from "@qti-pie/plate";
import { speechFactsOf } from "@qti-pie/plate/speech/facts";
import { admitted } from "@qti-pie/plate/test/admitted";
import { standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps } from "@qti-pie/plate/ui";
import type { ForeignTarget, Recording, Seen } from "#specimen/ui/hydrate-account.ts";
import type { Scene } from "#specimen/ui/hydrate-page.tsx";
import {
  EndedEndless,
  endlessAddress,
  HydrationFailure,
  scenePages,
} from "#specimen/ui/hydrated.ts";
import type {
  Answering,
  FirstEntry,
  CrowdedRecording,
  UntoldRequest,
  HydratedScene,
  Recordings,
} from "#specimen/ui/hydrated.ts";
import type { Synthetic } from "#specimen/ui/read-aloud-items.ts";
import { previewSeed } from "@qti-pie/plate";

/**
 * A rule could not drive the page: a control it pressed was not there to press, or a document
 * would not open.
 */
export class DrivingFailure extends Data.TaggedError("DrivingFailure")<{
  readonly step: string;
}> {
  /**
   * The step that failed.
   */
  override get message(): string {
    return `The rule could not drive the page: ${this.step}`;
  }
}

/**
 * A step of a rule failed: driving the page, the page itself, a request of one recording past
 * Chrome's connections to its host, or an endless recording that ended.
 */
export type RuleFailure =
  | CrowdedRecording
  | DrivingFailure
  | EndedEndless
  | HydrationFailure
  | UntoldRequest;

/**
 * One item of a page as a rule asks for it: its document, its instance, the address of each of its
 * recordings, by the part it reads or the Media's name, and its passages, each with theirs.
 */
export interface ShowSpec {
  readonly document: Synthetic;
  readonly instance: string;
  readonly recordings: Readonly<Record<string, string>>;
  readonly stimuli?: readonly {
    readonly document: Synthetic;
    readonly recordings: Readonly<Record<string, string>>;
  }[];
}

/**
 * A page as a rule asks for it: its items, by key, and its first scene, the keys of the items it
 * shows, in order.
 */
export interface SceneSpec {
  readonly first: readonly string[];
  readonly shows: Readonly<Record<string, ShowSpec>>;
}

/**
 * One item as a scene shows it, every default written: its key, whether it is hidden, the place
 * the host gives it, and whether it stands in a frame.
 */
type Entry = Scene[number];

/**
 * Write an item of a scene with every default written: no frame, shown, in a place of its own
 * named by its key.
 *
 * @param entry The item as a rule names it.
 * @param entry.frame Whether it stands in a frame.
 * @param entry.hidden Whether the host hides it.
 * @param entry.key Its key.
 * @param entry.slot The place the host gives it.
 * @returns It, every default written.
 */
const entryOf = ({
  frame = false,
  hidden = false,
  key,
  slot = key,
}: {
  readonly frame?: boolean;
  readonly hidden?: boolean;
  readonly key: string;
  readonly slot?: string;
}): Entry => ({ frame, hidden, key, slot });

/**
 * The supports of a child who hears content read aloud by computer, every other support off.
 */
const spoken: NonNullable<ItemProps["supports"]> = {
  braille: Option.none(),
  catalog: new Set(),
  display: { invertDisplayPolarity: false, keywordEmphasis: false, magnification: Option.none() },
  keywordTranslationLanguage: Option.none(),
  readAloud: Option.some("computer-read-aloud"),
  signLanguage: Option.none(),
};

/**
 * Give each Media recording of a document its address, by its package path.
 *
 * @param document The document.
 * @param recordings Each recording's address, by its name.
 * @returns The `assets` entries.
 */
const assetsOf = (
  document: Synthetic,
  recordings: Readonly<Record<string, string>>,
): readonly (readonly [string, string])[] =>
  Object.entries(recordings).flatMap(([name, address]) => {
    const path = document.media[name];

    return path === undefined ? [] : [[path, address] as const];
  });

/**
 * Give a said sentence's key as the host's store names it: the lowercase hex SHA-256 of its
 * script's UTF-8 bytes (RFC 6234).
 *
 * @param script The script.
 * @returns Its key.
 */
const keyOf = (script: string): string => createHash("sha256").update(script, "utf8").digest("hex");

/**
 * Give each said part of a document its recording's address, by its sentence's key.
 *
 * @param document The document.
 * @param recordings Each recording's address, by its part.
 * @returns The addresses, by key.
 */
const speechOf = (
  document: Synthetic,
  recordings: Readonly<Record<string, string>>,
): readonly (readonly [string, string])[] =>
  Object.entries(recordings).flatMap(([part, address]) => {
    const script = document.said[part];

    return script === undefined ? [] : [[keyOf(script), address] as const];
  });

/**
 * Hold a document's recordings to the parts and Media it names: a recording under a name the
 * document gives neither a said part nor a Media would be served for nothing, a misspelt key that
 * leaves its part unsaid.
 *
 * @param document The document.
 * @param recordings Each recording's address, by its part or its Media's name.
 * @returns Nothing; fails naming each name the document lacks.
 */
const recordingsNamed = (
  document: Synthetic,
  recordings: Readonly<Record<string, string>>,
): Effect.Effect<void, DrivingFailure> => {
  const unknown = Object.keys(recordings).filter(
    (name) => !Object.hasOwn(document.said, name) && !Object.hasOwn(document.media, name),
  );

  return unknown.length === 0
    ? Effect.void
    : Effect.fail(
        new DrivingFailure({
          step: `${document.location} names no said part or Media ${unknown.join(", ")}, which the show gives a recording`,
        }),
      );
};

/**
 * Open a synthetic document as content the database admitted.
 *
 * @param document The document.
 * @returns Its bytes' verdict.
 */
const opened = (document: Synthetic) =>
  admitted(document.location, new TextEncoder().encode(document.xml));

/**
 * Hold a document's said sentences to the parts it names: the QC level passed it, and its
 * sentences' scripts are exactly the scripts it names, so every control of the page plays a
 * recording the rule gave, and a rule's part is one the page says.
 *
 * @param document The document.
 * @param said The sentences plate found in it, or its QC refusals.
 * @returns Nothing; fails where they differ.
 */
const saidAsNamed = (
  document: Synthetic,
  said: Accepted["said"],
): Effect.Effect<void, DrivingFailure> => {
  const found = said.ok
    ? said.sentences
        .flatMap((sentence) => (sentence.reading === "voiced" ? [String(sentence.script)] : []))
        .toSorted()
    : [];
  const named = Object.values(document.said).toSorted();

  return said.ok && found.join("\n") === named.join("\n")
    ? Effect.void
    : Effect.fail(
        new DrivingFailure({
          step: `${document.location} says ${said.ok ? JSON.stringify(found) : `nothing, refused: ${JSON.stringify(said.refusals)}`}, not the parts it names, ${JSON.stringify(named)}`,
        }),
      );
};

/**
 * Hold the host's recordings to the sentences a show says: every said sentence of the item and its
 * passages has its part's recording, so no control plays an address the host does not serve.
 *
 * @param addresses Each recording's address, by its sentence's key.
 * @param said The sentences of the item and of each passage, as plate found them.
 * @param location The item, for the failure.
 * @returns Nothing; fails naming each script given no recording.
 */
const unsaid = (
  addresses: ReadonlyMap<string, string>,
  said: readonly Accepted["said"][],
  location: string,
): Effect.Effect<void, DrivingFailure> => {
  const missing = said
    .flatMap((each) => (each.ok ? each.sentences : []))
    .map((sentence) => String(sentence.script))
    .filter((script) => !addresses.has(keyOf(script)));

  return missing.length === 0
    ? Effect.void
    : Effect.fail(
        new DrivingFailure({
          step: `${location} says ${JSON.stringify(missing)}, which the show gives no recording`,
        }),
      );
};

/**
 * Build an item as a host shows it in answering: accepted, its Media recordings' addresses in
 * `assets`, the child hearing content read aloud, and the host serving each said part's recording
 * of the item and its passages at the address the rule gives it, by its sentence's key, and none
 * of a sentence the scene gives no recording, as a host holds none, so no control plays an address
 * no recording is at.
 *
 * @param show The item.
 * @returns It, in answering.
 */
const answeringOf = (show: ShowSpec): Effect.Effect<Answering, DrivingFailure> =>
  Effect.gen(function* built() {
    const item = yield* Effect.fromOption(acceptedItem(yield* opened(show.document)));
    const passages = yield* Effect.forEach(show.stimuli ?? [], (each) =>
      opened(each.document).pipe(
        Effect.flatMap((verdict) => Effect.fromOption(acceptedStimulus(verdict))),
        Effect.map((accepted) => ({ accepted, spec: each })),
      ),
    );
    const stimuli = passages.map(({ accepted }) => accepted);

    yield* recordingsNamed(show.document, show.recordings);
    yield* saidAsNamed(show.document, item.said);
    yield* Effect.forEach(
      passages,
      ({ accepted, spec }) =>
        Effect.andThen(
          recordingsNamed(spec.document, spec.recordings),
          saidAsNamed(spec.document, accepted.said),
        ),
      { discard: true },
    );

    const configuration = yield* configure({
      assets: [
        ...assetsOf(show.document, show.recordings),
        ...(show.stimuli ?? []).flatMap((each) => assetsOf(each.document, each.recordings)),
      ],
      seed: previewSeed("read-aloud-browser"),
    });
    const addresses = new Map([
      ...speechOf(show.document, show.recordings),
      ...(show.stimuli ?? []).flatMap((each) => speechOf(each.document, each.recordings)),
    ]);
    yield* unsaid(
      addresses,
      [item.said, ...stimuli.map((each) => each.said)],
      show.document.location,
    );

    const props: ItemProps = {
      configuration,
      host: {
        speech: speechFactsOf([item.said, ...stimuli.map((stimulus) => stimulus.said)], (key) =>
          Option.fromUndefinedOr(addresses.get(key)),
        ),
      },
      instance: show.instance,
      item,
      mode: "answering",
      record: Option.none(),
      showFeedback: false,
      stimuli,
      supports: spoken,
    };

    return { props, renderers: standardRenderers, responses: startingResponses(item, props) };
  }).pipe(
    Effect.mapError(
      (cause) => new DrivingFailure({ step: `opened ${show.document.location}: ${String(cause)}` }),
    ),
  );

/**
 * What a rule reads of a page: every moment two recordings sounded at once, every recording as it
 * is now, and every media event the page saw, in order.
 */
export interface Account {
  readonly overlaps: readonly string[];
  readonly recordings: readonly Recording[];
  readonly seen: readonly Seen[];
}

/**
 * One page as a rule drives it.
 */
export interface Driven {
  /**
   * Read the page's account now, refused where a recording the harness answers endlessly has an
   * end the page knows ({@link EndedEndless}): every reading of a recording's state passes here.
   */
  readonly account: Effect.Effect<Account, RuleFailure>;
  /**
   * Read the accessible tree of the page's `main` as Chrome computes it, in Playwright's ARIA
   * snapshot: each node by its role and accessible name, in document order.
   */
  readonly ariaTree: Effect.Effect<string, RuleFailure>;
  /**
   * Fail once Chrome has been asked for more requests of one of the page's recordings open at once
   * than it opens connections to its host ({@link CrowdedRecording}): a rule raced with it ends at
   * the request held back, whoever made it, rather than wait on it for good.
   */
  readonly crowded: Effect.Effect<never, CrowdedRecording | EndedEndless | UntoldRequest>;
  /**
   * Play a media element of the host's own, heard, or muted and looping, in the page or in a frame
   * of it, then wait as {@link Driven.heard} waits.
   *
   * @param src Its file.
   * @param muted Whether it is muted, as a decorative video is.
   * @param target The page, or the frame of an item it plays in.
   * @returns The play.
   */
  readonly foreign: (
    src: string,
    muted: boolean,
    target: ForeignTarget,
  ) => Effect.Effect<void, RuleFailure>;
  /**
   * Wait for the page to paint and go idle, so every `play` an action caused has been heard, then
   * until every play the page asked for has settled, then for the page to paint again. Like
   * {@link Driven.saw}, it only waits, and leaves the duration guard to the account's next read.
   */
  readonly heard: Effect.Effect<void, RuleFailure>;
  /**
   * Run a script in the page, waiting on what it gives, then for the page to paint.
   *
   * @param script The script, an expression.
   * @returns Its run.
   */
  readonly inPage: (script: string) => Effect.Effect<void, RuleFailure>;
  /**
   * Give the text of a Media interaction's own control, the item's Media interactions counted from
   * 0: Play, or Pause.
   *
   * @param show The item's key.
   * @param index The Media interaction's place among the item's.
   * @returns The control's text.
   */
  readonly mediaControlText: (show: string, index: number) => Effect.Effect<string, RuleFailure>;
  /**
   * Wait for the page to paint twice and run what those frames scheduled, failing where it has
   * reported an error.
   */
  readonly painted: Effect.Effect<void, RuleFailure>;
  /**
   * Read the responses an item holds now, each by its identifier as text: its values, each
   * written, joined by `, `, empty for NULL.
   *
   * @param show The item's key.
   * @returns Its responses.
   */
  readonly posted: (show: string) => Effect.Effect<Readonly<Record<string, string>>, RuleFailure>;
  /**
   * Press a button by its accessible name inside an item, as a child does, with the pointer.
   *
   * @param show The item's key.
   * @param name The button's name.
   * @returns The press, once the page painted it.
   */
  readonly press: (show: string, name: string) => Effect.Effect<void, RuleFailure>;
  /**
   * Press a Media interaction's own control, the item's Media interactions counted from 0, as a
   * child does, with the pointer.
   *
   * @param show The item's key.
   * @param index The Media interaction's place among the item's.
   * @returns The press, once the page painted it.
   */
  readonly pressMedia: (show: string, index: number) => Effect.Effect<void, RuleFailure>;
  /**
   * Press several controls in one task, each by its item and name, where each is there and each
   * player's control among them has its player joined to its page's voice; none, where one is not.
   *
   * @param targets The controls.
   * @returns The presses, once the page painted them.
   */
  readonly pressTogether: (
    targets: readonly (readonly [show: string, name: string])[],
  ) => Effect.Effect<void, RuleFailure>;
  /**
   * The page's recordings on the harness's server.
   */
  readonly recordings: Recordings;
  /**
   * Move the host to a scene: the items shown, in order, each by its key, hidden or not, in the
   * place the host gives it, in the page or in a frame of it, a page of its own.
   *
   * @param scene The scene.
   * @returns The move, once the page painted it and every frame of it holds its item: a frame
   *   loads its empty document, then holds its item, both of which come, right page or broken.
   */
  readonly scene: (
    scene: readonly {
      readonly frame?: boolean;
      readonly hidden?: boolean;
      readonly key: string;
      readonly slot?: string;
    }[],
  ) => Effect.Effect<void, RuleFailure>;
  /**
   * Wait until a recording has fired one of the events named, counting only those after the
   * number of its events given. Its read of the page's events, in the page, only waits, and so
   * passes no recording through the duration guard ({@link EndedEndless}): no verdict rests on it,
   * and the rule's next read of the page's account, which every rule makes at its end, refuses an
   * endless recording that ended.
   *
   * @param label The recording's name.
   * @param events The events.
   * @param after How many events of the recording to pass over first, 0 for none.
   * @returns The wait.
   */
  readonly saw: (
    label: string,
    events: readonly string[],
    after: number,
  ) => Effect.Effect<void, RuleFailure>;
  /**
   * Give the text of the first element a selector finds in an item's section, in the page or in
   * the frame it stands in; fails where it finds none.
   *
   * @param show The item's key.
   * @param selector The selector, within the item's section.
   * @returns Its text.
   */
  readonly textOf: (show: string, selector: string) => Effect.Effect<string, RuleFailure>;
  /**
   * The page.
   */
  readonly page: Page;
  /**
   * Read what the page's recordings met on the wire: every answer the server gave one, and every
   * request of one Chrome reports failed, with its reason.
   */
  readonly traffic: Effect.Effect<readonly string[]>;
}

/**
 * Run a promise of Chrome's as an effect that fails with the step it was.
 *
 * @param step What the promise does, for the failure.
 * @param run The promise.
 * @returns The effect.
 */
const attempt = <A>(step: string, run: () => Promise<A>): Effect.Effect<A, HydrationFailure> =>
  Effect.tryPromise({ catch: (cause) => new HydrationFailure({ cause, step }), try: run });

/**
 * The selector of an item's `section`.
 *
 * @param show The item's key.
 * @returns The selector.
 */
const sectionOf = (show: string): string => `section[data-show="${show}"]`;

/**
 * Tell, in the page, whether a button is ready to press: a player's control, read-aloud's or a
 * Media's, whose player has joined its page's voice, which marks its media element in the effect
 * that readies the press; any other button is ready as React hydrated it.
 *
 * @param button The button.
 * @returns Whether it is ready.
 */
const joinedPlayer = (button: Element): boolean => {
  const part = button.closest("[data-slot=plate-read-aloud], [data-slot=plate-media]");

  return part?.querySelector("audio[data-plate-voice], video[data-plate-voice]") !== null;
};

/**
 * Drive a hydrated page.
 *
 * @param hydrated The page.
 * @returns It, as a rule drives it.
 */
const drivenOf = (hydrated: HydratedScene): Driven => {
  const { page } = hydrated;
  const painted = hydrated.settle;
  /**
   * The items the last scene put in frames of the page, each a page of its own.
   */
  let framed: ReadonlySet<string> = new Set();
  /**
   * Read the page's account now, refused where an endless recording has an end the page knows.
   */
  const account = Effect.gen(function* checked() {
    const read = yield* attempt("read the page's account", () =>
      page.evaluate(() => {
        const ledger = window.account;

        if (ledger === undefined) {
          throw new Error("The page keeps no account of its media (window.account).");
        }

        return {
          overlaps: ledger.overlaps(),
          recordings: ledger.recordings(),
          seen: ledger.seen(),
        };
      }),
    );
    const ended = read.recordings.find(
      (each) => endlessAddress(each.src) && Number.isFinite(each.duration),
    );

    return ended === undefined
      ? read
      : yield* new EndedEndless({
          end: `the page knows its end, at ${String(ended.duration)} s`,
          name: ended.label,
        });
  });

  /**
   * Find an item's `section`: in the page, or in the frame it stands in.
   *
   * @param show The item's key.
   * @returns Its section.
   */
  const sectionAt = (show: string) =>
    framed.has(show)
      ? page.frameLocator(`iframe[data-frame="${show}"]`).locator(sectionOf(show))
      : page.locator(sectionOf(show));

  /**
   * Press the one button a locator finds, with the pointer, without waiting for it to become
   * pressable, which a broken page may never make it. The press first waits for the page to go
   * idle, so every island has hydrated and run its effects, then holds the control to its own
   * hydration: a player's control is pressable once its player has joined its page's voice, which
   * marks its media element (`data-plate-voice`, `#plate/ui/voice.ts`) in the effect that readies
   * the press; one not joined by then fails the rule, never a press that silently does nothing.
   *
   * @param what The button, for the failure.
   * @param locate Find the button, as the page stands when the press runs.
   * @returns The press.
   */
  const pressAt = (what: string, locate: () => Locator) =>
    Effect.gen(function* pressed() {
      const target = locate();

      yield* painted;

      const found = yield* attempt(`counted ${what}`, () => target.count());

      yield* found === 1
        ? Effect.void
        : Effect.fail(new DrivingFailure({ step: `found ${String(found)} of ${what}, not one` }));

      const live = yield* attempt(`read whether ${what} has hydrated`, () =>
        target.evaluate(joinedPlayer),
      );

      yield* live
        ? Effect.void
        : Effect.fail(
            new DrivingFailure({
              step: `${what} is a player's control whose player had not joined its page's voice once the page was idle`,
            }),
          );
      yield* attempt(`pressed ${what}`, () => target.click({ force: true }));
      yield* painted;
    });

  const mediaControl = (show: string, index: number) =>
    sectionAt(show)
      .locator("[data-slot=plate-media]")
      .nth(index)
      .locator("[data-slot=plate-media-controls] button")
      .first();

  const settled = Effect.andThen(
    painted,
    Effect.andThen(
      attempt("waited for every play to settle", () =>
        page.evaluate(async () => {
          const ledger = window.account;

          if (ledger === undefined) {
            throw new Error("The page keeps no account of its media (window.account).");
          }

          await ledger.idle();
        }),
      ),
      painted,
    ),
  );

  return {
    account,
    ariaTree: attempt("read the page's accessible tree", () => page.locator("main").ariaSnapshot()),
    crowded: hydrated.crowded,
    foreign: (src, muted, target) =>
      Effect.gen(function* played() {
        yield* attempt(`played the host's own ${src}`, () =>
          page.evaluate(
            ([file, quiet, inFrame]) => {
              const ledger = window.account;

              if (ledger === undefined) {
                throw new Error("The page keeps no account of its media (window.account).");
              }

              ledger.foreign(file, quiet, inFrame);
            },
            [src, muted, target] as const,
          ),
        );
        yield* settled;
      }),
    heard: settled,
    inPage: (script) =>
      Effect.andThen(
        attempt(`ran ${script} in the page`, () => page.evaluate(script)),
        painted,
      ),
    mediaControlText: (show, index) =>
      Effect.flatMap(
        attempt(`read the control of Media ${String(index)} in ${show}`, async () =>
          (await mediaControl(show, index).count()) === 1
            ? Option.some((await mediaControl(show, index).textContent()) ?? "")
            : Option.none(),
        ),
        Option.match({
          onNone: () =>
            Effect.fail(
              new DrivingFailure({
                step: `read the control of Media ${String(index)} in ${show}: the page holds none`,
              }),
            ),
          onSome: (text) => Effect.succeed(text),
        }),
      ),
    page,
    painted,
    posted: (show) =>
      Effect.flatMap(
        attempt("read the posted responses", () =>
          page.evaluate((key) => {
            const kept = window.hydrated;

            if (kept === undefined || !Object.hasOwn(kept.posted, key)) {
              throw new Error(`The page keeps no posted responses of the item ${key}.`);
            }

            return kept.posted[key];
          }, show),
        ),
        (read) =>
          Effect.mapError(
            Effect.map(Schema.decodeUnknownEffect(PostedResponses)(read), (responses) =>
              Object.fromEntries(
                Object.entries(responses).map(([identifier, value]) => [
                  identifier,
                  singlesIn(value).map(writeValue).join(", "),
                ]),
              ),
            ),
            (cause) => new HydrationFailure({ cause, step: "read the posted responses" }),
          ),
      ),
    press: (show, name) =>
      pressAt(`${name} in ${show}`, () =>
        sectionAt(show).getByRole("button", { exact: true, name }),
      ),
    pressMedia: (show, index) =>
      pressAt(`the control of Media ${String(index)} in ${show}`, () =>
        sectionAt(show)
          .locator("[data-slot=plate-media]")
          .nth(index)
          .locator("[data-slot=plate-media-controls] button")
          .first(),
      ),
    pressTogether: (targets) =>
      Effect.gen(function* together() {
        yield* painted;

        const pressed = yield* attempt("pressed the controls in one task", () =>
          page.evaluate(
            (all) => {
              const buttons = all.map(([section, label]) =>
                [...document.querySelectorAll<HTMLButtonElement>(`${section} button`)].find(
                  (each) => each.textContent === label,
                ),
              );
              const live = buttons.every((button) => {
                const part = button?.closest(
                  "[data-slot=plate-read-aloud], [data-slot=plate-media]",
                );

                return (
                  button !== undefined &&
                  (part === null ||
                    part?.querySelector("audio[data-plate-voice], video[data-plate-voice]") !==
                      null)
                );
              });

              if (!live) {
                return 0;
              }

              for (const button of buttons) {
                button?.click();
              }

              return buttons.length;
            },
            targets.map(([show, name]) => [sectionOf(show), name] as const),
          ),
        );

        yield* pressed === targets.length
          ? Effect.void
          : Effect.fail(
              new DrivingFailure({
                step: `pressed ${String(pressed)} of ${String(targets.length)} controls in one task`,
              }),
            );
        yield* painted;
      }),
    recordings: hydrated.recordings,
    saw: (label, events, after) =>
      Effect.flatMap(
        attempt(`waited for ${label}'s ${events.join(" or ")}`, () =>
          page.evaluate(
            async ([name, kinds, passed]) => {
              const ledger = window.account;

              if (ledger === undefined) {
                return false;
              }

              const sawIt = async (): Promise<boolean> => {
                if (
                  ledger
                    .seen()
                    .filter((each) => each.label === name)
                    .slice(passed)
                    .some((each) => kinds.includes(each.event))
                ) {
                  return true;
                }

                await ledger.seenNext();

                return await sawIt();
              };

              return await sawIt();
            },
            [label, events, after] as const,
          ),
        ),
        (accounted) =>
          accounted
            ? Effect.void
            : Effect.fail(
                new DrivingFailure({
                  step: `waited for ${label}'s ${events.join(" or ")}: the page keeps no account`,
                }),
              ),
      ),
    scene: (next) =>
      Effect.gen(function* moved() {
        const entries = next.map(entryOf);
        framed = new Set(entries.flatMap(({ frame, key }) => (frame ? [key] : [])));
        yield* attempt("moved to the next scene", () =>
          page.evaluate((scene) => {
            const move = window.hydrated?.scene;

            if (move === undefined) {
              throw new Error("The page keeps no scene to move (window.hydrated.scene).");
            }

            move(scene);
          }, entries),
        );
        yield* Effect.forEach([...framed], (show) =>
          Effect.flatMap(
            attempt(`waited for the frame of ${show} to hold it`, () =>
              page.evaluate(async (key) => {
                const kept = window.hydrated;

                if (kept === undefined) {
                  return false;
                }

                await kept.held(key);

                return true;
              }, show),
            ),
            (held) =>
              held
                ? Effect.void
                : Effect.fail(
                    new DrivingFailure({
                      step: `waited for the frame of ${show} to hold it: the page keeps nothing of its hydration`,
                    }),
                  ),
          ),
        );
        yield* painted;
      }),
    textOf: (show, selector) =>
      Effect.flatMap(
        attempt(`read the text of ${selector} in ${show}`, async () => {
          const found = sectionAt(show).locator(selector).first();

          return (await found.count()) === 0
            ? Option.none()
            : Option.some((await found.textContent()) ?? "");
        }),
        Option.match({
          onNone: () =>
            Effect.fail(
              new DrivingFailure({
                step: `read the text of ${selector} in ${show}: the item holds none`,
              }),
            ),
          onSome: (text) => Effect.succeed(text),
        }),
      ),
    traffic: hydrated.traffic,
  };
};

/**
 * Open the pages of a file's rules: Vite, the pages' server and Chrome, for the scope, and an
 * opener of a page of a scene, under `<StrictMode>` or not, its items built from the page's own
 * recordings.
 */
export const readAloudPages: Effect.Effect<
  (
    build: (recordings: Recordings) => SceneSpec,
    strict: boolean,
  ) => Effect.Effect<Driven, RuleFailure, Scope.Scope>,
  HydrationFailure,
  Scope.Scope
> = scenePages.pipe(
  Effect.map(
    (open) => (build: (recordings: Recordings) => SceneSpec, strict: boolean) =>
      open((recordings) =>
        Effect.gen(function* built() {
          const spec = build(recordings);
          const shows = yield* Effect.forEach(Object.entries(spec.shows), ([key, show]) =>
            answeringOf(show).pipe(Effect.map((answering) => [key, answering] as const)),
          );

          return {
            scene: spec.first.map((key): FirstEntry => ({ hidden: false, key, slot: key })),
            shows: new Map(shows),
            strict,
          };
        }),
      ).pipe(Effect.map(drivenOf)),
  ),
);
