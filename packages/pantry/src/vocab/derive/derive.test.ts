/**
 * The XSD reading over small schemas written here, each a case XML Schema 1.0 Part 1 decides: what
 * a valid schema may not write (a circular definition), which the reading refuses rather than
 * loops on, and what the pinned schemas do not write, which it refuses rather than reads past.
 * The oracle is the clause each case cites.
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Result } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element, XmlDocument } from "@qti-pie/crust/tree.ts";
import {
  attributeRowsOf,
  attributeWildcardOf,
  contentParticles,
  indexSchema,
  mixedOf,
  spell,
} from "#pantry/vocab/derive/derive.ts";
import type { XsdReadingError, XsdSchema } from "#pantry/vocab/derive/derive.ts";
import { derivationsOf, modelsOf } from "#pantry/vocab/derive/models.ts";
import type { SchemaView } from "#pantry/vocab/derive/models.ts";
import { decisionsHeld } from "#pantry/vocab/derive/naming.ts";
import type { TypedHandle } from "#pantry/vocab/derive/naming.ts";
import { asiNamespace, mathmlNamespace } from "#pantry/vocab/namespaces.ts";

/**
 * A schema document in the ASI namespace, prefix `t`, with the XSD namespace at `xs`.
 *
 * @param body - The components.
 * @param attributes - More attributes of `xs:schema`, each with a leading space, or none.
 * @returns The document's text.
 */
const schemaText = (body: string, attributes: string): string =>
  `<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:t="${asiNamespace}" targetNamespace="${asiNamespace}" elementFormDefault="qualified"${attributes}>${body}</xs:schema>`;

/**
 * Read a schema document's text.
 *
 * @param text - The document.
 * @returns Its tree.
 */
const documentOf = (text: string): Effect.Effect<XmlDocument> =>
  Effect.orDie(readXml(new TextEncoder().encode(text)));

/**
 * Read schema documents, one per namespace, into the world the content-model IR reads, each
 * element cited by the case rather than by a pinned file.
 *
 * @param texts - The documents.
 * @returns The world and its documents, or the index's refusal.
 */
const worldOf = (
  texts: readonly string[],
): Effect.Effect<
  Result.Result<
    {
      readonly documents: readonly (readonly [SchemaView, XmlDocument])[];
      readonly world: ReadonlyMap<string, SchemaView>;
    },
    XsdReadingError
  >
> =>
  Effect.map(Effect.all(texts.map(documentOf)), (documents) =>
    Result.gen(function* worldOfBody() {
      const read: (readonly [SchemaView, XmlDocument])[] = [];

      for (const document of documents) {
        const view: SchemaView = {
          redefined: new Set(),
          schema: yield* indexSchema(document),
          sourceOf: () => Result.succeed({ _tag: "spec", cite: "derive.test.ts" }),
        };

        read.push([view, document]);
      }

      return {
        documents: read,
        world: new Map(read.map(([view]) => [view.schema.targetNamespace, view] as const)),
      };
    }),
  );

/**
 * Read a schema document's text and index it.
 *
 * @param text - The document.
 * @returns The index, or the reading's refusal.
 */
const indexed = (text: string): Effect.Effect<Result.Result<XsdSchema, XsdReadingError>> =>
  Effect.map(documentOf(text), indexSchema);

/**
 * Whether the reading refused a schema, naming every word given.
 *
 * @param result - The reading.
 * @param words - What the refusal must name.
 */
const assertRefused = <A>(
  result: Result.Result<A, XsdReadingError>,
  ...words: readonly string[]
): void => {
  assert.isTrue(Result.isFailure(result), "the reading accepted the schema");
  if (Result.isFailure(result)) {
    for (const word of words) {
      assert.include(result.failure.detail, word);
    }
  }
};

