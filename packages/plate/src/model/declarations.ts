/**
 * The item model's declaration readers: a response, outcome, template or context declaration read
 * into the declaration the model holds, its mappings and area mappings included, and a declaration
 * of a type the value model holds no value of. `buildItem` (`#plate/model/item.ts`) reads an item's
 * through them.
 *
 * @module
 */
import { recordOf } from "@qti-pie/processing/value.ts";
import { readTypedText } from "@qti-pie/processing/lexical.ts";
import type {
  ContainerCardinality,
  Null,
  RecordField,
  RecordValue,
  Single,
  Value,
} from "@qti-pie/processing/value.ts";
import { Array as Arr, Option, pipe } from "effect";
import { attributePath } from "#plate/document/source.ts";
import type { SourceElement } from "#plate/document/source.ts";
import {
  attributeOf,
  childrenNamed,
  enumerated,
  floatAttribute,
  identifierAttribute,
  listed,
  pathOf,
  inadmissible,
  requiredAttribute,
  textOf,
  typed,
  valueOf,
  xmlWhitespaceRun,
  xsBoolean,
} from "#plate/model/attributes.ts";
import { collapsed } from "@qti-pie/crust/text.ts";
import type { ModelWalk } from "#plate/model/attributes.ts";
import type { Build } from "#plate/model/build.ts";
import type {
  ContextDeclaration,
  OutcomeDeclaration,
  OutcomeReporting,
  RecordDeclaration,
  WrittenField as ItemWrittenField,
  ResponseDeclaration,
  TemplateDeclaration,
  UnheldDeclaration,
} from "#plate/model/item.ts";
import { deliveredBaseTypes, fromSingles, writable } from "#plate/model/values.ts";
import type { DeliveredBaseType } from "#plate/model/values.ts";
import { cardinalities, externalScorings, outcomeViews } from "#plate/vocabulary.ts";
import type { Cardinality, OutcomeView } from "#plate/vocabulary.ts";

/**
 * Read a container of `qti-value` children, such as `qti-correct-response`, as one value.
 *
 * @param build The build.
 * @param container The container.
 * @param baseType The declaration's base type.
 * @param cardinality The declaration's cardinality.
 * @returns The value, an empty string being NULL.
 */
const valueIn = (
  build: ModelWalk,
  container: SourceElement,
  baseType: DeliveredBaseType,
  cardinality: "single" | ContainerCardinality,
): Value => {
  const parsed: (Null | Single)[] = [];
  for (const value of childrenNamed(container, "qti-value")) {
    parsed.push(typed(build, pathOf(build, value), readTypedText(baseType, textOf(value))));
  }

  return fromSingles(
    baseType,
    cardinality,
    parsed.flatMap((read) => (read.kind === "single" ? writable(read) : [])),
  );
};

/**
 * Read a declaration's optional value container.
 *
 * @param build The build.
 * @param declaration The declaration.
 * @param local The container's name, `qti-correct-response` or `qti-default-value`.
 * @param declared The declaration's base type and cardinality.
 * @returns The value, none when the declaration has no such container.
 */
const optionalValue = (
  build: ModelWalk,
  declaration: SourceElement,
  local: string,
  declared: Declared,
): Option.Option<Value> =>
  Option.map(Arr.head(childrenNamed(declaration, local)), (container) =>
    valueIn(build, container, declared.baseType, declared.cardinality),
  );

/**
 * The identifier, base type and cardinality of a declaration the model holds.
 */
interface Declared {
  readonly baseType: DeliveredBaseType;
  readonly cardinality: "single" | ContainerCardinality;
  readonly identifier: string;
}

/**
 * A declaration's identifier, and its base type and cardinality as written, each none when absent.
 */
interface WrittenType {
  readonly baseType: Option.Option<DeliveredBaseType>;
  readonly cardinality: Option.Option<Cardinality>;
  readonly identifier: string;
}

