/**
 * The Schema codecs of the value model, for the server and the boundaries,
 * `@qti-pie/plate/codec`: {@link ValueSchema} checks, encodes and decodes a response's value, which
 * it decodes into `@qti-pie/processing`'s `Value`, and {@link PostedResponses} the body an
 * item posts: its responses by identifier, each typed as its declaration types it.
 *
 * It is the one codec of a posted answer. An item's islands hold typed values in the host's state
 * (`Held`, `@qti-pie/plate/ui/client`), the host encodes what the state's contract gives it to post
 * (`savedOf`, `answerOf`) with {@link PostedResponses}, and every server that takes a post (edullm's
 * QTI app, metis) decodes it once at its boundary with the same Schema, so no server reads an item,
 * a start record or anything else to decode a post. It loads only `effect` and crust's text rules.
 * Plate's own page modules load no Schema, so the host's code encodes, never an island.
 *
 * @module
 */
import { regex } from "arkregex";
import { Array as Arr, Option, Schema, SchemaTransformation } from "effect";
import { isNcName } from "@qti-pie/crust/regex/xml.ts";
import { baseTypes, isText } from "@qti-pie/processing/value.ts";
import { isXmlText } from "#plate/model/values.ts";
import type { BaseType } from "@qti-pie/processing/value.ts";
import type { Responses } from "#plate/model/values.ts";

/**
 * A posted string in Unicode Normalization Form C (UAX #15): the decode normalizes the string as it
 * was posted, so a text a candidate typed or pasted in another form (a decomposed accent, as macOS
 * pastes it) decodes as the one form processing scores and every text column stores, and its
 * answer is never refused for its form; the encode writes a value's text, already NFC, as it is.
 */
const NormalString = Schema.String.pipe(
  Schema.decodeTo(
    Schema.String,
    SchemaTransformation.transform({
      decode: (text: string) => text.normalize("NFC"),
      encode: (text: string) => text,
    }),
  ),
);

/**
 * An identifier as a Schema: a string that is an NCName in NFC, so a processing `Text`.
 */
const IdentifierText = NormalString.check(
  Schema.makeFilter((text: string) =>
    isNcName(text) ? undefined : "an identifier must be an NCName; start it with a letter or _",
  ),
).pipe(Schema.refine(isText));

/**
 * A string or a URI as a Schema: a processing `Text`, in NFC ({@link NormalString}), which holds a
 * character, since an empty string is NULL, and whose every character XML can carry, since a stored
 * value may be written into a result. It refuses what `decode` refuses of a posted string.
 */
const XmlText = NormalString.check(
  Schema.makeFilter((text: string) =>
    text.length > 0 ? undefined : "an empty string is NULL, not a value; post NULL in its place",
  ),
  Schema.makeFilter((text: string) =>
    isXmlText(text)
      ? undefined
      : "this text holds a character XML cannot carry; remove each control character other than tab, line feed and carriage return, each U+FFFE and U+FFFF, and each lone surrogate",
  ),
).pipe(Schema.refine(isText));

/**
 * The names the stored form writes for the floats a JSON number cannot carry: xs:double's names for
 * the infinities and NaN, as `formatFloat` writes them, and `-0`, because `JSON.stringify` writes
 * negative zero as `0`.
 */
const FloatNames = Schema.Literals(["INF", "-INF", "NaN", "-0"]);

/**
 * Decide whether a stored float is one of {@link FloatNames} rather than a number.
 */
const isFloatName = Schema.is(FloatNames);

/**
 * The float each of {@link FloatNames} names.
 */
const namedFloats: Readonly<Record<typeof FloatNames.Type, number>> = {
  "-0": -0,
  "-INF": Number.NEGATIVE_INFINITY,
  INF: Number.POSITIVE_INFINITY,
  NaN: Number.NaN,
};

/**
 * A check that a number the stored form writes as a JSON number is not negative zero, the number
 * `JSON.parse("-0")` gives: zero has one spelling, `0`, and negative zero, where it is a value of
 * its own, is written by name (spec reading `integer-lexical`).
 *
 * @param issue What to change, in words, when the number is negative zero.
 * @returns The check.
 */
const isNotNegativeZero = (issue: string) =>
  Schema.makeFilter((number: number) => (Object.is(number, -0) ? issue : undefined));

/**
 * A float the stored form writes as a JSON number: a finite number other than negative zero, which
 * only its name `"-0"` writes, so the number `-0` is no second spelling of it.
 */
const FloatNumber = Schema.Finite.check(
  isNotNegativeZero('negative zero is written by name; write "-0"'),
);