describe("indexSchema refuses a circular definition (XML Schema 1.0 Part 1)", () => {
  it.effect("a group holding itself at any depth (§3.8.6, mg-props-correct 2)", () =>
    Effect.gen(function* circularGroup() {
      assertRefused(
        yield* indexed(
          schemaText(
            `<xs:group name="a"><xs:sequence><xs:choice><xs:group ref="t:b"/></xs:choice></xs:sequence></xs:group><xs:group name="b"><xs:sequence><xs:group ref="t:a"/></xs:sequence></xs:group>`,
            "",
          ),
        ),
        "circular",
        "group",
      );
    }),
  );

  it.effect("an attribute group referring to itself (§3.6.3, src-attribute_group 3)", () =>
    Effect.gen(function* circularAttributeGroup() {
      assertRefused(
        yield* indexed(
          schemaText(
            `<xs:attributeGroup name="a"><xs:attributeGroup ref="t:a"/></xs:attributeGroup>`,
            "",
          ),
        ),
        "circular",
        "attributeGroup",
      );
    }),
  );

  it.effect("complex types each the other's base (§3.4.6, ct-props-correct 3)", () =>
    Effect.gen(function* circularComplexBase() {
      assertRefused(
        yield* indexed(
          schemaText(
            `<xs:complexType name="A"><xs:complexContent><xs:extension base="t:B"/></xs:complexContent></xs:complexType><xs:complexType name="B"><xs:complexContent><xs:restriction base="t:A"/></xs:complexContent></xs:complexType>`,
            "",
          ),
        ),
        "circular",
        "A",
      );
    }),
  );

  it.effect(
    "a simple type that is its own base through an anonymous one (§3.14.6, st-props-correct 2)",
    () =>
      Effect.gen(function* circularSimpleBase() {
        assertRefused(
          yield* indexed(
            schemaText(
              `<xs:simpleType name="S"><xs:restriction><xs:simpleType><xs:list itemType="t:S"/></xs:simpleType></xs:restriction></xs:simpleType>`,
              "",
            ),
          ),
          "circular",
          "S",
        );
      }),
  );

  it.effect("elements each the other's substitution group head (§3.3.6, e-props-correct 4)", () =>
    Effect.gen(function* circularSubstitution() {
      assertRefused(
        yield* indexed(
          schemaText(
            `<xs:element name="a" substitutionGroup="t:b"/><xs:element name="b" substitutionGroup="t:a"/>`,
            "",
          ),
        ),
        "circular",
        "substitution",
      );
    }),
  );

  it.effect("an acyclic schema of each kind is read", () =>
    Effect.gen(function* acyclic() {
      const result = yield* indexed(
        schemaText(
          `<xs:group name="a"><xs:sequence><xs:group ref="t:b"/></xs:sequence></xs:group><xs:group name="b"><xs:sequence/></xs:group><xs:attributeGroup name="g"/><xs:attributeGroup name="h"><xs:attributeGroup ref="t:g"/></xs:attributeGroup><xs:complexType name="A"/><xs:complexType name="B"><xs:complexContent><xs:extension base="t:A"/></xs:complexContent></xs:complexType><xs:simpleType name="S"><xs:list itemType="xs:int"/></xs:simpleType><xs:element name="x"/><xs:element name="y" substitutionGroup="t:x"/>`,
          "",
        ),
      );

      assert.isTrue(Result.isSuccess(result), "the reading refused an acyclic schema");
    }),
  );
});

describe("indexSchema reads a substitution group head as XML Schema 1.0 writes it", () => {
  it.effect("one QName (§3.3.2, substitutionGroup = QName), so a list of two is refused", () =>
    Effect.gen(function* twoHeads() {
      assertRefused(
        yield* indexed(
          schemaText(
            `<xs:element name="a"/><xs:element name="b"/><xs:element name="c" substitutionGroup="t:a t:b"/>`,
            "",
          ),
        ),
        "substitutionGroup",
      );
    }),
  );
});

describe("derivationsOf refuses bases circular across schemas (XML Schema 1.0 Part 1)", () => {
  it.effect(
    "simple types of two namespaces each the other's base (§3.14.6, st-props-correct 2)",
    () =>
      Effect.gen(function* circularAcrossSchemas() {
        const read = yield* worldOf([
          schemaText(
            `<xs:import namespace="${mathmlNamespace}"/><xs:simpleType name="A"><xs:restriction base="m:B"/></xs:simpleType>`,
            ` xmlns:m="${mathmlNamespace}"`,
          ),
          `<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:m="${mathmlNamespace}" xmlns:t="${asiNamespace}" targetNamespace="${mathmlNamespace}"><xs:import namespace="${asiNamespace}"/><xs:simpleType name="B"><xs:restriction base="t:A"/></xs:simpleType></xs:schema>`,
        ]);

        assert.isTrue(Result.isSuccess(read), "each schema alone is acyclic");
        if (Result.isSuccess(read)) {
          assertRefused(derivationsOf(read.success.world, read.success.documents), "circular");
        }
      }),
  );
});

/**
 * Read one schema document of the ASI namespace and judge its type derivations.
 *
 * @param body - The schema's components.
 * @param attributes - More attributes of `xs:schema`, each with a leading space, or none.
 * @returns The derivations, or the reading's refusal.
 */
