/**
 * "MathML cn form" as the database derives it (spec reading `mathml-validity`, MathML 3 §4.2.1):
 * each `m:cn` whose `type` {@link CnType} lists (`real` where it writes none) holds as many parts as
 * its type lists, one more than its `m:sep` children whatever each holds ({@link CnCount}); and
 * each part of the content of one whose `base` is a radix from 2 to 36 (10 where it writes none),
 * between its `m:sep` children ({@link CnPartText}), matches its form in its base once collapsed
 * (§2.1.7). A `cn` whose content holds an element other than `m:sep`, or an entity reference, has
 * its parts counted but not read: its content is not a number's.
 *
 * A part's text is cut from the running texts the tree folds over the `cn`'s children
 * (`Node.charsWas`, `charsAfter` and `stringValue`, `m:cn` among `copiedTextKinds`): the text
 * before the first `m:sep`, between two of them, or after the last, each the rest of one running
 * text past another (`r.rest`), so no row restates it.
 */
import * as g from "@bjornpagen/grizzle";
import { nonElementKinds } from "#pantry/grammar/kinds.ts";
import {
  CnBase,
  CnBaseSpelling,
  CnForm,
  CnParts,
  CnPattern,
  CnType,
  CnTypeLexical,
} from "#pantry/grammar/install.ts";
import { Attribute } from "#pantry/qti/attributes.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { matchedTextBytes } from "#pantry/qti/limits.ts";
import { CnPartIndex } from "#pantry/qti/mathml-cn.ts";
import { matched, unmatched } from "#pantry/qti/names.ts";
import { Node } from "#pantry/qti/node.ts";

/**
 * The children of an `m:cn` that make its content no number's, by the `cn`'s place: an element
 * other than `m:sep`, or an entity reference.
 */
const cnBlockers = g.query(QtiBase).rule((r) => {
  const { kind, package: pkg, parent, path } = g.v(Node, "child");

  return r
    .match(Node, { kind, package: pkg, parent, path })
    .match(Node, { kind: "m:cn", package: pkg, path, start: parent })
    .where(
      g.Logic.or([
        g.Logic.eq(kind, "entityRef"),
        g.Logic.and([g.Logic.not(g.Logic.in(kind, nonElementKinds)), g.Logic.ne(kind, "m:sep")]),
      ]),
    )
    .find({ package: pkg, path, start: parent });
});

/**
 * The type each `m:cn` is counted under, by its node's place, where its `type` {@link CnType}
 * lists one (MathML 3 §4.2.1): `real` where it writes none ("If the type attribute is omitted, it
 * defaults to real"), and else the type its `type` spells once collapsed (§2.1.7), read by a join
 * to {@link CnTypeLexical} (C17). A `cn` of another `type` is text, and has none.
 */
const cnTypes = g
  .query(QtiBase)
  .rule((r) => {
    const { package: pkg, path, start } = g.v(Node, "cn");

    return r
      .match(Node, { kind: "m:cn", package: pkg, path, start })
      .where(r.not(Attribute, { name: "type", package: pkg, path, start }))
      .find({ package: pkg, path, start, type: CnType.handle("real") });
  })
  .rule((r) => {
    const { lexical, package: pkg, path, start } = g.v(Attribute, "type");
    const { code, lexical: name } = g.v(CnTypeLexical, "spelled");

    return r
      .match(Attribute, { kind: "m:cn", lexical, name: "type", package: pkg, path, start })
      .match(CnTypeLexical, { code, lexical: name })
      .where(r.eq(name, g.Text.collapse(lexical)))
      .find({ package: pkg, path, start, type: code });
  });

/**
 * Where each part of an `m:cn`'s content opens, by the `cn`'s place and `at`, the start of what
 * opens it: the `cn` itself for its first part, and each of its `m:sep` children for the part after
 * it (MathML 3 §4.2.1, "the parts are separated by sep elements"), so a `cn` of n separators has
 * n + 1 parts, whatever each holds.
 */
