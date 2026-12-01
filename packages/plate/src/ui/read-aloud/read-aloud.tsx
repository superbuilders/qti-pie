"use client";

/**
 * Read-aloud's client island: the control that plays a `spoken` catalog card's recording to a
 * candidate whose supports enable the spoken support (`Supports.readAloud` in
 * `@qti-pie/afa-pnp/supports.ts`), beside the part of the item the card's catalog is referenced
 * from.
 *
 * QTI stores read-aloud as dormant catalog content: "A catalog holds support-specific dormant
 * content that can be made active (a part of the perceivable content presented to the candidate)
 * based on the candidate's PNP information (or an assessment program's settings)" (information
 * model §5.28), and a pre-recorded reading is a `spoken` card's entry whose `qti-file-href`s are
 * the sound files, "the audio as an alternative to the written text provided in the default
 * content" (implementation guide §5.2.8.3). The server shell resolves the card under the
 * candidate's supports and hands this island the chosen entry's audio files
 * (`readAloudOf` in `#plate/ui/item/contents/catalog.tsx`).
 *
 * - **The recording.** An `audio` element with no controls, which a browser does not draw, holds one
 *   `source` per audio file, in document order, each with its `mime-type` as `type`, so the browser
 *   plays the first format it can (HTML's source selection) and plate picks none. It loads nothing
 *   until it is played (`preload="none"`). A control is its recording's: another recording is
 *   another control, whose `audio` is a new element ({@link ReadAloud}), since a `source` whose
 *   `src` changes loads nothing in the element that holds it.
 * - **The control.** UI SDK's Toggle: a native button, so Tab reaches it and Enter or Space press it
 *   (WCAG 2.1.1). Its name, the label the server gives, says what it reads and stays the same while
 *   its pressed state, `aria-pressed`, says whether it plays (WCAG 4.1.2), as UI SDK asks of a
 *   toggle. Every press is reported as one press, and the session says what it does: it plays the
 *   recording from its start, or, while the session plays it, stops it and goes back to the start,
 *   whether or not it has begun to sound.
 * - **The item's session.** What plays is the item's read-aloud session's to say
 *   (`#plate/ui/read-aloud/session.tsx`), which every control of the item mounts in: a press plays
 *   the control's own part alone and stops any other of the item's controls playing, and nothing
 *   plays after it. The control shows the session's state, never its own: pressed from the press
 *   that plays it until its recording ends, stops or cannot play, so a control hidden and shown
 *   again, or remounted, never shows a recording that does not play.
 * - **The notice.** A press that cannot play is told so, at the control that failed, in
 *   `plate-read-aloud-notice`, an assertive live region (WCAG 4.1.3) that stays in the page empty,
 *   so the words it then says are read; the next press takes them down. It cannot play where every
 *   `source` fails, where `play()` is refused but with an `AbortError`, or where a `MediaError` but
 *   `MEDIA_ERR_ABORTED` reaches the recording: both of those follow a stop the page made.
 * - **One voice.** The recording joins the page's one voice (`#plate/ui/voice.ts`) while the control
 *   is mounted: a press takes the voice as it plays, which pauses any other recording or media of
 *   the page that sounds and is heard, another item's read-aloud, a Media interaction's or a host's
 *   own, in the press's own task, whenever it began; and any other media of the page that starts to
 *   play and is heard pauses this one, but a Media's play refused past its limit.
 * - **Stopping.** The recording stops when the page is hidden, as when the candidate switches tab,
 *   and when React unmounts or hides the island, as when the candidate goes on to another item, so
 *   nothing reads on where the candidate cannot see what it reads.
 *
 * The parts: `plate-read-aloud`, a `span`, with `data-playing` while the session plays it, holding
 * UI SDK's `toggle`, the `audio` and `plate-read-aloud-notice`, a `span` holding the notice's title
 * in a `strong` and its description while it is told. A `span` is phrasing content, so it stands
 * wherever the shell places it. No `class` and no `style`: the item's stylesheet styles the slots
 * and their state.
 *
 * @module
 */
import { Toggle } from "@ui-sdk/react/toggle";
import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import type { Shown } from "#plate/read-aloud/session.ts";
import { flag } from "#plate/ui/attributes.ts";
import { useReadAloudItem } from "#plate/ui/read-aloud/session.tsx";
import type { ReadAloudPort } from "#plate/ui/read-aloud/session.tsx";
import { joinVoice, speak } from "#plate/ui/voice.ts";

/**
 * One recording file as the island plays it: its address in the configuration's `assets`, and its
 * `mime-type` as the card's `qti-file-href` writes it.
 */
export interface ReadAloudSource {
  readonly src: string;
  readonly type: string;
}

/**
 * What the server gives a read-aloud island, every member serializable: the control's name, from
 * plate's message catalog, which says what it reads, and the recording's files in document order,
 * one or more.
 */
export interface ReadAloudProps {
  readonly label: string;
  readonly sources: readonly [ReadAloudSource, ...ReadAloudSource[]];
}

/**
 * Stop a recording and take it back to its start, so the next press reads it from the beginning.
 *
 * @param element The recording.
 */