/**
 * A float as a Schema whose encoded form survives JSON text: a finite number other than negative
 * zero stays a number ({@link FloatNumber}), and the infinities, NaN and negative zero are written
 * by name. The decode reads exactly what the encode writes, the four names and those numbers, so a
 * stored value has one spelling.
 */
const FloatFromJson = Schema.Union([FloatNumber, FloatNames]).pipe(
  Schema.decodeTo(
    Schema.Number,
    SchemaTransformation.transform({
      decode: (stored) => (isFloatName(stored) ? namedFloats[stored] : stored),
      encode: (number) =>
        Option.getOrElse(
          Arr.findFirst(FloatNames.literals, (name) => Object.is(namedFloats[name], number)),
          () => number,
        ),
    }),
  ),
);

/**
 * An integer's stored form: its canonical decimal digits, `0` or an optional `-` and digits whose
 * first is not `0`, as `String` writes a `bigint` and XML Schema writes an integer canonically
 * (Part 2, section 3.3.13.2). The decimal of each integer is one text, so `+7`, `007`, ` 7` and
 * `-0` are none.
 */
const canonicalInteger = regex("^(?:0|-?[1-9][0-9]*)$", "u");

/**
 * An integer as a Schema whose encoded form is its canonical decimal digits ({@link
 * canonicalInteger}): the encode writes what `String` writes of the `bigint`, and the decode reads
 * that form and no other, so a stored or posted integer has one spelling, as a float has ({@link
 * FloatFromJson}). It decodes plate's own output, a value the host already holds as an integer,
 * never text a candidate typed: a box's text is read by `readTyped`, which reads QTI's lexical
 * space, `+7`, `007` and ` 7` among it, before any value is posted (spec reading
 * `integer-lexical`).
 */
const IntegerFromDigits = Schema.String.check(
  Schema.makeFilter((digits: string) =>
    canonicalInteger.test(digits)
      ? undefined
      : "an integer is written as its decimal digits, with no + sign, no leading zero, no white space and 0 for zero: write 7 for +7 or 007, and 0 for -0",
  ),
).pipe(Schema.decodeTo(Schema.BigInt, SchemaTransformation.bigintFromString));

/**
 * A SHA-256 digest's text: 64 lowercase hexadecimal digits, the one spelling processing's `Digest`
 * holds.
 */
const sha256Hex = regex("^[0-9a-f]{64}$", "u");

/**
 * A SHA-256 digest's text as a Schema: its 64 lowercase hexadecimal digits ({@link sha256Hex}),
 * checked on both sides of {@link DigestFromHex}, so a value's digest is held to the one spelling
 * whether it is decoded, encoded or checked as it stands.
 */
const Sha256Text = Schema.String.check(
  Schema.makeFilter((hex: string) =>
    sha256Hex.test(hex)
      ? undefined
      : "a file's digest is its SHA-256 as 64 lowercase hexadecimal digits; post the digest the upload returned",
  ),
);

/**
 * A digest as a Schema whose encoded form is its 64 lowercase hexadecimal digits ({@link
 * sha256Hex}), decoded into processing's `Digest`. A digest in capitals, shorter or longer, or
 * with any other character is refused, so a posted digest has one spelling.
 */
const DigestFromHex = Sha256Text.pipe(
  Schema.decodeTo(
    Schema.Struct({ sha256: Sha256Text }),
    SchemaTransformation.transform({
      decode: (sha256: string) => ({ sha256 }),
      encode: (digest: { readonly sha256: string }) => digest.sha256,
    }),
  ),
);

/**
 * A media type's text as a file value holds it: RFC 2045's type and subtype, each a token of
 * US-ASCII characters but space, the controls and the tspecials (`()<>@,;:\"/[]?=`), joined by one
 * slash, in lower case and with no parameter (spec reading `mime-type` reads the upload's `type`
 * so). RFC 2045 compares the names case-insensitively (§5.1), so the one spelling a value holds is
 * the lower-case one, as the host writes it.
 *
 * @see https://www.rfc-editor.org/rfc/rfc2045#section-5.1
 */
const mediaTypeText = regex("^[!#$%&'*+.0-9^_`a-z{|}~-]+/[!#$%&'*+.0-9^_`a-z{|}~-]+$", "u");

/**
 * A file's content type as a Schema: a media type in lower case with no parameter ({@link
 * mediaTypeText}), a processing `Text`.
 */
const ContentType = Schema.String.check(
  Schema.makeFilter((text: string) =>
    mediaTypeText.test(text)
      ? undefined
      : "a file's content type is a media type's type and subtype in lower case, as image/png, with no parameter; post the content type the upload returned",
  ),
).pipe(Schema.refine(isText));

