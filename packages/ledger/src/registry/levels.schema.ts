/**
 * The registry over an installation's QTI levels (`registryOf`,
 * `#ledger/registry/levels.schema.ts`): its roster's constants and the views over pantry's content
 * that read them.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { type Declaration, layerName, levelOver } from "@qti-pie/qti/level.schema.ts";
import {
  BaseType,
  Cardinality,
  ExpressionLanguage,
  OperandKind,
  ValueBase,
  ValueCardinality,
} from "@qti-pie/qti/qti/rosters.schema.ts";
import {
  baseTypes,
  operandBases,
  operandCardinalities,
  operandForms,
  profileReasons,
} from "#ledger/registry/contract.schema.ts";
import type { GraderVersion, Roster } from "#ledger/registry/contract.ts";
import type { RubricsLevel } from "#ledger/rubrics.schema.ts";

/**
 * Any text: a closed relation's text, matched against a QTI value as the value is written.
 */
export const anyText = g.str.matching(g.regexDotAll("^.*$"));

/**
 * A SHA-256 digest as lowercase hexadecimal, a grader's prompt digest.
 */
export const sha256Hex = g.str.matching(g.regex("^[0-9a-f]{64}$"));

/**
 * The digest of a grader version's prompt: the SHA-256 of the UTF-8 text of the JSON array of its
 * instructions and its criteria, `[instructions, criteria]`, the two texts it sends, computed here
 * from them so no roster states a digest its text does not have.
 *
 * @param version - The grader version.
 * @returns The digest, as lowercase hexadecimal.
 */
export const promptDigestOf = (version: Pick<GraderVersion, "criteria" | "instructions">): string =>
  g.Sha256.toHex(
    g.Sha256.ofBytes(
      new TextEncoder().encode(JSON.stringify([version.instructions, version.criteria])),
    ),
  );

/**
 * The operand kinds a registered operand's form is written as (pantry's `OperandKind`): a literal a
 * `qti-base-value`, a `qti-multiple` or `qti-ordered` of base values, or a `qti-null` where the
 * item states none (ASI §2.11.1.4: its value "is treated as if it is of any desired base-type"); a
 * default a `qti-default`; an essay a `qti-variable`. `any` writes any expression and is no row.
 */
export const formKinds = [
  { form: "literal", kind: "baseValue" },
  { form: "literal", kind: "null" },
  { form: "literal", kind: "multiple" },
  { form: "literal", kind: "ordered" },
  { form: "default", kind: "default" },
  { form: "essay", kind: "variable" },
] as const;

/**
 * The registry over an installation's QTI levels: two levels of grizzle's, each a PostgreSQL schema
 * of its own (README, "Levels"), since a derived relation reads only the levels below its own
 * (README, "Derived tables").
 *
 * - **`RegistryRoster`** (`registry_roster`): the deployment's roster (`Roster` of
 *   `#registry/contract.ts`) as closed relations, the constants every view reads: each operator's
 *   class, definition, value source, arity and result; its operands by name, rank, type and form;
 *   its record fields; the machine graders at their versions, the one roster of who a machine
 *   score's machine is, and each recorded class's grader in force; why an element is outside the
 *   profile; and the CAT 1.0 engines the deployment calls, with the hrefs that name each
 *   (`CatEngine`, `CatEngineHref`, `CatEngineRef`).
 * - **`Registry`** (`registry`): views over pantry's content, refusing nothing, `BoundOperator`,
 *   `RecordedApplication` and `ApplicationDefault` stored (grizzle stores each, its definition
 *   unit-local in the sealed Package unit, written at the COMMIT of the write that founds the
 *   package):
 *
 *   - `OutsideProfile`: each element that puts its document outside this deployment's profile, with
 *     why, which the grader's gradable relation reads, so an item is served for credit only within
 *     the profile;
 *   - `BoundOperator`: each `qti-custom-operator` bound to its registered class, which the grader
 *     dispatches on;
 *   - `RecordedApplication`: each application of a recorded class in an item, which a ledger fact
 *     names;
 *   - `ApplicationResponse`: each recorded application's `essay` operand, by the response it names;
 *   - `ApplicationDefault` and `ApplicationLiteral`: each bound operator's `default` operands, by the
 *     outcome each names, and its `literal` operands, by their text, each by the operator's place and
 *     the operand's rank;
 *   - `CatSectionEngine` and `UnrosteredEngine`: each adaptive section with the engine its engine ref
 *     names, or with no engine the roster holds (docs/cat/resources.md);
 *
 * **Nothing here refuses admission** (Bjorn's ruling of 2026-11-20, SPEC-AUDIT batch 3): an
 * unregistered operator, its foreign children and attributes, operands of other forms and every
 * other narrowing below are valid QTI 3.0.1, which pantry admits. Content outside the profile is
 * "valid QTI 3.0.1, outside this deployment's profile" (QTI 3.0 Conformance §3 and §4.4: a
 * certified application "must be able to ignore or remove the unsupported data", and "can leave the
 * exchangeable materials unaltered, but not implement the unsupported features"), stored as written
 * and never served for credit, so an operator no class defines is never a silent score of 0 on the
 * student path. That replaces the earlier choice between refusing such an operator at admission and
 * evaluating it as NULL, both of which treated valid QTI as invalid or scored it silently.
 *
 * @param qti - The levels the registry is built over: pantry's (`Qti`), and
 *   the rubric versions above it (`Rubrics`, `#ledger/rubrics.ts`), as the installation composes
 *   them.
 * @param roster - The deployment's roster: its operators, grader versions and CAT engines. The
 *   rubric versions an application grades against are content, published beside its package (the
 *   ledger's `RubricVersion`), never the roster's.
 * @param root - The installation's root, which names its layers (`${root}_registry_roster`,
 *   `${root}_registry`).
 * @returns The registry's level, over the roster's, with `declarations`: its base's, the roster's
 *   layer, its own, and every query its relations read, what the instantiating module exports in
 *   its one array of every level's declarations, so grizzle's descOf reaches each.
 */