const stop = (element: HTMLAudioElement): void => {
  element.pause();
  element.currentTime = 0;
};

/**
 * Play a recording from its start, loading it again where it holds nothing it can play: once every
 * `source` has failed, the element waits for a new one (its `networkState` is `NETWORK_NO_SOURCE`),
 * and once a `MediaError` has reached it, it keeps that error; in neither does `play()` try the
 * sources again, so a press that tries again would hear nothing and be told nothing. A module
 * function, not the press handler's own lines: the React Compiler refuses a component that writes
 * to the recording after its effect has read it.
 *
 * @param element The recording.
 * @returns The promise `play()` gives.
 * @see https://html.spec.whatwg.org/multipage/media.html#concept-media-load-algorithm
 */
const play = (element: HTMLAudioElement): Promise<void> => {
  if (element.error !== null || element.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
    element.load();
  }

  element.currentTime = 0;

  return element.play();
};

/**
 * Report a recording's `error` event as the refusal it is: a `MediaError` at the `audio` itself,
 * or, at its last `source`, every source failed, since the browser tries them in order and fires
 * `error` at each one that fails. An `error` at any other `source` leaves the next to try.
 *
 * @param event The `error` event, heard as it is captured on the way to its target.
 * @param element The recording.
 * @param port The control's port.
 * @see https://html.spec.whatwg.org/multipage/media.html#concept-media-load-algorithm
 */
const reportError = (event: Event, element: HTMLAudioElement, port: ReadAloudPort): void => {
  if (event.target === element && element.error !== null) {
    port.refused({ code: element.error.code, kind: "media-error" });
  } else if (event.target === element.lastElementChild) {
    port.refused({ kind: "no-source" });
  }
};

/**
 * What a control shows before the page runs, as the server renders it and React hydrates it: no
 * session has played it.
 *
 * @returns `resting`.
 */
const resting = (): Shown => "resting";

/**
 * Render the control of one recording: the island proper, whose `audio`, mounted once, holds that
 * recording alone.
 *
 * A recording that plays to its end fires `pause` before `ended`, and one stopped otherwise fires
 * `pause` alone; a `pause` that a press to play again overtook finds the recording playing, and is
 * no stop.
 *
 * @param props The control's name and the recording's files ({@link ReadAloudProps}).
 * @returns The `plate-read-aloud` part.
 * @throws {ReadAloudOutsideItem} When it is rendered outside its item's `<ReadAloudItem>`.
 */
const RecordingControl = ({ label, sources }: ReadAloudProps) => {
  const { failed, mount, shown, subscribe } = useReadAloudItem();
  const control = useId();
  const audio = useRef<HTMLAudioElement>(null);
  const port = useRef<ReadAloudPort>(undefined);
  const showing = useSyncExternalStore(subscribe, () => shown(control), resting);
  const playing = showing === "playing";

  useEffect((): (() => void) | undefined => {
    const element = audio.current ?? undefined;
    if (element === undefined) {
      return undefined;
    }

    const leave = joinVoice(element);
    const reported = mount(control, {
      play: () => {
        speak(element);

        return play(element);
      },
      stop: () => {
        stop(element);
      },
    });
    const listeners = new AbortController();
    const { signal } = listeners;

    element.addEventListener(
      "pause",
      () => {
        if (element.paused) {
          reported.stopped();
        }
      },
      { signal },
    );
    element.addEventListener(
      "error",
      (event) => {
        reportError(event, element, reported);
      },
      { capture: true, signal },
    );
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "hidden") {
          stop(element);
        }
      },
      { signal },
    );
    port.current = reported;

    return () => {
      listeners.abort();
      stop(element);
      reported.unmount();
      leave();
      port.current = undefined;
    };
  }, [control, mount]);

  return (
    <span data-playing={flag(playing)} data-slot="plate-read-aloud">
      <Toggle
        pressed={playing}
        onPressedChange={(_next, details) => {
          details.cancel();
          port.current?.press();
        }}
      >
        {label}
      </Toggle>
      <audio preload="none" ref={audio}>
        {sources.map((source, index) => (
          <source key={index} src={source.src} type={source.type} />
        ))}
      </audio>
      <span data-slot="plate-read-aloud-notice" role="alert">
        {showing === "told" ? (
          <>
            <strong>{failed.title}</strong> {failed.description}
          </>
        ) : null}
      </span>
    </span>
  );
};

/**
 * Render the control that reads one part of the item aloud from its recording, keyed by the
 * recording's files, so a recording other than the one rendered there before is another control,
 * with an `audio` of its own: the one before it unmounts, which stops it, as a host that keeps one
 * item instance across items would otherwise leave the left item's recording in the element.
 *
 * @param props The control's name and the recording's files ({@link ReadAloudProps}).
 * @returns The `plate-read-aloud` part.
 * @throws {ReadAloudOutsideItem} When it is rendered outside its item's `<ReadAloudItem>`.
 */
export const ReadAloud = (props: ReadAloudProps) => (
  <RecordingControl key={JSON.stringify(props.sources)} {...props} />
);
