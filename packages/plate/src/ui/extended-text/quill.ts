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
import { indentLevels } from "#plate/rich-text/xhtml.ts";

const { Attributor } = Quill.import("parchment");
const indent = Quill.import("formats/indent");

if (indent instanceof Attributor) {
  indent.whitelist = indentLevels.filter((level) => level > 0).map(String);
}

/**
 * Quill's editor class, its indent set for the page.
 */
export const Editor: typeof Quill = Quill;