const derivationsIn = (body: string, attributes: string) =>
  Effect.map(worldOf([schemaText(body, attributes)]), (read) =>
    Result.flatMap(read, ({ documents, world }) => derivationsOf(world, documents)),
  );

describe("derivationsOf refuses a derivation a final forbids (XML Schema 1.0 Part 1, §3.14.6)", () => {
  it.effect("a list of an item type whose final is list", () =>
    Effect.gen(function* finalList() {
      assertRefused(
        yield* derivationsIn(
          `<xs:simpleType name="S" final="list"><xs:restriction base="xs:int"/></xs:simpleType><xs:simpleType name="L"><xs:list itemType="t:S"/></xs:simpleType>`,
          "",
        ),
        "list",
        "final",
      );
    }),
  );

  it.effect("a union of a member type whose final is union", () =>
    Effect.gen(function* finalUnion() {
      assertRefused(
        yield* derivationsIn(
          `<xs:simpleType name="S" final="union"><xs:restriction base="xs:int"/></xs:simpleType><xs:simpleType name="U"><xs:union memberTypes="xs:string t:S"/></xs:simpleType>`,
          "",
        ),
        "union",
        "final",
      );
    }),
  );

  it.effect("an anonymous restriction of a type whose final is restriction", () =>
    Effect.gen(function* finalAnonymous() {
      assertRefused(
        yield* derivationsIn(
          `<xs:simpleType name="S" final="restriction"><xs:restriction base="xs:int"/></xs:simpleType><xs:attribute name="a"><xs:simpleType><xs:restriction base="t:S"/></xs:simpleType></xs:attribute>`,
          "",
        ),
        "restriction",
        "final",
      );
    }),
  );

  it.effect(
    "a list of an anonymous item type, whose final is the finalDefault list (§3.14.2)",
    () =>
      Effect.gen(function* finalDefaultList() {
        assertRefused(
          yield* derivationsIn(
            `<xs:simpleType name="L"><xs:list><xs:simpleType><xs:restriction base="xs:int"/></xs:simpleType></xs:list></xs:simpleType>`,
            ` finalDefault="list"`,
          ),
          "finalDefault",
        );
      }),
  );

  it.effect("a list of an item type whose final forbids only extension is read", () =>
    Effect.gen(function* finalOther() {
      const result = yield* derivationsIn(
        `<xs:simpleType name="S" final="extension"><xs:restriction base="xs:int"/></xs:simpleType><xs:simpleType name="L"><xs:list itemType="t:S"/></xs:simpleType>`,
        "",
      );

      assert.isTrue(Result.isSuccess(result), "a final of extension forbids no list");
    }),
  );
});

describe("modelsOf refuses an element of a union type (XML Schema 1.0 Part 1, §3.14.6, clause 2.2.4)", () => {
  it.effect("whose members an xsi:type may name, but the derivations do not list", () =>
    Effect.gen(function* unionElement() {
      const read = yield* worldOf([
        schemaText(
          `<xs:simpleType name="U"><xs:union memberTypes="xs:int xs:string"/></xs:simpleType><xs:simpleType name="R"><xs:restriction base="t:U"/></xs:simpleType><xs:element name="x" type="t:R"/>`,
          "",
        ),
      ]);

      assertRefused(
        Result.flatMap(read, ({ documents, world }) => modelsOf(world, documents)),
        "union",
      );
    }),
  );

  it.effect("an element of a list type is read", () =>
    Effect.gen(function* listElement() {
      const read = yield* worldOf([
        schemaText(
          `<xs:simpleType name="L"><xs:list itemType="xs:int"/></xs:simpleType><xs:element name="x" type="t:L"/><xs:element name="y" type="xs:NMTOKENS"/>`,
          "",
        ),
      ]);

      assert.isTrue(
        Result.isSuccess(
          Result.flatMap(read, ({ documents, world }) => modelsOf(world, documents)),
        ),
        "a list type has no member types",
      );
    }),
  );
});

/**
 * Read one schema document of the ASI namespace, which binds MathML's at `m`, and apply a reading
 * to its complex type `E`.
 *
 * @param body - The schema's components, one a complex type named `E`.
 * @param reading - What to read of `E`.
 * @returns The reading, or the index's refusal.
 */