const cnParts = g
  .query(QtiBase)
  .rule((r) => {
    const { package: pkg, path, start } = g.v(Node, "cn");

    return r
      .match(Node, { kind: "m:cn", package: pkg, path, start })
      .find({ at: start, cn: start, package: pkg, path });
  })
  .rule((r) => {
    const { package: pkg, parent, path, start } = g.v(Node, "separator");

    return r
      .match(Node, { kind: "m:sep", package: pkg, parent, path, start })
      .find({ at: start, cn: parent, package: pkg, path });
  });

/**
 * Each `m:cn` whose `type` {@link CnType} lists, by its node's place, whatever its `base` and
 * whatever its parts hold: `type`, the one it is counted under ({@link cnTypes}), and `parts`, the
 * count of its parts ({@link cnParts}). No row copies either (C18): the database reads both where
 * the tree states them, and "MathML cn form" holds the count to its type's.
 */
export const CnCount = g.derived(
  "CnCount",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, type } = g.v(cnTypes, "cn");
    const { at } = g.v(cnParts, "part");

    return r
      .match(cnTypes, { package: pkg, path, start, type })
      .match(cnParts, { at, cn: start, package: pkg, path })
      .find({ package: pkg, parts: r.count(), path, start, type });
  }),
);

/**
 * Each `m:cn` beside the radix it is judged under: 10 where it writes no `base`, else the radix
 * from 2 to 36 its `base` spells, digits alone with whitespace around ({@link CnBaseSpelling}); one
 * whose `base` spells none is not judged, its digits application specific.
 */
const cnBases = g
  .query(QtiBase)
  .rule((r) => {
    const { package: pkg, path, start } = g.v(Node, "cn");

    return r
      .match(Node, { kind: "m:cn", package: pkg, path, start })
      .where(r.not(Attribute, { name: "base", package: pkg, path, start }))
      .find({ base: CnBase.handle("10"), package: pkg, path, start });
  })
  .rule((r) => {
    const { lexical, package: pkg, path, start } = g.v(Attribute, "base");
    const { base } = g.v(CnBaseSpelling, "spelled");

    return r
      .match(Attribute, { kind: "m:cn", lexical, name: "base", package: pkg, path, start })
      .match(CnBaseSpelling, { base })
      .where(
        g.Logic.when(
          g.Num.within(g.Text.octetLength(lexical), 0, matchedTextBytes),
          () =>
            g.Logic.cond(
              g.Text.matches(lexical, CnBaseSpelling.at("pattern", base)),
              matched,
              unmatched,
            ),
          unmatched,
        ),
      )
      .find({ base, package: pkg, path, start });
  });

/**
 * Each judged `m:cn`, by its place: its type and base, its count of `m:sep` children
 * (`elementChildren`, since it holds no other element) and its string value.
 */
const judgedCns = g.query(QtiBase).rule((r) => {
  const { elementChildren, package: pkg, path, start, stringValue } = g.v(Node, "cn");
  const { type } = g.v(cnTypes, "type");
  const { base } = g.v(cnBases, "base");

  return r
    .match(Node, { elementChildren, kind: "m:cn", package: pkg, path, start, stringValue })
    .match(cnTypes, { package: pkg, path, start, type })
    .match(cnBases, { base, package: pkg, path, start })
    .where(r.not(cnBlockers, { package: pkg, path, start }))
    .find({ base, package: pkg, path, seps: elementChildren, start, stringValue, type });
});

/**
 * Each part of a judged `cn`'s content by its index from 0, the number of `m:sep` children before
 * it, with its text: the whole string value of a `cn` with no `m:sep`; else the running text before
 * the first `m:sep`, the rest of the running text before each later one past the one through the
 * one before, and the rest of the string value past the running text through the last.
 */
