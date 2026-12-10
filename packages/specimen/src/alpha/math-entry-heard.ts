/**
 * The math entry page's first module (`#specimen/alpha/math-entry.ts`), run before MathLive loads:
 * it counts what MathLive says and sounds in place of saying or sounding it ({@link counted}), then
 * takes MathLive's static elements first and silent as plate takes them (plate's `silenceStatics`).
 *
 * A browser module: the page loads it, its types stripped (`#specimen/alpha/served.ts`), before its
 * own module (`#specimen/alpha/math-entry-page.ts`), which loads MathLive. Node never imports it.
 *
 * @module
 */
import { silenceStatics } from "@qti-pie/plate/alpha/math-entry/statics";

/**
 * What MathLive asks Polly to say, of which the page's stand-in reads nothing.
 */
interface PollyRequest {
  readonly OutputFormat: string;
  readonly Text: string;
}

/**
 * How Polly answers a request: with no error, and the audio, or the speech marks, it made.
 */
type PollyAnswer = (error: null, data: { readonly AudioStream: Uint8Array }) => void;

/**
 * Count, in the page, what MathLive says and sounds, before MathLive loads, in place of saying or
 * sounding it: each call of `speechSynthesis.speak`; and each sound, an audio element played, an
 * audio context made, which MathLive makes to play its clicks, or a buffer of one started. The page
 * also holds a stand-in for Amazon's SDK, whose Polly answers every request at once with two bytes,
 * so a page that names Polly as its speech engine plays what MathLive asks it to say, as a host
 * that loads the SDK would; and it records every custom element name defined or asked for from
 * then on (`registered`), MathLive's static elements among them, which ME7 presses.
 */
const counted = (): void => {
  const heard = { sounds: 0, speech: 0 };
  const Context = window.AudioContext;
  const registered = new Set<string>();
  const define = customElements.define.bind(customElements);
  const get = customElements.get.bind(customElements);

  window.heard = heard;
  window.registered = registered;
  customElements.define = (name, constructor, options) => {
    registered.add(name);
    define(name, constructor, options);
  };
  customElements.get = (name) => {
    registered.add(name);

    return get(name);
  };
  window.speechSynthesis.speak = () => {
    heard.speech += 1;
  };
  HTMLAudioElement.prototype.play = () => {
    heard.sounds += 1;

    return Promise.resolve();
  };
  AudioBufferSourceNode.prototype.start = () => {
    heard.sounds += 1;
  };
  window.AudioContext = class extends Context {
    constructor() {
      super();
      heard.sounds += 1;
    }
  };
  const said = new TextEncoder().encode("{}");
  const synthesizeSpeech = (_request: PollyRequest, answer: PollyAnswer): void => {
    answer(null, { AudioStream: said });
  };

  window.AWS = {
    Polly: class {
      readonly synthesizeSpeech = synthesizeSpeech;
    },
  };
};

counted();
silenceStatics(customElements);

const pageSetUp = Promise.withResolvers<unknown>();

window.fieldReady = pageSetUp.promise;
window.pageSetUp = pageSetUp.resolve;

declare global {
  interface Window {
    /**
     * Resolves once the page's module has set MathLive up and given `placeField`, and MathLive has
     * defined `math-field`: made here, the page's first script, so a wait on it never meets a page
     * whose module has not yet run.
     */
    fieldReady: Promise<unknown>;
    /**
     * Resolve {@link Window.fieldReady}, as the page's module does once it has set the page up.
     */
    pageSetUp: (ready: Promise<unknown>) => void;
    /**
     * Amazon's SDK, the page's stand-in for it ({@link counted}).
     */
    AWS: {
      readonly Polly: new () => {
        readonly synthesizeSpeech: (request: PollyRequest, answer: PollyAnswer) => void;
      };
    };
    /**
     * What the page's field has said and sounded since the count was last set to nothing
     * ({@link counted}).
     */
    heard: { sounds: number; speech: number };
    /**
     * Every custom element name defined or asked for since the count began ({@link counted}).
     */
    registered: Set<string>;
  }
}