const readingOfE = <A>(
  body: string,
  reading: (schema: XsdSchema, complexType: Element) => Result.Result<A, XsdReadingError>,
): Effect.Effect<Result.Result<A, XsdReadingError>> =>
  Effect.map(
    indexed(
      schemaText(
        `<xs:import namespace="${mathmlNamespace}"/>${body}`,
        ` xmlns:m="${mathmlNamespace}"`,
      ),
    ),
    (index) =>
      Result.flatMap(index, (schema) => {
        const complexType = schema.complexTypes.get("E");

        assert.isDefined(complexType, "the case writes a complex type E");

        return reading(schema, complexType);
      }),
  );

describe("a derivation step's base is read only where its content and attributes are (XML Schema 1.0 Part 1, §3.4.2)", () => {
  it.effect("a complexContent extension of xs:anyType, whose content is not read, is refused", () =>
    Effect.gen(function* extendsAnyType() {
      assertRefused(
        yield* readingOfE(
          `<xs:complexType name="E"><xs:complexContent><xs:extension base="xs:anyType"><xs:sequence><xs:element name="a"/></xs:sequence></xs:extension></xs:complexContent></xs:complexType>`,
          contentParticles,
        ),
        "anyType",
      );
    }),
  );

  it.effect("a complexContent extension of another schema's type is refused", () =>
    Effect.gen(function* extendsForeign() {
      assertRefused(
        yield* readingOfE(
          `<xs:complexType name="E"><xs:complexContent><xs:extension base="m:B"/></xs:complexContent></xs:complexType>`,
          contentParticles,
        ),
        "no complex type of this schema",
      );
    }),
  );

  it.effect("a complexContent restriction of another schema's type is refused", () =>
    Effect.gen(function* restrictsForeign() {
      assertRefused(
        yield* readingOfE(
          `<xs:complexType name="E"><xs:complexContent><xs:restriction base="m:B"/></xs:complexContent></xs:complexType>`,
          attributeRowsOf,
        ),
        "no complex type of this schema",
      );
    }),
  );

  it.effect("a simpleContent extension of another schema's type is refused", () =>
    Effect.gen(function* extendsForeignText() {
      assertRefused(
        yield* readingOfE(
          `<xs:complexType name="E"><xs:simpleContent><xs:extension base="m:B"/></xs:simpleContent></xs:complexType>`,
          attributeRowsOf,
        ),
        "no built-in",
      );
    }),
  );

  it.effect(
    "a complexContent restriction of xs:anyType and extensions of the schema's types are read",
    () =>
      Effect.gen(function* localBases() {
        const result = yield* readingOfE(
          `<xs:complexType name="A"><xs:sequence><xs:element name="a"/></xs:sequence><xs:attribute name="x"/></xs:complexType><xs:complexType name="R"><xs:complexContent><xs:restriction base="xs:anyType"><xs:sequence><xs:element name="b"/></xs:sequence></xs:restriction></xs:complexContent></xs:complexType><xs:complexType name="E"><xs:complexContent><xs:extension base="t:A"><xs:attribute name="y"/></xs:extension></xs:complexContent></xs:complexType>`,
          attributeRowsOf,
        );

        assert.deepStrictEqual(
          Result.map(result, (rows) => rows.map(({ name }) => name)),
          Result.succeed(["x", "y"]),
        );
      }),
  );
});

/**
 * A complex type `A` of element content, one element `a`, and one `M` of mixed content of one
 * element `m`: the bases of the mixed cases.
 */
const mixedBases = `<xs:complexType name="A"><xs:sequence><xs:element name="a"/></xs:sequence></xs:complexType><xs:complexType name="M" mixed="true"><xs:sequence><xs:element name="m"/></xs:sequence></xs:complexType>`;

