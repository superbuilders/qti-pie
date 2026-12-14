import { regex } from "arkregex";
import { RuleTester } from "oxlint/plugins-dev";
import onePlayer from "#tools/one-player.ts";

/**
 * The cases a rule tester runs, by what its `run` takes.
 */
type TestCases = Parameters<RuleTester["run"]>[2];

/**
 * The rule's cases, kept read-only: the tester is handed copies of the lists.
 */
interface Cases {
  readonly invalid: readonly TestCases["invalid"][number][];
  readonly valid: readonly TestCases["valid"][number][];
}

/**
 * A file of plate's UI, which plays no sound of its own.
 */
const island = "/qti-pie/packages/plate/src/ui/choice/choice.tsx";

/**
 * What a refused sounding global says.
 */
const sounding = regex("makes a sound outside the one player", "u");

/**
 * What a refused media element says.
 */
const element = regex("is a media element of its own", "u");

/**
 * A case the rule admits.
 *
 * @param code The file's text.
 * @returns The case.
 */
const valid = (code: string) => ({ code, filename: island });

/**
 * A case the rule refuses once.
 *
 * @param message What the one report says.
 * @param code The file's text.
 * @returns The case.
 */
const invalid = (message: RegExp, code: string) => ({
  code,
  errors: [{ message }],
  filename: island,
});

/**
 * The rule's cases: each sounding global named bare, made, called, typed or read through `window`,
 * `self` or `globalThis` by name or by string, an `<audio>` or `<video>` in JSX, and one made by
 * `createElement`, bare or as a member, all refused; the same words as a property, a key, a
 * member of another object, a string, another element and another tag made, all admitted.
 */
const cases: Cases = {
  invalid: [
    invalid(sounding, `export const play = () => new Audio("a.webm").play();`),
    invalid(sounding, `export const graph = () => new AudioContext();`),
    invalid(
      sounding,
      `export const say = (u: SpeechSynthesisUtterance) => speechSynthesis.speak(u);`,
    ),
    invalid(sounding, `export const is = (node: Element) => node instanceof HTMLAudioElement;`),
    invalid(sounding, `export const ref = (node: HTMLAudioElement | null) => node;`),
    invalid(sounding, `export const voice = () => window.speechSynthesis;`),
    invalid(sounding, `export const voice = () => globalThis.speechSynthesis;`),
    invalid(sounding, `export const make = () => new self.Audio();`),
    invalid(sounding, `export const make = () => new window["AudioContext"]();`),
    invalid(element, `export const A = () => <audio src="a.webm" />;`),
    invalid(element, `export const A = () => <video controls />;`),
    invalid(
      element,
      `import { createElement } from "react"; export const A = () => createElement("audio");`,
    ),
    invalid(element, `export const make = () => document.createElement("video");`),
  ],
  valid: [
    valid(`export const props = { Audio: 1, speechSynthesis: 2 };`),
    valid(`export const read = (o: { readonly Audio: number }) => o.Audio;`),
    valid(`export const read = (o: { speechSynthesis: number }) => o.speechSynthesis;`),
    valid(`export class Voice { speechSynthesis = 0; Audio() { return 1; } }`),
    valid(`export const word = "Audio and speechSynthesis";`),
    valid(`export const A = () => <div data-slot="plate-media-player" />;`),
    valid(`export const make = () => document.createElement("iframe");`),
    valid(`export const A = () => <Audiobook />;`),
  ],
};

RuleTester.describe = (_suite, run) => {
  run();
};

RuleTester.it = (_name, run) => {
  run();
};

new RuleTester().run("one-player", onePlayer, {
  invalid: [...cases.invalid],
  valid: [...cases.valid],
});

console.log(`one-player: ${cases.valid.length + cases.invalid.length} cases agree with the rule`);
