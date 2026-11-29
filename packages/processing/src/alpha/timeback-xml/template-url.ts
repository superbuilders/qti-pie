/**
 * Fallback `template-url`: a response processing that writes no rules of its own and names one of
 * the six published response-processing templates by a spelling QTI 3.0.1 does not give it (a QTI
 * 2 or http URL, a bare name, a doubled prefix) names it by its QTI 3.0.1 URI,
 * `https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/<name>.xml`. TimeBack's old service names
 * a template by the URI's last path segment without `.xml` (beyond-qti-2 0f3d7b96,
 * `templates.ts:47-53`, `standardTemplateName`), so it graded every such spelling with the
 * published template; the core names one only under QTI 3's two prefixes and refuses the rest,
 * `unknown-template`.
 *
 * This is STORE-DECLARE's content rule `template-url` (rules/template-url/rule.ts, sha256
 * 3d8b52f294fe36953bd1482ff17d6659f858e32b91d8714d80399d8e6fd8ff4f) ported byte for byte in its
 * algorithm: the same scan, the same splice, so the item read in memory is the item the rule
 * writes. Only the attribute value between its quotes changes.
 *
 * @module
 */
import { regex } from "arkregex";

/**
 * The QTI 3.0.1 prefix every rewritten template takes.
 */
const canonicalPrefix = "https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/";

/**
 * The two prefixes the core names a published template under.
 */
const qti3Prefixes = [
  canonicalPrefix,
  "https://www.imsglobal.org/question/qti_v3p0/rptemplates/",
] as const;

/**
 * QTI 3.0.1's six published templates.
 */
const published: ReadonlySet<string> = new Set([
  "match_correct",
  "map_response",
  "map_response_point",
  "CC2_match",
  "CC2_match_basic",
  "CC2_map_response",
]);

/**
 * A run of XML white space.
 */
const whiteRun = regex("[\\t\\n\\r ]+", "g");

/**
 * Everything up to a URI's last `/`.
 */
const beforeLastSlash = regex("^.*/");

/**
 * A trailing `.xml`.
 */
const xmlSuffix = regex("\\.xml$");

/**
 * A response processing's start tag's name, any prefix.
 */
const startTag = regex("<((?:[A-Za-z_][\\w.-]*:)?)qti-response-processing(?=[\\s/>])", "g");

/**
 * One attribute, at a position.
 */
const attributeAt = regex("([^\\s=/>]+)\\s*=\\s*(\"([^\"]*)\"|'([^']*)')", "y");

/**
 * White space, at a position.
 */
const spaceAt = regex("\\s*", "y");

/**
 * Whether the core names a published template by a URI (`xs:anyURI` collapses white space).
 *
 * @param raw - The URI as written.
 * @returns Whether it does.
 */
const coreResolves = (raw: string): boolean => {
  const written = raw.replace(whiteRun, " ").trim();
  const prefix = qti3Prefixes.find((each) => written.startsWith(each));
  if (prefix === undefined) {
    return false;
  }

  const file = written.slice(prefix.length);

  return published.has(file.endsWith(".xml") ? file.slice(0, -4) : file);
};

/**
 * The template the old service grades with: the last path segment without `.xml`.
 *
 * @param raw - The URI as written.
 * @returns Its name.
 */
const oldServiceName = (raw: string): string =>
  raw.trim().replace(beforeLastSlash, "").replace(xmlSuffix, "");

/**
 * A start tag's end, whether it closes itself, and its `template` value's span.
 */
interface StartTag {
  readonly end: number;
  readonly selfClosing: boolean;
  readonly template:
    | { readonly end: number; readonly start: number; readonly value: string }
    | undefined;
}

/**
 * Read a start tag's attributes from a position, as the rule reads them.
 *
 * @param xml - The document.
 * @param from - Where its attributes begin.
 * @returns The start tag, or `undefined` where it does not read.
 */
const scanStartTag = (xml: string, from: number): StartTag | undefined => {
  let at = from;
  let template: StartTag["template"];
  while (at <= xml.length) {
    spaceAt.lastIndex = at;
    spaceAt.exec(xml);
    at = spaceAt.lastIndex;
    if (xml.startsWith("/>", at)) {
      return { end: at + 2, selfClosing: true, template };
    }

    if (xml[at] === ">") {
      return { end: at + 1, selfClosing: false, template };
    }

    attributeAt.lastIndex = at;
    const match = attributeAt.exec(xml);
    if (match === null) {
      return undefined;
    }

    if (match[1] === "template") {
      const value = match[3] ?? match[4] ?? "";
      const start = match.index + match[0].length - 1 - value.length;
      template = { end: start + value.length, start, value };
    }

    at = attributeAt.lastIndex;
  }

  return undefined;
};

/**
 * Skip a comment, processing instruction or CDATA section at a position.
 *
 * @param xml - The document.
 * @param at - The `<` that opens it.
 * @returns Where it ends, `undefined` where it does not close, or `-1` where none opens there.
 */
const skipMarkup = (xml: string, at: number): number | undefined => {
  const kinds = [
    ["<!--", "-->"],
    ["<?", "?>"],
    ["<![CDATA[", "]]>"],
  ] as const;
  const kind = kinds.find(([open]) => xml.startsWith(open, at));
  if (kind === undefined) {
    return -1;
  }

  const end = xml.indexOf(kind[1], at + kind[0].length);

  return end === -1 ? undefined : end + kind[1].length;
};

/**
 * Whether the content from a position to the processing's end tag holds an element.
 *
 * @param xml - The document.
 * @param from - Where its content begins.
 * @param prefix - The processing's prefix.
 * @returns Whether it does, `undefined` where the content does not read.
 */
const hasChildElement = (xml: string, from: number, prefix: string): boolean | undefined => {
  const close = `</${prefix}qti-response-processing`;
  let at = from;
  while (at <= xml.length) {
    const lt = xml.indexOf("<", at);
    if (lt === -1) {
      return undefined;
    }

    if (xml.startsWith(close, lt)) {
      return false;
    }

    const skipped = skipMarkup(xml, lt);
    if (skipped === undefined) {
      return undefined;
    }

    if (skipped === -1) {
      return true;
    }

    at = skipped;
  }

  return undefined;
};

/**
 * The item with every misspelled published template named by its QTI 3.0.1 URI, or `undefined`
 * where it names none.
 *
 * @param xml - The item's XML.
 * @returns The rewritten XML, or `undefined` for no change.
 */
export const templateUrl = (xml: string): string | undefined => {
  const edits: { readonly end: number; readonly start: number; readonly text: string }[] = [];
  for (const match of xml.matchAll(startTag)) {
    const tag = scanStartTag(xml, match.index + match[0].length);
    const name = tag?.template === undefined ? undefined : oldServiceName(tag.template.value);
    if (
      tag?.template !== undefined &&
      name !== undefined &&
      !coreResolves(tag.template.value) &&
      published.has(name) &&
      (tag.selfClosing || hasChildElement(xml, tag.end, match[1] ?? "") === false)
    ) {
      edits.push({
        end: tag.template.end,
        start: tag.template.start,
        text: `${canonicalPrefix}${name}.xml`,
      });
    }
  }

  if (edits.length === 0) {
    return undefined;
  }

  let out = "";
  let at = 0;
  for (const edit of edits) {
    out += xml.slice(at, edit.start) + edit.text;
    at = edit.end;
  }

  return out + xml.slice(at);
};