const cnPieces = g
  .query(QtiBase)
  .rule((r) => {
    const { package: pkg, path, start, stringValue } = g.v(judgedCns, "cn");

    return r
      .match(judgedCns, { package: pkg, path, seps: 0n, start, stringValue })
      .find({ index: 0n, package: pkg, path, start, text: stringValue });
  })
  .rule((r) => {
    const { package: pkg, path, start } = g.v(judgedCns, "cn");
    const { charsWas } = g.v(Node, "sep");

    return r
      .match(judgedCns, { package: pkg, path, start })
      .match(Node, { charsWas, elements: 1n, kind: "m:sep", package: pkg, parent: start, path })
      .find({ index: 0n, package: pkg, path, start, text: charsWas });
  })
  .rule((r) => {
    const { package: pkg, path, start } = g.v(judgedCns, "cn");
    const { charsAfter, elements: index } = g.v(Node, "before");
    const { charsWas } = g.v(Node, "after");
    const { rest } = g.v(r.rest(charsWas, charsAfter), "part");

    return r
      .match(judgedCns, { package: pkg, path, start })
      .match(Node, {
        charsAfter,
        elements: index,
        kind: "m:sep",
        package: pkg,
        parent: start,
        path,
      })
      .match(Node, {
        charsWas,
        elementsWas: index,
        kind: "m:sep",
        package: pkg,
        parent: start,
        path,
      })
      .match(r.rest(charsWas, charsAfter), { rest })
      .find({ index, package: pkg, path, start, text: rest });
  })
  .rule((r) => {
    const { package: pkg, path, seps, start, stringValue } = g.v(judgedCns, "cn");
    const { charsAfter } = g.v(Node, "last");
    const { rest } = g.v(r.rest(stringValue, charsAfter), "part");

    return r
      .match(judgedCns, { package: pkg, path, seps, start, stringValue })
      .where(r.gt(seps, 0n))
      .match(Node, { charsAfter, elements: seps, kind: "m:sep", package: pkg, parent: start, path })
      .match(r.rest(stringValue, charsAfter), { rest })
      .find({ index: seps, package: pkg, path, start, text: rest });
  });

/**
 * Each part of a judged `cn`'s content at a place its type lists ({@link CnPartIndex},
 * {@link CnForm}), beside its `cn`'s type and base, the form its type gives the place and its text
 * collapsed. A part at a place its type does not list has no form; {@link CnCount}'s count refuses
 * its `cn`.
 */
const cnPartTexts = g.query(QtiBase).rule((r) => {
  const { base, package: pkg, path, start, type } = g.v(judgedCns, "cn");
  const { index, text } = g.v(cnPieces, "piece");
  const { part } = g.v(CnPartIndex, "place");
  const { form } = g.v(CnForm, "form");

  return r
    .match(judgedCns, { base, package: pkg, path, start, type })
    .match(cnPieces, { index, package: pkg, path, start, text })
    .match(CnPartIndex, { index, part })
    .match(CnForm, { form, part, type })
    .find({ base, form, package: pkg, part, path, start, text: g.Text.collapse(text), type });
});

/**
 * {@link cnPartTexts} as a relation of `Qti`, which "MathML cn form" judges.
 */
export const CnPartText = g.derived("CnPartText", cnPartTexts);

/**
 * The derived relations of "MathML cn form", each carrying its own name.
 */
export const mathmlCnRelations = [CnCount, CnPartText] as const;

/**
 * "MathML cn form": each `cn`'s part count the one its type lists ({@link CnParts}), so a `cn` with
 * more or fewer parts than its type lists is refused; and each part's text of a judged `cn` matches
 * its form's pattern in its base ({@link CnPattern}).
 */
export const mathmlCnLawsByName = {
  "MathML cn form": declared("MathML cn form", [
    g.contained(g.on(CnCount, "type", "parts"), g.on(CnParts, "type", "parts")),
    g.check("MathML_cn_form", CnPartText, (p) =>
      g.Text.matches(p.text, CnPattern.at("pattern", p.form, p.base)),
    ),
  ]),
} as const;