/**
 * The Schema of a file's member: the digest of its octets, its content type and its name, and
 * nothing else: a posted file names its octets, which the host holds under their digest, and never
 * carries them, a URL to them or their size, and a key past the three is dropped, as every struct
 * here drops one. Its name is a non-empty text XML can carry ({@link XmlText}), the name the
 * candidate's file had, its folders gone.
 */
const FileSchema = Schema.Struct({
  contentType: ContentType,
  digest: DigestFromHex,
  name: XmlText,
});

/**
 * The Schemas of one base type's values: its single, and its containers, `multiple` and `ordered`,
 * each holding at least one member, since an empty container is NULL.
 *
 * @param base The base type.
 * @param scalar The Schema of one member of the base type.
 * @returns The two Schemas.
 */
const valuesOf = <const B extends BaseType, S extends Schema.Constraint>(base: B, scalar: S) =>
  [
    Schema.Struct({ base: Schema.Literal(base), kind: Schema.Literal("single"), value: scalar }),
    Schema.Struct({
      base: Schema.Literal(base),
      kind: Schema.Literals(["multiple", "ordered"]),
      values: Schema.NonEmptyArray(scalar),
    }),
  ] as const;

/**
 * The Schema of a point's member: its two coordinates, each an integer at any size.
 */
const PointSchema = Schema.Struct({ x: IntegerFromDigits, y: IntegerFromDigits });

/**
 * The Schema of a pair's member: two identifiers, unordered.
 */
const PairSchema = Schema.Struct({ first: IdentifierText, second: IdentifierText });

/**
 * The Schema of a directed pair's member: two identifiers, its source then its target.
 */
const DirectedPairSchema = Schema.Struct({ source: IdentifierText, target: IdentifierText });

/**
 * The Schemas of a boolean's single and containers.
 */
const [booleanSingle, booleanContainer] = valuesOf("boolean", Schema.Boolean);

/**
 * The Schemas of a directed pair's single and containers.
 */
const [directedPairSingle, directedPairContainer] = valuesOf("directedPair", DirectedPairSchema);

/**
 * The Schemas of a duration's single and containers, its seconds an xs:double.
 */
const [durationSingle, durationContainer] = valuesOf("duration", FloatFromJson);

/**
 * The Schemas of a file's single and containers.
 */
const [fileSingle, fileContainer] = valuesOf("file", FileSchema);

/**
 * The Schemas of a float's single and containers.
 */
const [floatSingle, floatContainer] = valuesOf("float", FloatFromJson);

/**
 * The Schemas of an identifier's single and containers.
 */
const [identifierSingle, identifierContainer] = valuesOf("identifier", IdentifierText);

/**
 * The Schemas of an integer's single and containers.
 */
const [integerSingle, integerContainer] = valuesOf("integer", IntegerFromDigits);

/**
 * The Schemas of a pair's single and containers.
 */
const [pairSingle, pairContainer] = valuesOf("pair", PairSchema);

/**
 * The Schemas of a point's single and containers.
 */
const [pointSingle, pointContainer] = valuesOf("point", PointSchema);

/**
 * The Schemas of a string's single and containers.
 */
const [stringSingle, stringContainer] = valuesOf("string", XmlText);

/**
 * The Schemas of a URI's single and containers.
 */
const [uriSingle, uriContainer] = valuesOf("uri", XmlText);

/**
 * The Schema of a single of any base type: a record's field holds one.
 *
 * An integer is exact at any size. Its encoded form is its canonical decimal digits ({@link
 * IntegerFromDigits}), which the lexical reader reads to the same value. A point is two such
 * integers, x then y. A string or a URI is a non-empty text XML can carry ({@link XmlText}). A
 * float and a duration's seconds are xs:doubles. Their encoded form is a JSON number when finite
 * and not negative zero, and otherwise `"INF"`, `"-INF"`, `"NaN"` or `"-0"`, so `JSON.stringify`
 * keeps every one. A file is its digest's hexadecimal digits, its content type and its name
 * ({@link FileSchema}), never its octets.
 */
const SingleSchema = Schema.Union([
  booleanSingle,
  directedPairSingle,
  durationSingle,
  fileSingle,
  floatSingle,
  identifierSingle,
  integerSingle,
  pairSingle,
  pointSingle,
  stringSingle,
  uriSingle,
]);

/**
 * The Schema of NULL, of the type it was declared with: a base type and a cardinality, or the
 * cardinality `record` alone.
 */
