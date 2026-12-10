import { regex } from "arkregex";
import { RuleTester } from "oxlint/plugins-dev";
import noAutoplay from "#tools/no-autoplay.ts";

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
 * The one player, which the rule holds as it holds every module of plate.
 */
const player = "/qti-pie/packages/plate/src/ui/player/player.tsx";

/**
 * What a refused automatic start says.
 */
const starts = regex("starts a media element by itself", "u");

/**
 * A case the rule admits.
 *
 * @param code The file's text.
 * @returns The case.
 */
const valid = (code: string) => ({ code, filename: player });

/**
 * A case the rule refuses once.
 *
 * @param code The file's text.
 * @returns The case.
 */
const invalid = (code: string) => ({ code, errors: [{ message: starts }], filename: player });

/**
 * The rule's cases: an `autoPlay` or `autoplay` JSX attribute, an object's key of either name,
 * bare or as a string, a member of either name read, written or named by a string, and the string
 * `"autoPlay"` as a value, all refused; the XSD's attribute name `autoplay` as a value, another
 * key or member, and other words, all admitted.
 */
const cases: Cases = {
  invalid: [
    invalid(`export const A = () => <audio autoPlay />;`),
    invalid(`export const A = () => <video autoplay="" />;`),
    invalid(
      `import { createElement } from "react"; export const A = () => createElement("audio", { autoPlay: true });`,
    ),
    invalid(`export const props = { "autoplay": true };`),
    invalid(`export const start = (media: { autoplay: boolean }) => { media.autoplay = true; };`),
    invalid(`export const read = (media: { autoPlay: boolean }) => media["autoPlay"];`),
    invalid(`export const names = new Map([["autoplay", "autoPlay"]]);`),
  ],
  valid: [
    valid(`export const attribute = { local: "autoplay", namespace: "" };`),
    valid(`export const props = { controls: true, loop: false, muted: true };`),
    valid(`export const play = (media: { play: () => void }) => media.play();`),
    valid(`export const word = "Autoplay is not allowed.";`),
    valid(`export const A = () => <audio controls />;`),
  ],
};

RuleTester.describe = (_suite, run) => {
  run();
};

RuleTester.it = (_name, run) => {
  run();
};

new RuleTester().run("no-autoplay", noAutoplay, {
  invalid: [...cases.invalid],
  valid: [...cases.valid],
});

console.log(`no-autoplay: ${cases.valid.length + cases.invalid.length} cases agree with the rule`);