export const registryOf = <const Root extends string>(
  root: Root,
  qti: RubricsLevel<Root>,
  roster: Roster,
) => {
  const {
    AdaptiveSection,
    CustomOperatorCall,
    CustomOperatorDefinition,
    CustomOperatorOperand,
    DeclarationName,
    Interaction,
    OperandLiteral,
    OperandVariable,
  } = qti.relations;

  /**
   * The registered classes, by their names: a later class appends, since codes are history.
   *
   * PENDING(N-SURFACE: empty enumeration, lands Wed 16 Dec 04:00Z): an empty roster makes this an
   * uninhabited type, whose relations are empty by construction; no branching on roster size.
   */
  const OperatorClass = g.enumeration(
    "OperatorClass",
    roster.operators.map((operator) => operator.class),
  );

  /**
   * How a registered operator's value arises: inline, by a pure function of `@qti-pie/processing`'s
   * registry, or recorded, a ledger fact.
   */
  const ValueSource = g.enumeration("ValueSource", ["inline", "recorded"]);

  /**
   * The names a registered contract gives its operands and its record result's fields, each once.
   *
   * PENDING(N-SURFACE: empty enumeration, lands Wed 16 Dec 04:00Z): an empty roster makes this an
   * uninhabited type, whose relations are empty by construction; no branching on roster size.
   */
  const ContractName = g.enumeration("ContractName", [
    ...new Set([
      ...roster.operators.flatMap(({ operands }) => operands.map(({ name }) => name)),
      ...roster.operators.flatMap(({ result }) =>
        result.cardinality === "record" ? result.fields.map(({ field }) => field) : [],
      ),
    ]),
  ]);

  /**
   * How an operand must be written beyond its type (`#registry/contract.ts`, `OperandForm`).
   */
  const OperandForm = g.enumeration("OperandForm", operandForms);

  /**
   * The base types an operand slot admits: one, or `any` (`#registry/contract.ts`, `OperandBase`).
   */
  const SlotBase = g.enumeration("SlotBase", operandBases);

  /**
   * The cardinalities an operand slot admits: one, or `any` (`#registry/contract.ts`,
   * `OperandCardinality`).
   */
  const SlotCardinality = g.enumeration("SlotCardinality", operandCardinalities);

  /**
   * Whether a record value may hold no value of a field: never, or where it is NULL (an empty
   * string is).
   */
  const FieldAbsence = g.enumeration("FieldAbsence", ["never", "null"]);

  /**
   * The machine graders at their versions, in roster order: a later version appends, and a class's
   * last is in force.
   *
   * PENDING(N-SURFACE: empty enumeration, lands Wed 16 Dec 04:00Z): an empty roster makes this an
   * uninhabited type, whose relations are empty by construction; no branching on roster size.
   */
  const GraderVersion = g.enumeration(
    "GraderVersion",
    roster.graders.map(({ version }) => version),
  );

  /**
   * Why an element puts its document outside this deployment's profile ({@link OutsideProfile}):
   * each a narrowing of something QTI 3.0.1 leaves open, never a breach of QTI itself, which
   * pantry's own laws judge.
   */
  const ProfileReason = g.enumeration("ProfileReason", profileReasons);

  /**
   * The CAT 1.0 engines the deployment calls, by their roster names, in roster order: a later
   * engine appends, since codes are history (docs/cat/resources.md, `CatEngine`). A name is the
   * deployment's own and is never sent: an engine's identity in CAT is its ref's href.
   *
   * PENDING(N-SURFACE: empty enumeration, lands Wed 16 Dec 04:00Z): an empty roster makes this an
   * uninhabited type, whose relations are empty by construction; no branching on roster size.
   */
  const CatEngine = g.enumeration(
    "CatEngine",
    roster.catEngines.map(({ engine }) => engine),
  );

  /**
   * The hrefs the deployment's engines are named by, each once, in roster order: a closed
   * relation's key is closed ids, so {@link CatEngineRef} is keyed by an href's roster term and
   * holds its text beside it.
   *
   * PENDING(N-SURFACE: empty enumeration, lands Wed 16 Dec 04:00Z): an empty roster makes this an
   * uninhabited type, whose relations are empty by construction; no branching on roster size.
   */
  const CatEngineHref = g.enumeration(
    "CatEngineHref",
    roster.catEngines.flatMap(({ hrefs }) => hrefs),
  );

  /**
   * The engine each href names (docs/cat/resources.md, `CatEngineRef (href) → engine`), with the
   * href's text exactly as a test's `qti-adaptive-engine-ref` writes it (reading
   * `cat-engine-ref`): keyed by the href, so an href names one engine ("One engine an href": a
   * roster that gives one href two engines is refused when the schema compiles, as a closed
   * relation's two rows of one key with different payloads are), and its engine a `CatEngine`'s
   * ("Engine ref rostered", the roster's closed id).
   */
  const CatEngineRef = g.constant(
    "CatEngineRef",
    { engine: CatEngine.one, href: CatEngineHref.one, text: anyText },
    (r) => [r.href],
    roster.catEngines.flatMap(({ engine, hrefs }) =>
      hrefs.map((href) => ({
        engine: CatEngine.one.of(engine),
        href: CatEngineHref.one.of(href),
        text: anyText.of(href),
      })),
    ),
  );

  /**
   * Each registered operator: its class's name as written in `class`, its definition URI, how its
   * value arises and how many operands it takes. Its result is one of three sidecars:
   * {@link OperatorResultValue}, {@link OperatorField}'s fields, or {@link OperatorResultOperand}.
   */
  const CustomOperator = g.constant(
    "CustomOperator",
    {
      arity: g.natural,
      class: OperatorClass.one,
      definition: anyText,
      name: anyText,
      source: ValueSource.one,
    },
    (r) => [r.class],
    roster.operators.map((operator) => ({
      arity: g.natural.of(BigInt(operator.operands.length)),
      class: OperatorClass.one.of(operator.class),
      definition: anyText.of(operator.definition),
      name: anyText.of(operator.class),
      source: ValueSource.one.of(operator.source),
    })),
  );

  /**
   * The one class each definition URI binds, keyed by the definition, which a closed id names by
   * the first class the roster registers under it (a URI is no roster handle: it may pass 63
   * bytes): "A URI that identifies the definition of the custom operator in the global namespace"
   * (ASI Table 5.37.2) identifies one operator, so a roster that registers two classes under one
   * URI gives two rows of one key with different classes, which grizzle refuses as the schema is
   * built, and `qti-custom-operator`'s definition never binds two classes.
   */
  const DefinitionClass = g.constant(
    "DefinitionClass",
    { class: OperatorClass.one, definition: OperatorClass.one },
    (r) => [r.definition],
    roster.operators.map((operator) => ({
      class: OperatorClass.one.of(operator.class),
      definition: OperatorClass.one.of(
        (roster.operators.find((first) => first.definition === operator.definition) ?? operator)
          .class,
      ),
    })),
  );

  /**
   * Each result that is a single value or a container of a base type: its cardinality and its base
   * type.
   */
  const OperatorResultValue = g.constant(
    "OperatorResultValue",
    {
      baseType: BaseType.one,
      cardinality: Cardinality.one,
      class: OperatorClass.one,
    },
    (r) => [r.class],
    roster.operators.flatMap((operator) =>
      operator.result.cardinality === "record" || operator.result.cardinality === "operand"
        ? []
        : [
            {
              baseType: BaseType.one.of(operator.result.baseType),
              cardinality: Cardinality.one.of(operator.result.cardinality),
              class: OperatorClass.one.of(operator.class),
            },
          ],
    ),
  );

  /**
   * Each result of the type one of the operator's operands has, by that operand's name
   * (`when-present`'s `value`).
   */
  const OperatorResultOperand = g.constant(
    "OperatorResultOperand",
    { class: OperatorClass.one, operand: ContractName.one },
    (r) => [r.class],
    roster.operators.flatMap((operator) =>
      operator.result.cardinality === "operand"
        ? [
            {
              class: OperatorClass.one.of(operator.class),
              operand: ContractName.one.of(operator.result.operand),
            },
          ]
        : [],
    ),
  );

  /**
   * Each operand of each registered operator: its rank from 1, the type its slot admits, and its
   * form.
   */
  const OperatorOperand = g.constant(
    "OperatorOperand",
    {
      baseType: SlotBase.one,
      cardinality: SlotCardinality.one,
      class: OperatorClass.one,
      form: OperandForm.one,
      operand: ContractName.one,
      rank: g.natural,
    },
    (r) => [r.class, r.operand],
    roster.operators.flatMap((operator) =>
      operator.operands.map((operand, index) => ({
        baseType: SlotBase.one.of(operand.baseType),
        cardinality: SlotCardinality.one.of(operand.cardinality),
        class: OperatorClass.one.of(operator.class),
        form: OperandForm.one.of(operand.form),
        operand: ContractName.one.of(operand.name),
        rank: g.natural.of(BigInt(index + 1)),
      })),
    ),
  );

  /**
   * Each field of each record result: its base type, and when a reply holds no value of it.
   */
  const OperatorField = g.constant(
    "OperatorField",
    {
      absent: FieldAbsence.one,
      baseType: BaseType.one,
      class: OperatorClass.one,
      field: ContractName.one,
    },
    (r) => [r.class, r.field],
    roster.operators.flatMap((operator) =>
      operator.result.cardinality === "record"
        ? operator.result.fields.map((field) => ({
            absent: FieldAbsence.one.of(field.absent),
            baseType: BaseType.one.of(field.baseType),
            class: OperatorClass.one.of(operator.class),
            field: ContractName.one.of(field.field),
          }))
        : [],
    ),
  );

  /**
   * Each machine grader at its version: the recorded class it implements, its vendor's endpoint
   * and parameters, and its prompt's digest.
   */
  const Grader = g.constant(
    "Grader",
    {
      class: OperatorClass.one,
      effort: anyText,
      endpoint: anyText,
      maxOutputTokens: g.natural,
      prompt: sha256Hex,
      vendor: anyText,
      version: GraderVersion.one,
    },
    (r) => [r.version],
    roster.graders.map((version) => ({
      class: OperatorClass.one.of(version.class),
      effort: anyText.of(version.effort),
      endpoint: anyText.of(version.endpoint),
      maxOutputTokens: g.natural.of(BigInt(version.maxOutputTokens)),
      prompt: sha256Hex.of(promptDigestOf(version)),
      vendor: anyText.of(version.vendor),
      version: GraderVersion.one.of(version.version),
    })),
  );

  /**
   * Each recorded class's grader version in force: its last, in roster order. No row is stored to
   * say so.
   */
  const InForceGrader = g.constant(
    "InForceGrader",
    { class: OperatorClass.one, version: GraderVersion.one },
    (r) => [r.class],
    roster.graders
      .filter(
        (version, index) =>
          !roster.graders
            .slice(index + 1)
            .some((later: GraderVersion) => later.class === version.class),
      )
      .map((version) => ({
        class: OperatorClass.one.of(version.class),
        version: GraderVersion.one.of(version.version),
      })),
  );

  /**
   * The expression base types an operand of each registered base type may have: its own, pantry's
   * `ValueBase` image of it; `unknown`, the type pantry gives a value no declaration of its
   * document types (a record's field, a template's parameter), which a record-bound response's
   * `stringValue` is; and `any`, `qti-null`'s, which fits every slot. A slot of base `any` admits
   * every expression and has no row.
   */
  const FitBase = g.constant(
    "FitBase",
    { baseType: SlotBase.one, value: ValueBase.one },
    (r) => [r.baseType, r.value],
    baseTypes.flatMap((baseType) => [
      { baseType: SlotBase.one.of(baseType), value: ValueBase.one.of(baseType) },
      { baseType: SlotBase.one.of(baseType), value: ValueBase.one.of("any") },
      { baseType: SlotBase.one.of(baseType), value: ValueBase.one.of("unknown") },
    ]),
  );

  /**
   * The expression cardinality an operand of each registered cardinality may have: its own, and
   * `unknown`, `qti-null`'s and an untyped value's, which fits every slot. A slot of cardinality
   * `any` admits every expression and has no row.
   */
  const FitCardinality = g.constant(
    "FitCardinality",
    { cardinality: SlotCardinality.one, value: ValueCardinality.one },
    (r) => [r.cardinality, r.value],
    operandCardinalities
      .filter(
        (cardinality): cardinality is Exclude<typeof cardinality, "any"> => cardinality !== "any",
      )
      .flatMap((cardinality) => [
        {
          cardinality: SlotCardinality.one.of(cardinality),
          value: ValueCardinality.one.of(cardinality),
        },
        {
          cardinality: SlotCardinality.one.of(cardinality),
          value: ValueCardinality.one.of("unknown"),
        },
      ]),
  );

  /**
   * The operand kind each written form is.
   */
  const FormKind = g.constant(
    "FormKind",
    { form: OperandForm.one, kind: OperandKind.one },
    (r) => [r.form, r.kind],
    formKinds.map(({ form, kind }) => ({
      form: OperandForm.one.of(form),
      kind: OperandKind.one.of(kind),
    })),
  );

  const RegistryRoster = levelOver(
    layerName(root, "registryRoster"),
    [qti],
    [
      CustomOperator,
      DefinitionClass,
      OperatorResultValue,
      OperatorResultOperand,
      OperatorOperand,
      OperatorField,
      Grader,
      InForceGrader,
      FitBase,
      FitCardinality,
      FormKind,
      CatEngineRef,
    ],
    [],
  );

  /**
   * Each `qti-custom-operator` whose `definition` is a registered URI, by its place, with that
   * URI's class: pantry's `CustomOperatorDefinition`, the attribute as written, a row only where
   * the operator writes one.
   */
  const operatorDefinitions = g.query("operatorDefinitions", RegistryRoster.layer).rule((r) => {
    const {
      package: pkg,
      path,
      start,
      definition,
    } = r.vars({ definition: CustomOperatorDefinition }).definition;
    const { class: operatorClass } = r.vars({ registered: CustomOperator }).registered;

    return r
      .atom(CustomOperatorDefinition, { definition, package: pkg, path, start })
      .atom(CustomOperator, { class: operatorClass, definition })
      .project({ class: operatorClass, package: pkg, path, start });
  });

  /**
   * Each bound operator, by its place: its `definition` a registered URI and its `class` that URI's
   * class's name; with its class, how its value arises, the processing language it is written in,
   * and its element children's count, each pantry's `CustomOperatorCall`'s.
   */
  const boundOperators = g.query("boundOperators", RegistryRoster.layer).rule((r) => {
    const {
      class: operatorClass,
      package: pkg,
      path,
      start,
    } = r.vars({ bound: operatorDefinitions.bind({}) }).bound;
    const { name, source } = r.vars({ registered: CustomOperator }).registered;
    const { elementChildren, language } = r.vars({ operator: CustomOperatorCall }).operator;

    return r
      .atom(operatorDefinitions.bind({}), { class: operatorClass, package: pkg, path, start })
      .atom(CustomOperator, { class: operatorClass, name, source })
      .atom(CustomOperatorCall, {
        className: name,
        elementChildren,
        language,
        package: pkg,
        path,
        start,
      })
      .project({
        class: operatorClass,
        elementChildren,
        language,
        package: pkg,
        path,
        source,
        start,
      });
  });

  /**
   * Each operand slot of each bound operator: the operator's place, the slot's name, rank, type and
   * form.
   */
  const operandSlots = g.query("operandSlots", RegistryRoster.layer).rule((r) => {
    const {
      class: operatorClass,
      package: pkg,
      path,
      start,
    } = r.vars({ bound: boundOperators.bind({}) }).bound;
    const { baseType, cardinality, form, operand, rank } = r.vars({ slot: OperatorOperand }).slot;

    return r
      .atom(boundOperators.bind({}), { class: operatorClass, package: pkg, path, start })
      .atom(OperatorOperand, { baseType, cardinality, class: operatorClass, form, operand, rank })
      .project({
        baseType,
        cardinality,
        class: operatorClass,
        form,
        operand,
        package: pkg,
        path,
        rank,
        start,
      });
  });

  /**
   * Each operand slot whose operand misfits: the operator's expression child of the slot's rank
   * (pantry's `CustomOperatorOperand`), its type outside the slot's ({@link FitBase},
   * {@link FitCardinality}) where the slot's is not `any`, or its kind not the slot's form's
   * ({@link FormKind}), by the operator's place and the rank: the negation of the fit
   * {@link fittedOperands} states.
   */
  const misfitOperands = g.query("misfitOperands", RegistryRoster.layer).rule((r) => {
    const {
      baseType,
      cardinality,
      form,
      package: pkg,
      path,
      rank,
      start,
    } = r.vars({ slot: operandSlots.bind({}) }).slot;
    const {
      baseType: valueBase,
      cardinality: valueCardinality,
      kind,
    } = r.vars({ operand: CustomOperatorOperand }).operand;

    return r
      .atom(operandSlots.bind({}), { baseType, cardinality, form, package: pkg, path, rank, start })
      .atom(CustomOperatorOperand, {
        baseType: valueBase,
        cardinality: valueCardinality,
        kind,
        operator: start,
        package: pkg,
        path,
        rank,
      })
      .select(
        g.or(
          g.and(
            g.ne(baseType, SlotBase.value.any),
            g.not(g.constantHas(FitBase, { baseType: baseType, value: valueBase })),
          ),
          g.and(
            g.ne(cardinality, SlotCardinality.value.any),
            g.not(
              g.constantHas(FitCardinality, { cardinality: cardinality, value: valueCardinality }),
            ),
          ),
          g.and(
            g.ne(form, OperandForm.value.any),
            g.not(g.constantHas(FormKind, { form: form, kind: kind })),
          ),
        ),
      )
      .project({ operator: start, package: pkg, path, rank });
  });

  /**
   * Each operand slot's operand where it fits: the operator's expression child of the slot's rank,
   * its type fitting the slot's ({@link FitBase}, {@link FitCardinality}), its kind the slot's
   * form's ({@link FormKind}), by the operator's place and the rank, with the operand's own place.
   */
  const fittedOperands = g.query("fittedOperands", RegistryRoster.layer).rule((r) => {
    const {
      baseType,
      cardinality,
      form,
      package: pkg,
      path,
      rank,
      start,
    } = r.vars({ slot: operandSlots.bind({}) }).slot;
    const {
      baseType: valueBase,
      cardinality: valueCardinality,
      kind,
      start: operand,
    } = r.vars({ operand: CustomOperatorOperand }).operand;

    return r
      .atom(operandSlots.bind({}), { baseType, cardinality, form, package: pkg, path, rank, start })
      .atom(CustomOperatorOperand, {
        baseType: valueBase,
        cardinality: valueCardinality,
        kind,
        operator: start,
        package: pkg,
        path,
        rank,
        start: operand,
      })
      .select(
        g.and(
          g.or(
            g.eq(baseType, SlotBase.value.any),
            g.constantHas(FitBase, { baseType: baseType, value: valueBase }),
          ),
          g.or(
            g.eq(cardinality, SlotCardinality.value.any),
            g.constantHas(FitCardinality, { cardinality: cardinality, value: valueCardinality }),
          ),
          g.or(
            g.eq(form, OperandForm.value.any),
            g.constantHas(FormKind, { form: form, kind: kind }),
          ),
        ),
      )
      .project({ form, operand, operator: start, package: pkg, path, rank });
  });

  /**
   * Each `essay` operand that names the response an extended-text interaction of its item binds: a
   * `qti-variable` (pantry's `OperandVariable`) whose identifier names a response declaration of
   * the document, which an extended-text interaction's `response-identifier` binds
   * (`Interaction`).
   */
  const essayOperands = g.query("essayOperands", RegistryRoster.layer).rule((r) => {
    const {
      operator,
      package: pkg,
      path,
      rank,
    } = r.vars({ fitted: fittedOperands.bind({}) }).fitted;
    const { identifier } = r.vars({ reference: OperandVariable }).reference;

    return r
      .atom(fittedOperands.bind({}), {
        form: OperandForm.value.essay,
        operator,
        package: pkg,
        path,
        rank,
      })
      .atom(OperandVariable, { identifier, operator, package: pkg, path, rank })
      .atom(DeclarationName, {
        declarationKind: "response",
        identifier,
        package: pkg,
        path,
      })
      .atom(Interaction, {
        kind: "qti-extended-text-interaction",
        package: pkg,
        path,
        responseIdentifier: identifier,
      })
      .project({ operator, package: pkg, path, rank });
  });

  /**
   * Each `default` operand that names an outcome declaration of its document: a `qti-default`
   * (pantry's `OperandVariable`) of one.
   */
  const defaultOperands = g.query("defaultOperands", RegistryRoster.layer).rule((r) => {
    const {
      operator,
      package: pkg,
      path,
      rank,
    } = r.vars({ fitted: fittedOperands.bind({}) }).fitted;
    const { identifier } = r.vars({ reference: OperandVariable }).reference;

    return r
      .atom(fittedOperands.bind({}), {
        form: OperandForm.value.default,
        operator,
        package: pkg,
        path,
        rank,
      })
      .atom(OperandVariable, { identifier, operator, package: pkg, path, rank })
      .atom(DeclarationName, {
        declarationKind: "outcome",
        identifier,
        package: pkg,
        path,
      })
      .project({ operator, package: pkg, path, rank });
  });

  /**
   * The operand slots of one form that no operand of its form fills, each by its operator's place.
   */
  const unfilled = (
    name: string,
    form: "essay" | "default",
    filled: typeof essayOperands | typeof defaultOperands,
    reason: (typeof profileReasons)[number],
  ) =>
    g.query(name, RegistryRoster.layer).rule((r) => {
      const { package: pkg, path, rank, start } = r.vars({ slot: operandSlots.bind({}) }).slot;

      return r
        .atom(operandSlots.bind({}), {
          form: OperandForm.one.of(form),
          package: pkg,
          path,
          rank,
          start,
        })
        .select(r.antijoin(filled.bind({}), { operator: start, package: pkg, path, rank }))
        .project({ package: pkg, path, reason: ProfileReason.one.of(reason), start });
    });

  /**
   * The essay and default operand slots no operand fills, each a query of OutsideProfile's arm.
   */
  const unfilledEssayQuery = unfilled("unfilledEssays", "essay", essayOperands, "essayOperand");
  const unfilledDefaultQuery = unfilled(
    "unfilledDefaults",
    "default",
    defaultOperands,
    "defaultOperand",
  );
  const unfilledEssays = unfilledEssayQuery.bind({});
  const unfilledDefaults = unfilledDefaultQuery.bind({});

  /**
   * The rules of OutsideProfile, one per arm of its union. The literal-member arm reads only the
   * operand kinds that hold members, a `qti-multiple` and a `qti-ordered`, whose literal form holds
   * only base values.
   */
  const OutsideProfileRules = g
    .query("OutsideProfileRules", RegistryRoster.layer)
    .rule((r) => {
      const { package: pkg, path, start } = r.vars({ operator: CustomOperatorCall }).operator;

      return r
        .atom(CustomOperatorCall, { package: pkg, path, start })
        .select(r.antijoin(operatorDefinitions.bind({}), { package: pkg, path, start }))
        .project({
          package: pkg,
          path,
          reason: ProfileReason.value.unregisteredOperator,
          start,
        });
    })
    .rule((r) => {
      const {
        package: pkg,
        path,
        start,
      } = r.vars({ registered: operatorDefinitions.bind({}) }).registered;

      return r
        .atom(operatorDefinitions.bind({}), { package: pkg, path, start })
        .select(r.antijoin(boundOperators.bind({}), { package: pkg, path, start }))
        .project({ package: pkg, path, reason: ProfileReason.value.operatorClass, start });
    })
    .rule((r) => {
      const {
        class: operatorClass,
        elementChildren,
        package: pkg,
        path,
        start,
      } = r.vars({ bound: boundOperators.bind({}) }).bound;
      const { arity } = r.vars({ declared: CustomOperator }).declared;

      return r
        .atom(boundOperators.bind({}), {
          class: operatorClass,
          elementChildren,
          package: pkg,
          path,
          start,
        })
        .atom(CustomOperator, { arity, class: operatorClass })
        .select(g.ne(elementChildren, arity))
        .project({ package: pkg, path, reason: ProfileReason.value.operatorArity, start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = r.vars({ attribute: CustomOperatorCall }).attribute;

      return r
        .atom(CustomOperatorCall, { hasOpenAttribute: true, package: pkg, path, start })
        .project({ package: pkg, path, reason: ProfileReason.value.operatorAttribute, start });
    })
    .rule((r) => {
      const {
        operator: start,
        package: pkg,
        path,
        rank,
      } = r.vars({ misfit: misfitOperands.bind({}) }).misfit;

      return r
        .atom(misfitOperands.bind({}), { operator: start, package: pkg, path, rank })
        .project({ package: pkg, path, reason: ProfileReason.value.operandType, start });
    })
    .rule((r) => {
      const { package: pkg, path, rank, start } = r.vars({ slot: operandSlots.bind({}) }).slot;

      return r
        .atom(operandSlots.bind({}), { package: pkg, path, rank, start })
        .select(r.antijoin(CustomOperatorOperand, { operator: start, package: pkg, path, rank }))
        .project({ package: pkg, path, reason: ProfileReason.value.operandType, start });
    })
    .rule((r) => {
      const { package: pkg, path, reason, start } = r.vars({ essay: unfilledEssays }).essay;

      return r
        .atom(unfilledEssays, {
          package: pkg,
          path,
          reason,
          start,
        })
        .project({ package: pkg, path, reason, start });
    })
    .rule((r) => {
      const { package: pkg, path, reason, start } = r.vars({ default: unfilledDefaults }).default;

      return r
        .atom(unfilledDefaults, {
          package: pkg,
          path,
          reason,
          start,
        })
        .project({ package: pkg, path, reason, start });
    })
    .rule((r) => {
      const {
        operator,
        package: pkg,
        path,
        rank,
      } = r.vars({ fitted: fittedOperands.bind({}) }).fitted;
      const { kind } = r.vars({ container: CustomOperatorOperand }).container;

      return r
        .atom(fittedOperands.bind({}), {
          form: OperandForm.value.literal,
          operator,
          package: pkg,
          path,
          rank,
        })
        .atom(CustomOperatorOperand, {
          allMembersBaseValue: false,
          kind,
          operator,
          package: pkg,
          path,
          rank,
        })
        .select(g.isIn(kind, [OperandKind.value.multiple, OperandKind.value.ordered]))
        .project({
          package: pkg,
          path,
          reason: ProfileReason.value.literalOperand,
          start: operator,
        });
    })
    .rule((r) => {
      const {
        language,
        package: pkg,
        path,
        start,
      } = r.vars({ bound: boundOperators.bind({}) }).bound;

      return r
        .atom(boundOperators.bind({}), {
          language,
          package: pkg,
          path,
          source: ValueSource.value.recorded,
          start,
        })
        .select(g.ne(language, ExpressionLanguage.value.response))
        .project({ package: pkg, path, reason: ProfileReason.value.recordedPlacement, start });
    });

  /**
   * Each element that puts its document outside this deployment's profile, by its place, with why:
   * valid QTI 3.0.1 that this deployment does not grade (QTI 3.0 Conformance §3: a certified
   * application "must be able to ignore or remove the unsupported data"; §4.4, it may "leave the
   * exchangeable materials unaltered, but not implement the unsupported features"). It refuses
   * nothing: pantry admits every valid document, and the grader serves for credit only an item with
   * no row here (`#ledger/servable.schema.ts` Servable, of the delivery level), so an operator
   * outside the roster, or one whose operands its contract does not admit, never yields a silent
   * score.
   *
   * - `unregisteredOperator`: a `qti-custom-operator` whose `definition` is unwritten or no
   *   registered URI (ASI Table 5.37.2 makes it [0..1]; the profile reads an operator by it
   *   alone).
   * - `operatorClass`: one whose `class` is unwritten or not its definition's class's name, compared
   *   case-sensitively (Table 5.37.1; §7.16, "They are always compared case-sensitively").
   * - `operatorArity`: one whose element children are not exactly its class's operands (Table 5.37.5
   *   admits foreign children beside them, which no registered class reads).
   * - `operatorAttribute`: one that writes an attribute of another namespace (Table 5.37.3,
   *   "sub-classes may add any number of characteristics of their own", which no registered class
   *   reads).
   * - `operandType`: an operand slot of its class whose operand, the expression of its rank, is
   *   missing, or of a type the slot does not admit (its base type the slot's, or `unknown` or
   *   `any`, or any where the slot's is `any`; its cardinality the slot's, or `unknown`, or any
   *   where the slot's is `any`), or written otherwise than the slot's form.
   * - `essayOperand`, `defaultOperand`: an operand of that form that names no response an
   *   extended-text interaction of its item binds, or no outcome declaration.
   * - `literalOperand`: a literal operand written as a `qti-multiple` or `qti-ordered` with a member
   *   that is no `qti-base-value`, so the operand is no fact of the content.
   * - `recordedPlacement`: a recorded class outside response processing, where no attempt's response
   *   exists.
   *
   * A portable custom interaction is in the profile: its module is a file of its own package, which
   * pantry holds at admission (rules `pci-entry-module` and `pci-module-location`), not a
   * registered extension.
   */
  const OutsideProfile = g.derivedRelation("OutsideProfile", (r) => {
    const source = OutsideProfileRules.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { package: row.package, path: row.path, reason: row.reason, start: row.start })
      .project({ package: row.package, path: row.path, reason: row.reason, start: row.start });
  });

  /**
   * Each bound operator, by its place ({@link boundOperators}): what the grader dispatches on, the
   * operator's class, whose arm evaluates it, and how its value arises; a program's walk reads its
   * custom operators' classes here by key (`#ledger/walks.ts`), so it is stored. An operator of a
   * document outside the profile is bound too; the grader serves no such item for credit ({@link
   * OutsideProfile}).
   */
  const BoundOperator = g.derivedRelation("BoundOperator", (r) => {
    const source = boundOperators.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        class: row.class,
        elementChildren: row.elementChildren,
        language: row.language,
        package: row.package,
        path: row.path,
        source: row.source,
        start: row.start,
      })
      .project({
        class: row.class,
        elementChildren: row.elementChildren,
        language: row.language,
        package: row.package,
        path: row.path,
        source: row.source,
        start: row.start,
      });
  });

  /**
   * Each application of a recorded class in an item, by its package, its item's document (`path`,
   * the identity the ledger keys an attempt by, SPEC-AUDIT SV-KEY-01) and the operator's place in
   * that document: what a ledger fact of an attempt names.
   */
  const RecordedApplication = g.derivedRelation("RecordedApplication", (r) => {
    const {
      class: operatorClass,
      package: pkg,
      path,
      start,
    } = r.vars({ bound: boundOperators.bind({}) }).bound;

    return r
      .atom(boundOperators.bind({}), {
        class: operatorClass,
        package: pkg,
        path,
        source: ValueSource.value.recorded,
        start,
      })
      .project({ class: operatorClass, package: pkg, path, start });
  });

  /**
   * Each recorded application's `essay` operand, by its package, its item's document, the
   * operator's place there and the response the operand names (an {@link essayOperands} operand's
   * `qti-variable`, its conditions never restated): the response whose value the application's
   * request reads, so an attempt that leaves it NULL makes no request of it (`rubric-score`,
   * `#registry/operators.ts`: "NULL iff the response is NULL (no request is made)"), which the
   * Delivery level's `PendingApplication` reads.
   */
  const ApplicationResponse = g.derivedRelation("ApplicationResponse", (r) => {
    const { operator, package: pkg, path, rank } = r.vars({ essay: essayOperands.bind({}) }).essay;
    const { identifier } = r.vars({ essayReference: OperandVariable }).essayReference;

    return r
      .atom(essayOperands.bind({}), { operator, package: pkg, path, rank })
      .atom(OperandVariable, { identifier, operator, package: pkg, path, rank })
      .atom(boundOperators.bind({}), {
        package: pkg,
        path,
        source: ValueSource.value.recorded,
        start: operator,
      })
      .project({ identifier, package: pkg, path, start: operator });
  });

  /**
   * Each bound operator's `default` operands, by its package, its item's document, the operator's
   * place and the operand's rank (its class's slot, `OperatorOperand`), with the outcome each names
   * (a {@link defaultOperands} operand's `qti-default`, its conditions never restated): what an
   * evaluator's request reads as the operand's value, the outcome's default in force.
   */
  const ApplicationDefault = g.derivedRelation("ApplicationDefault", (r) => {
    const {
      operator,
      package: pkg,
      path,
      rank,
    } = r.vars({ default: defaultOperands.bind({}) }).default;
    const { identifier } = r.vars({ defaultReference: OperandVariable }).defaultReference;

    return r
      .atom(defaultOperands.bind({}), { operator, package: pkg, path, rank })
      .atom(OperandVariable, { identifier, operator, package: pkg, path, rank })
      .project({ identifier, operator, package: pkg, path, rank });
  });

  /**
   * Each bound operator's `literal` operands written as a `qti-base-value`, by the operator's place
   * and the operand's rank, with the value's text, pantry's `OperandLiteral`, which its base type's
   * lexical space holds (a `qti-null` literal has no row: NULL). A literal is a fact of the
   * content, so it is read here once, never per attempt.
   */
  const ApplicationLiteral = g.derivedRelation("ApplicationLiteral", (r) => {
    const {
      operator,
      package: pkg,
      path,
      rank,
    } = r.vars({ literalOperand: fittedOperands.bind({}) }).literalOperand;
    const { text } = r.vars({ literalText: OperandLiteral }).literalText;

    return r
      .atom(fittedOperands.bind({}), {
        form: OperandForm.value.literal,
        operator,
        package: pkg,
        path,
        rank,
      })
      .atom(OperandLiteral, { operator, package: pkg, path, rank, text })
      .project({ operator, package: pkg, path, rank, text });
  });

  /**
   * Each adaptive section of a test (pantry's `AdaptiveSection`) whose engine ref's href the roster
   * holds, with the engine it names (reading `cat-engine-ref`): the engine its registrations
   * call ("Engine of its ref").
   */
  const CatSectionEngine = g.derivedRelation("CatSectionEngine", (r) => {
    const {
      package: pkg,
      path,
      section,
      engine: text,
    } = r.vars({ rostered: AdaptiveSection }).rostered;
    const { engine } = r.vars({ rosteredRef: CatEngineRef }).rosteredRef;

    return r
      .atom(AdaptiveSection, { engine: text, package: pkg, path, section })
      .atom(CatEngineRef, { engine, text })
      .project({ engine, package: pkg, path, section });
  });

  /**
   * Each adaptive section whose engine ref's href no `CatEngineRef` holds (docs/cat/resources.md,
   * `UnrosteredEngine`): its section is never registered, so every sitting of its test ends that
   * section's session `unavailable` when it reaches it.
   */
  const UnrosteredEngine = g.derivedRelation("UnrosteredEngine", (r) => {
    const {
      package: pkg,
      path,
      section,
      engine: text,
    } = r.vars({ unrostered: AdaptiveSection }).unrostered;

    return r
      .atom(AdaptiveSection, { engine: text, package: pkg, path, section })
      .select(r.antijoin(CatEngineRef, { text }))
      .project({ package: pkg, path, section });
  });

  /**
   * The registry's own level, over the roster's.
   */
  const level = levelOver(
    layerName(root, "registry"),
    [RegistryRoster],
    [
      OutsideProfile,
      BoundOperator,
      RecordedApplication,
      ApplicationResponse,
      ApplicationDefault,
      ApplicationLiteral,
      CatSectionEngine,
      UnrosteredEngine,
    ],
    [],
  );

  /**
   * The declarations the level builds, its base's first: the roster's layer, its own, and every
   * query its relations read.
   */
  const declarations: ReadonlyArray<Declaration> = [
    ...qti.declarations,
    RegistryRoster.layer,
    level.layer,
    operatorDefinitions,
    boundOperators,
    operandSlots,
    misfitOperands,
    fittedOperands,
    essayOperands,
    defaultOperands,
    unfilledEssayQuery,
    unfilledDefaultQuery,
    OutsideProfileRules,
  ];

  return {
    ...level,
    declarations,
    /**
     * The roster's enumerations, by name: types, not relations, so no layer lists them, and a
     * level built on the registry reads them here (`catRegistrationsOf` reads `CatEngine`).
     */
    enumerations: { CatEngine, CatEngineHref, ContractName, GraderVersion, OperatorClass },
  };
};

/**
 * The registry level, the level the ledger is built over: its layer and every relation it holds,
 * its roster's among them.
 */
export type RegistryLevel<Root extends string> = ReturnType<typeof registryOf<Root>>;