const NullSchema = Schema.Struct({
  kind: Schema.Literal("null"),
  type: Schema.Union([
    Schema.Struct({
      base: Schema.Literals(baseTypes),
      cardinality: Schema.Literals(["single", "multiple", "ordered"]),
    }),
    Schema.Struct({ cardinality: Schema.Literal("record") }),
  ]),
});

/**
 * Report what is wrong with a record's fields: a name that is not an NCName, or a name not after
 * the one before it in UTF-16 code-unit order (JavaScript's `<`, as processing's `recordOf` sorts
 * them), which a repeated name never is. A record holds its fields as `recordOf` builds one, sorted
 * and each name once, so a record has one spelling.
 *
 * @param fields The fields.
 * @returns Each problem in words that say what to change, with the path to its field.
 */
const fieldMisfits = (fields: readonly { readonly name: string }[]): Schema.FilterIssue[] =>
  fields.flatMap(({ name }, index): Schema.FilterIssue[] => {
    const named = JSON.stringify(name);
    const before = fields[index - 1]?.name;

    return [
      ...(isNcName(name)
        ? []
        : [
            {
              issue: `the field name ${named} is not an NCName; start it with a letter or _, then use letters, digits, -, _ or .`,
              path: [index, "name"],
            },
          ]),
      ...(name.normalize("NFC") === name
        ? []
        : [
            {
              issue: `the field name ${named} is not in Unicode Normalization Form C; post it as its NFC, as every name a declaration gives is`,
              path: [index, "name"],
            },
          ]),
      ...(before === undefined || before < name
        ? []
        : [
            {
              issue: `the field ${named} is not after ${JSON.stringify(before)} in UTF-16 code-unit order; keep one field of each name, sorted by name`,
              path: [index, "name"],
            },
          ]),
    ];
  });

/**
 * The Schema of a record: at least one field, each a name and a single, sorted by name and each
 * name once ({@link fieldMisfits}). A NULL field is no field, and a record with no field is the
 * NULL record.
 */
const RecordSchema = Schema.Struct({
  fields: Schema.NonEmptyArray(Schema.Struct({ name: Schema.String, value: SingleSchema })).check(
    Schema.makeFilter(fieldMisfits),
  ),
  kind: Schema.Literal("record"),
});

/**
 * The Schema of a response's value, processing's `Value`: NULL of its type, a single, a non-empty
 * container, or a non-empty record, told apart by `kind`. The encoded form is the value's own, but
 * that an integer is its decimal digits and a float JSON has no number for is written by name, so a
 * value has one spelling.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Variables
 */
export const ValueSchema = Schema.Union([
  NullSchema,
  SingleSchema,
  booleanContainer,
  directedPairContainer,
  durationContainer,
  fileContainer,
  floatContainer,
  identifierContainer,
  integerContainer,
  pairContainer,
  pointContainer,
  stringContainer,
  uriContainer,
  RecordSchema,
]);

/**
 * The Schema of the body an item posts, plate's `Responses`: a JSON object keyed by response
 * identifier, an NCName, which it refuses any other key as (a record Schema's key Schema drops a
 * key it refuses, so the check is the whole body's), each value the response's value in its
 * declared cardinality and base type, encoded as {@link ValueSchema} encodes one.
 *
 * The body holds every response the page shows, its value as the child left it, NULL where it
 * holds none, and every End Attempt response of the item, `false` but for the one whose press ended
 * the attempt, `true` (QTI 3.0.1 information model §5.45: "If response processing is invoked in any
 * other way ... then the associated response variable is set to 'false'"; `answerOf` in
 * `#plate/held.ts`). A response the body does not name is one the page does not show, which the
 * database leaves as it holds it. The database holds each value to its declaration's cardinality
 * and base type, so a value of another type is a broken contract its write dies on, never a state a
 * server handles.
 *
 * @example
 *   Schema.decodeUnknownEffect(PostedResponses)({
 *     RESPONSE: { base: "integer", kind: "single", value: "42" },
 *   });
 *   // { RESPONSE: { base: "integer", kind: "single", value: 42n } }
 */
export const PostedResponses: Schema.Codec<
  Responses,
  Readonly<Record<string, (typeof ValueSchema)["Encoded"]>>
> = Schema.Record(Schema.String, ValueSchema).check(
  Schema.makeFilter((responses) =>
    Object.keys(responses).flatMap((identifier): Schema.FilterIssue[] =>
      isNcName(identifier) && identifier.normalize("NFC") === identifier
        ? []
        : [
            {
              issue: `the response identifier ${JSON.stringify(identifier)} is not an NCName in Unicode Normalization Form C; post each response under its declaration's identifier, as the item declares it`,
              path: [identifier],
            },
          ],
    ),
  ),
);