describe("mixedOf reads a complex type's {content type} variety as XML Schema 1.0 Part 1, §3.4.2, builds it", () => {
  it.effect("complexContent's mixed before complexType's (clause 1, effective mixed)", () =>
    Effect.gen(function* contentFirst() {
      assert.deepStrictEqual(
        yield* readingOfE(
          `<xs:complexType name="E" mixed="true"><xs:complexContent mixed="false"><xs:restriction base="xs:anyType"><xs:sequence><xs:element name="a"/></xs:sequence></xs:restriction></xs:complexContent></xs:complexType>`,
          mixedOf,
        ),
        Result.succeed(false),
      );
    }),
  );

  it.effect("a restriction of a mixed base that says no mixed is element-only (clause 3.1.2)", () =>
    Effect.gen(function* restrictionNarrows() {
      assert.deepStrictEqual(
        yield* readingOfE(
          `${mixedBases}<xs:complexType name="E"><xs:complexContent><xs:restriction base="t:M"><xs:sequence><xs:element name="m"/></xs:sequence></xs:restriction></xs:complexContent></xs:complexType>`,
          mixedOf,
        ),
        Result.succeed(false),
      );
    }),
  );

  it.effect(
    "an extension of no content of its own takes its base's content type (clause 3.2.1)",
    () =>
      Effect.gen(function* extensionInherits() {
        assert.deepStrictEqual(
          yield* readingOfE(
            `${mixedBases}<xs:complexType name="E"><xs:complexContent><xs:extension base="t:M"><xs:attribute name="x"/></xs:extension></xs:complexContent></xs:complexType>`,
            mixedOf,
          ),
          Result.succeed(true),
        );
      }),
  );

  it.effect(
    "a mixed extension of an element-only base, both with particles, is refused (§3.4.6, Derivation Valid (Extension) 1.4.3.2.2.1)",
    () =>
      Effect.gen(function* mixedOverElementOnly() {
        assertRefused(
          yield* readingOfE(
            `${mixedBases}<xs:complexType name="E" mixed="true"><xs:complexContent><xs:extension base="t:A"><xs:sequence><xs:element name="b"/></xs:sequence></xs:extension></xs:complexContent></xs:complexType>`,
            mixedOf,
          ),
          "mixed",
        );
      }),
  );

  it.effect(
    "an element-only extension of a mixed base, both with particles, is refused (§3.4.6, Derivation Valid (Extension) 1.4.3.2.2.1)",
    () =>
      Effect.gen(function* elementOnlyOverMixed() {
        assertRefused(
          yield* readingOfE(
            `${mixedBases}<xs:complexType name="E"><xs:complexContent><xs:extension base="t:M"><xs:sequence><xs:element name="b"/></xs:sequence></xs:extension></xs:complexContent></xs:complexType>`,
            mixedOf,
          ),
          "mixed",
        );
      }),
  );

  it.effect("a mixed extension of a mixed base is mixed", () =>
    Effect.gen(function* mixedOverMixed() {
      assert.deepStrictEqual(
        yield* readingOfE(
          `${mixedBases}<xs:complexType name="E" mixed="true"><xs:complexContent><xs:extension base="t:M"><xs:sequence><xs:element name="b"/></xs:sequence></xs:extension></xs:complexContent></xs:complexType>`,
          mixedOf,
        ),
        Result.succeed(true),
      );
    }),
  );
});

describe("spell writes xs: for XML Schema's built-ins alone", () => {
  it.effect(
    "so a schema that binds xs to another namespace is refused, not spelled as a built-in",
    () =>
      Effect.gen(function* foreignXs() {
        const index = yield* indexed(
          `<xsd:schema xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xs="${asiNamespace}" targetNamespace="${asiNamespace}"><xsd:simpleType name="MyType"><xsd:restriction base="xsd:int"/></xsd:simpleType></xsd:schema>`,
        );

        assertRefused(
          Result.flatMap(index, (schema) => spell(schema, "xs:MyType")),
          "xs",
        );
        assert.deepStrictEqual(
          Result.flatMap(index, (schema) => spell(schema, "xsd:int")),
          Result.succeed("xs:int"),
        );
      }),
  );
});

/**
 * Read one schema document of the ASI namespace and its content models.
 *
 * @param body - The schema's components.
 * @returns The models, or the reading's refusal.
 */
const modelsIn = (body: string) =>
  Effect.map(worldOf([schemaText(body, "")]), (read) =>
    Result.flatMap(read, ({ documents, world }) => modelsOf(world, documents)),
  );