/**
 * Read a declaration's identifier, base type and cardinality as written. Its `base-type` is one a
 * delivered item declares ({@link deliveredBaseTypes}): `file`, which the ledger's delivered scope
 * holds no variable of, is refused here as a name outside the list is.
 *
 * @param build The build.
 * @param declaration A response, outcome or template declaration.
 * @returns Them.
 */
const writtenType = (build: ModelWalk, declaration: SourceElement): WrittenType => {
  const identifier = identifierAttribute(build, declaration, "identifier");
  requiredAttribute(build, declaration, "cardinality");

  const cardinality = enumerated(build, declaration, "cardinality", cardinalities);
  const baseType = enumerated(build, declaration, "base-type", deliveredBaseTypes);

  return { baseType, cardinality, identifier };
};

/**
 * Read a declaration's identifier, base type and cardinality.
 *
 * @param build The build.
 * @param declaration A response, outcome or template declaration.
 * @returns Them, none when the base type is absent or the cardinality is `record`.
 */
const declared = (build: ModelWalk, declaration: SourceElement): Option.Option<Declared> =>
  pipe(writtenType(build, declaration), ({ baseType, cardinality, identifier }) =>
    Option.flatMap(Option.all({ baseType, cardinality }), (read) =>
      read.cardinality === "record"
        ? Option.none()
        : Option.some({ baseType: read.baseType, cardinality: read.cardinality, identifier }),
    ),
  );

/**
 * Read a declaration the model holds no value of because of its type: an outcome or template
 * declaration of cardinality `record`, whose `base-type` is optional. `buildItem` holds every
 * record response in `records` ({@link recordResponse}), so it reads no response here.
 *
 * @param build The build.
 * @param declaration An outcome or template declaration.
 * @param kind Which of the two it is.
 * @returns Its kind, identifier, base type and cardinality; none when its cardinality is not
 *   `record`.
 */
export const unheldDeclaration = (
  build: ModelWalk,
  declaration: SourceElement,
  kind: UnheldDeclaration["kind"],
): Option.Option<UnheldDeclaration> =>
  pipe(writtenType(build, declaration), ({ baseType, cardinality, identifier }) =>
    cardinality.pipe(
      Option.filter((read): read is "record" => read === "record"),
      Option.map((read): UnheldDeclaration => ({ baseType, cardinality: read, identifier, kind })),
    ),
  );

/**
 * A field one `qti-value` of a record declaration's value writes: its name and its value, NULL
 * for an empty string.
 */
interface WrittenField {
  readonly name: string;
  readonly value: Null | Single;
}

/**
 * Read the field a `qti-value` of a record declaration's value writes: the one its
 * `field-identifier` names, as `identifierOf` reads it, of the `base-type` it writes, one a
 * delivered item declares ({@link deliveredBaseTypes}), its value its text as an element's text of
 * that base type is read (reading `typed-value-whitespace`).
 *
 * @param build The build.
 * @param value The `qti-value`.
 * @returns The field.
 */
const writtenField = (build: ModelWalk, value: SourceElement): WrittenField => {
  const name = identifierAttribute(build, value, "field-identifier");
  const baseType = pipe(requiredAttribute(build, value, "base-type"), (attribute) =>
    listed(build, value, "base-type", attribute, deliveredBaseTypes),
  );
  const single = typed(build, pathOf(build, value), readTypedText(baseType, textOf(value)));

  return { name, value: single };
};

/**
 * Read a field a record's `qti-correct-response` writes as written ({@link ItemWrittenField}): its
 * `field-identifier` and its `base-type`, read as {@link writtenField} reads them, and its text,
 * not read: the correct response is typed only on the scoring path.
 *
 * @param build The build.
 * @param value The `qti-value`.
 * @returns The field as written.
 */
const writtenKey = (build: ModelWalk, value: SourceElement): ItemWrittenField => ({
  baseType: pipe(requiredAttribute(build, value, "base-type"), (attribute) =>
    listed(build, value, "base-type", attribute, deliveredBaseTypes),
  ),
  name: identifierAttribute(build, value, "field-identifier"),
  text: textOf(value),
});

