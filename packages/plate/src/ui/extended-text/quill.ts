/**
 * Quill as the page's rich-text essays use it, loaded with the first essay's editor
 * (`#plate/ui/extended-text/rich-text.tsx`) and evaluated once for the page, as every module is:
 * Quill's indent is one attributor for every editor of the page, so its depth is set here, as the
 * module loads, never at an editor's mount. plate's editors are the page's, and indent 5 deep at
 * most, the shared vocabulary's deepest start margin, where Quill's own goes 8 deep.
 *
 * @module
 */
import Quill from "quill";
import Keyboard from "quill/modules/keyboard.js";
import { indentLevels } from "#plate/rich-text/xhtml.ts";

const { Attributor } = Quill.import("parchment");
const indent = Quill.import("formats/indent");

if (indent instanceof Attributor) {
  indent.whitelist = indentLevels.filter((level) => level > 0).map(String);
}

/**
 * A keyboard binding that hands Tab back to the browser: its handler returns `true`, which Quill's
 * keyboard reads as "not handled", so it calls no `preventDefault` and focus moves on.
 */
interface TabPasses {
  readonly handler: () => boolean;
  readonly key: "Tab";
}

/**
 * Every binding of Quill's keyboard defaults that Tab fires, each by its name, replaced by one that
 * hands Tab back to the browser, so Tab and Shift+Tab move focus out of an essay whatever its
 * editor holds (WCAG 2.1.2, No Keyboard Trap). Read from Quill's own defaults as the module loads,
 * so a Tab binding a later Quill adds is passed too. Indent and outdent stay on the toolbar's
 * buttons.
 *
 * @constraint Quill 2 binds Tab in its defaults as `indent`, `outdent`, `remove tab`, `tab`,
 *   `table tab`, `indent code-block` and `outdent code-block`; its keyboard prevents the key's
 *   default when any matching binding's handler returns anything but `true`. Quill merges a
 *   module's options into its defaults deeply, so a binding given under a default's name keeps the
 *   default's other fields, its `format` and `shiftKey` among them, and takes this handler.
 * @see https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html
 */
export const tabBindings: Readonly<Record<string, TabPasses>> = Object.fromEntries(
  Object.entries(Keyboard.DEFAULTS.bindings).flatMap(([name, binding]) =>
    typeof binding === "object" && binding.key === "Tab"
      ? [[name, { handler: () => true, key: "Tab" } satisfies TabPasses]]
      : [],
  ),
);

/**
 * Quill's editor class, its indent set for the page.
 */
export const Editor: typeof Quill = Quill;