describe("the reading refuses what changes validity and no pinned XSD writes (XML Schema 1.0 Part 1)", () => {
  it.effect("an attribute's fixed value, a value constraint (§3.2.2)", () =>
    Effect.gen(function* fixedAttribute() {
      assertRefused(
        yield* readingOfE(
          `<xs:complexType name="E"><xs:attribute name="x" type="xs:string" fixed="a"/></xs:complexType>`,
          attributeRowsOf,
        ),
        "fixed",
      );
    }),
  );

  it.effect("an attribute declared qualified, by form (§3.2.2, {target namespace})", () =>
    Effect.gen(function* qualifiedAttribute() {
      assertRefused(
        yield* readingOfE(
          `<xs:complexType name="E"><xs:attribute name="x" form="qualified"/></xs:complexType>`,
          attributeRowsOf,
        ),
        "form",
      );
    }),
  );

  it.effect(
    "a schema whose local attributes are qualified, by attributeFormDefault (§3.15.2)",
    () =>
      Effect.gen(function* qualifiedDefault() {
        assertRefused(
          yield* indexed(schemaText("", ` attributeFormDefault="qualified"`)),
          "attributeFormDefault",
        );
      }),
  );

  it.effect(
    "two top-level components of one kind and one name in one document (§3.15.3, sch-props-correct 2)",
    () =>
      Effect.gen(function* duplicateComponent() {
        assertRefused(
          yield* indexed(schemaText(`<xs:complexType name="A"/><xs:complexType name="A"/>`, "")),
          "A",
        );
      }),
  );

  it.effect("a complex and a simple type of one name, which share one symbol space (§2.5)", () =>
    Effect.gen(function* typeNameClash() {
      assertRefused(
        yield* indexed(
          schemaText(
            `<xs:complexType name="A"/><xs:simpleType name="A"><xs:restriction base="xs:int"/></xs:simpleType>`,
            "",
          ),
        ),
        "A",
      );
    }),
  );

  it.effect(
    "a namespace declared below xs:schema, which would bind the QNames under it (§3.15.2)",
    () =>
      Effect.gen(function* innerNamespace() {
        assertRefused(
          yield* indexed(schemaText(`<xs:complexType name="A" xmlns:q="urn:q"/>`, "")),
          "xmlns",
        );
      }),
  );

  it.effect("a particle whose minOccurs passes its maxOccurs (§3.9.6, p-props-correct 2.1)", () =>
    Effect.gen(function* minPastMax() {
      assertRefused(
        yield* modelsIn(
          `<xs:element name="x"><xs:complexType><xs:sequence><xs:element name="y" minOccurs="3" maxOccurs="2"/></xs:sequence></xs:complexType></xs:element>`,
        ),
        "minOccurs",
      );
    }),
  );

  it.effect("a nillable element, which xsi:nil may empty (§3.3.2, {nillable})", () =>
    Effect.gen(function* nillable() {
      assertRefused(
        yield* modelsIn(`<xs:element name="x" type="xs:string" nillable="true"/>`),
        "nillable",
      );
    }),
  );

  it.effect("an element's fixed value, a value constraint (§3.3.2)", () =>
    Effect.gen(function* fixedElement() {
      assertRefused(yield* modelsIn(`<xs:element name="x" type="xs:string" fixed="a"/>`), "fixed");
    }),
  );

  it.effect('an element\'s default and nillable="false" are read', () =>
    Effect.gen(function* defaultElement() {
      assert.isTrue(
        Result.isSuccess(
          yield* modelsIn(`<xs:element name="x" type="xs:string" default="a" nillable="false"/>`),
        ),
        "a default adds no validity fact the reading needs",
      );
    }),
  );

  it.effect(
    "an extension's ##other wildcard over a base's ##local, whose union no constraint writes (§3.10.6)",
    () =>
      Effect.gen(function* wildcardUnion() {
        assertRefused(
          yield* readingOfE(
            `<xs:complexType name="A"><xs:anyAttribute namespace="##local"/></xs:complexType><xs:complexType name="E"><xs:complexContent><xs:extension base="t:A"><xs:anyAttribute namespace="##other"/></xs:extension></xs:complexContent></xs:complexType>`,
            attributeWildcardOf,
          ),
          "##local",
        );
      }),
  );
});

describe("decisionsHeld holds the naming table to one decision per key, each read", () => {
  const decision = (handle: string, type: string): TypedHandle => ({
    element: "e",
    handle,
    namespace: asiNamespace,
    type,
  });

  it.effect("a table whose every decision names a kind read is held", () =>
    Effect.sync(() => {
      assert.isTrue(
        Result.isSuccess(
          decisionsHeld([decision("e.a", "A"), decision("e.b", "B")], new Set(["e.a", "e.b", "f"])),
        ),
        "two decisions of two types, both read",
      );
    }),
  );

  it.effect(
    "two decisions of one element and type, where the lookup keeps the last, are refused",
    () =>
      Effect.sync(() => {
        assertRefused(
          decisionsHeld([decision("e.a", "A"), decision("e.b", "A")], new Set(["e.a", "e.b"])),
          "e.a and e.b",
        );
      }),
  );

  it.effect("a decision whose handle no declaration reads is refused", () =>
    Effect.sync(() => {
      assertRefused(
        decisionsHeld([decision("e.a", "A"), decision("e.b", "B")], new Set(["e.a"])),
        "e.b",
      );
    }),
  );
});