/**
 * Read the fields a record declaration's `qti-correct-response` or `qti-default-value` writes, one
 * per `qti-value`, in document order.
 *
 * @param build The build.
 * @param declaration The record declaration.
 * @param local The container's name, `qti-correct-response` or `qti-default-value`.
 * @returns The fields, none when the declaration has no such container.
 */
const writtenFields = (
  build: ModelWalk,
  declaration: SourceElement,
  local: string,
): Option.Option<readonly WrittenField[]> =>
  Option.map(Arr.head(childrenNamed(declaration, local)), (container) => {
    const fields: WrittenField[] = [];
    for (const value of childrenNamed(container, "qti-value")) {
      fields.push(writtenField(build, value));
    }

    return fields;
  });

/**
 * Construct the record some written fields give, through processing's `recordOf`. A NULL field is
 * no field, so fields that are all NULL give the NULL record, and of the fields that name one
 * identifier the last written is kept, as processing reads the same declaration.
 *
 * @param fields The fields, in document order.
 * @returns The record.
 */
const writtenRecord = (fields: readonly WrittenField[]): Null | RecordValue =>
  recordOf(
    fields.flatMap(({ name, value }): RecordField[] =>
      value.kind === "single" ? [{ name, value }] : [],
    ),
  );

/**
 * What the model reads of a `qti-response-declaration`: a record response, which it holds; or
 * `other`, a declaration of another cardinality.
 */
type RecordResponse =
  | { readonly declaration: RecordDeclaration; readonly kind: "held" }
  | { readonly kind: "other" };

/**
 * Read a `qti-response-declaration` of cardinality `record`, whatever interaction binds it: its
 * `qti-correct-response` and its `qti-default-value` each give the record its fields write
 * ({@link writtenRecord}). The declaration's own `base-type` types none of them: each `qti-value`
 * writes its own, so every record response is held.
 *
 * @param build The build.
 * @param declaration The declaration.
 * @returns The record response, `held`, or `other` when its cardinality is not `record`.
 */
export const recordResponse = (build: ModelWalk, declaration: SourceElement): RecordResponse => {
  const { cardinality, identifier } = writtenType(build, declaration);
  if (!Option.exists(cardinality, (read) => read === "record")) {
    const other: RecordResponse = { kind: "other" };

    return other;
  }

  const correct = Option.map(
    Arr.head(childrenNamed(declaration, "qti-correct-response")),
    (container) => childrenNamed(container, "qti-value").map((value) => writtenKey(build, value)),
  );
  const defaultValue = writtenFields(build, declaration, "qti-default-value");
  const held: RecordResponse = {
    declaration: {
      correct,
      defaultValue: defaultValue.pipe(Option.map(writtenRecord)),
      identifier,
    },
    kind: "held",
  };

  return held;
};

/**
 * Read a `qti-response-declaration`.
 *
 * @param build The build.
 * @param declaration The declaration.
 * @returns The model, none when its base type or cardinality is not modelled.
 */
export const responseDeclaration = (
  build: Build,
  declaration: SourceElement,
): Option.Option<ResponseDeclaration> => {
  const read = declared(build, declaration);
  if (Option.isNone(read)) {
    return Option.none();
  }

  const correct = Option.map(
    Arr.head(childrenNamed(declaration, "qti-correct-response")),
    (container) => childrenNamed(container, "qti-value").map(textOf),
  );
  const defaultValue = optionalValue(build, declaration, "qti-default-value", read.value);

  return Option.some({ ...read.value, correct, defaultValue });
};

/**
 * Read an outcome declaration's `view`, an XSD list of {@link outcomeViews}: its tokens are the
 * runs between XML whitespace.
 *
 * @param build The build.
 * @param declaration The declaration.
 * @returns The views in the order written, none when absent.
 */
