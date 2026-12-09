/**
 * The parse proof of a list the import writes in pieces (spec reading `file-references`): a
 * `srcset`, which the host splits into its image candidates (`srcsetCandidatesOf` of
 * `#pantry/import/pieces.ts`). Each piece is a member row of an ordered family of its owner, in the
 * form's order. The members' `piece`s concatenate, by grizzle's `Monoid.concat` fold, to the
 * owner's `tokenText`, and the owner's own law holds that text to its form. So a wrong split is
 * refused, never stored. The running texts and the end are of any length, so each rides the
 * family's axes by its SHA-256 digest, a generated field beside it ({@link piecesDigests},
 * {@link tokenTextDigest}).
 *
 * A whitespace-separated list stores no pieces: its tokens are grizzle's whitespace list split of
 * the form in a query (`r.tokens`; `Idref` and `TextIdref` of `#pantry/qti/names.ts`,
 * `ToleranceToken` of `#pantry/qti/overlay-queries/expression.ts`), true by definition.
 *
 * {@link tokenList} states one family, its fold and its member check for a list whose owner is keyed
 * by its element, `(package, path, start)`.
 */
import * as g from "@bjornpagen/grizzle";
import { EntryPath, PackageName } from "#pantry/qti/limits.ts";
import { anyText, natural } from "#pantry/grammar/install.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * XML whitespace `S`, possibly none. A lexical form holds it around its value: every lead and
 * trail of the schema is this one type (a reference's, `#pantry/qti/package.ts`).
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-S | XML 1.0, S}
 */
export const Space = g.law(entryOf("E1 derived"), g.str.regex("^[\\t\\n\\r ]*$"));

/**
 * {@link Space}'s language as a pattern a law matches a text against: XML whitespace `S`,
 * possibly none.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-S | XML 1.0, S}
 */
export const spacePattern = g.Text.pattern("^[\\t\\n\\r ]*$");

/**
 * A list piece's own fields, beside its owner's key: `at`, its drawn place, and `piecesWas` and
 * `piecesAfter`, the concatenation before and after it. The running values are of any length: they
 * ride the family's predecessor and last axes by their digests ({@link piecesDigests}), so no list
 * is refused for its length.
 */
export const tokenFields = {
  at: g.drawn(natural),
  piecesAfter: g.accumulated(anyText, ""),
  piecesWas: g.accumulated(anyText, ""),
} as const;

/**
 * A list piece's row, as a generated field reads it: its own fields, whatever its owner's key.
 */
type TokenRow = g.RowScalars<g.Relation<string, typeof tokenFields, readonly ["at"]>>;

/**
 * A list piece's running texts' SHA-256 digests, `piecesWasDigest` and `piecesAfterDigest`, which
 * PostgreSQL stores beside them: the concatenation's fold names them where the texts stand, so the
 * family's predecessor axis pairs each piece's `piecesWasDigest` with its predecessor's
 * `piecesAfterDigest` and its last axis the owner's {@link tokenTextDigest} with its last piece's
 * `piecesAfterDigest`, a text of any length riding the axes as 32 bytes (grizzle's README,
 * "Families": a running text of any length rides the axes by its digest).
 *
 * @param t - The piece's row.
 * @param t.piecesAfter - The concatenation after it.
 * @param t.piecesWas - The concatenation before it.
 * @returns Its generated digests.
 */
export const piecesDigests = (t: Pick<TokenRow, "piecesAfter" | "piecesWas">) => ({
  piecesAfterDigest: g.law(
    entryOf("E1 derived"),
    g.generated(g.sha256, g.Crypto.sha256(t.piecesAfter)),
  ),
  piecesWasDigest: g.law(
    entryOf("E1 derived"),
    g.generated(g.sha256, g.Crypto.sha256(t.piecesWas)),
  ),
});

/**
 * A list owner's row, as a generated field reads it: the end of its pieces' concatenation, whatever
 * its owner's key.
 */
type OwnerRow = g.RowScalars<
  g.Relation<string, { readonly tokenText: typeof tokenFields.piecesWas }, readonly ["tokenText"]>
>;

/**
 * A list owner's end's SHA-256 digest, `tokenTextDigest`, which the concatenation's fold names
 * where the end stands, beside its pieces' {@link piecesDigests}.
 *
 * @param o - The owner's row.
 * @param o.tokenText - The end of its pieces' concatenation.
 * @returns Its generated digest.
 */
export const tokenTextDigest = (o: OwnerRow) => ({
  tokenTextDigest: g.law(
    entryOf("E1 derived"),
    g.generated(g.sha256, g.Crypto.sha256(o.tokenText)),
  ),
});

/**
 * A relation of a list's pieces whose owner is keyed by its element: each piece's place, its
 * generated `piece`, the concatenation's running values and their generated digests.
 */
type ListPieces = g.Relation<
  string,
  {
    readonly at: typeof tokenFields.at;
    readonly package: typeof PackageName;
    readonly path: typeof EntryPath;
    readonly piece: g.GeneratedField<typeof anyText>;
    readonly piecesAfter: typeof tokenFields.piecesAfter;
    readonly piecesAfterDigest: g.GeneratedField<typeof g.sha256>;
    readonly piecesWas: typeof tokenFields.piecesWas;
    readonly piecesWasDigest: g.GeneratedField<typeof g.sha256>;
    readonly start: typeof natural;
  },
  readonly ["package", "path", "start", "at"]
>;

/**
 * A list's owner keyed by its element: its count of pieces, `tokens`, the end of their
 * concatenation, `tokenText`, and its generated digest, `tokenTextDigest`.
 */
type ListOwner = g.Relation<
  string,
  {
    readonly package: typeof PackageName;
    readonly path: typeof EntryPath;
    readonly start: typeof natural;
    readonly tokenText: typeof tokenFields.piecesWas;
    readonly tokenTextDigest: g.GeneratedField<typeof g.sha256>;
    readonly tokens: typeof tokenFields.at;
  },
  readonly ["package", "path", "start"]
>;

/**
 * State a list whose owner is keyed by its element: its pieces an ordered family of the owner,
 * counted by `tokens`; their concatenation folded into `tokenText`, its running texts and end
 * named by their digests; and the check on each piece, the list's own grammar's.
 *
 * @param pieces - The list's piece relation.
 * @param owner - Its owner.
 * @param pieceCheck - The check on each piece.
 * @returns The family, the fold and the check, the statements the list's module lists under
 *   "E1 derived".
 */
export const tokenList = <
  P extends ListPieces,
  O extends ListOwner,
  C extends g.Check<"E1_derived", P>,
>(
  pieces: P,
  owner: O,
  pieceCheck: C,
) => {
  const family = g.ordered(g.on(pieces, "package", "path", "start", "at"), g.fin(owner, "tokens"));

  return [
    family,
    g.fold(
      family,
      g.Monoid.concat,
      g.on(pieces, "package", "path", "start", "piece", "piecesWasDigest", "piecesAfterDigest"),
      g.on(owner, "package", "path", "start", "tokenTextDigest"),
    ),
    pieceCheck,
  ] as const;
};