const viewAttribute = (
  build: ModelWalk,
  declaration: SourceElement,
): Option.Option<readonly OutcomeView[]> =>
  Option.map(attributeOf(declaration, "view"), (attribute) => {
    const views: OutcomeView[] = [];
    for (const token of attribute.value.split(xmlWhitespaceRun).filter((each) => each !== "")) {
      views.push(
        Option.match(
          Arr.findFirst(outcomeViews, (view) => view === token),
          {
            onNone: () =>
              inadmissible(
                build,
                "attribute-type",
                attributePath(pathOf(build, declaration), attribute),
                { attribute: "view", value: attribute.value },
              ),
            onSome: (view) => view,
          },
        ),
      );
    }

    return views;
  });

/**
 * Read the six attributes of a `qti-outcome-declaration` that Results Reporting mirrors on an
 * `outcomeVariable`, each as the XSD types it.
 *
 * @param build The build.
 * @param declaration The declaration.
 * @returns The six, each none when absent.
 */
const outcomeReporting = (build: ModelWalk, declaration: SourceElement): OutcomeReporting => {
  const view = viewAttribute(build, declaration);
  const normalMaximum = floatAttribute(build, declaration, "normal-maximum");
  const normalMinimum = floatAttribute(build, declaration, "normal-minimum");
  const masteryValue = floatAttribute(build, declaration, "mastery-value");

  return {
    interpretation: valueOf(declaration, "interpretation"),
    longInterpretation: Option.map(valueOf(declaration, "long-interpretation"), collapsed),
    masteryValue,
    normalMaximum,
    normalMinimum,
    view,
  };
};

/**
 * Read a `qti-outcome-declaration`.
 *
 * @param build The build.
 * @param declaration The declaration.
 * @returns The model, none when its base type is absent or not modelled or its cardinality is
 *   `record`.
 */
export const outcomeDeclaration = (
  build: ModelWalk,
  declaration: SourceElement,
): Option.Option<OutcomeDeclaration> => {
  const read = declared(build, declaration);
  if (Option.isNone(read)) {
    return Option.none();
  }

  const reporting = outcomeReporting(build, declaration);
  const defaultValue = optionalValue(build, declaration, "qti-default-value", read.value);
  const externalScored = enumerated(build, declaration, "external-scored", externalScorings);

  return Option.some({ ...read.value, ...reporting, defaultValue, externalScored });
};

/**
 * Read a `qti-template-declaration`, through {@link declared} and {@link optionalValue} as an
 * outcome declaration is read.
 *
 * @param build The build.
 * @param declaration The declaration.
 * @returns The model, none when its base type is absent or not modelled or its cardinality is
 *   `record`.
 */
export const templateDeclaration = (
  build: ModelWalk,
  declaration: SourceElement,
): Option.Option<TemplateDeclaration> => {
  const read = declared(build, declaration);
  if (Option.isNone(read)) {
    return Option.none();
  }

  const mathVariable = xsBoolean(build, declaration, "math-variable", false);
  const paramVariable = xsBoolean(build, declaration, "param-variable", false);
  const defaultValue = optionalValue(build, declaration, "qti-default-value", read.value);

  return Option.some({ ...read.value, defaultValue, mathVariable, paramVariable });
};

/**
 * Read a `qti-context-declaration` through {@link declared} and {@link optionalValue}, as an
 * outcome declaration is read.
 *
 * @param build The build.
 * @param declaration The declaration.
 * @returns The model, none when its base type is absent or not modelled or its cardinality is
 *   `record`.
 */
export const contextDeclaration = (
  build: ModelWalk,
  declaration: SourceElement,
): Option.Option<ContextDeclaration> => {
  const read = declared(build, declaration);
  if (Option.isNone(read)) {
    return Option.none();
  }

  const defaultValue = optionalValue(build, declaration, "qti-default-value", read.value);

  return Option.some({ ...read.value, defaultValue });
};
