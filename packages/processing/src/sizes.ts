/**
 * The most a variable of a compiled item may hold, whatever its seed, its test's template defaults,
 * its context or the candidate's responses: how many members, how many bits an integer member
 * takes, and how many UTF-16 code units a text member is long ({@link ValueSize}). A page prints a
 * template or outcome value, so this is what bounds the text it prints before any session exists.
 *
 * The bound is an abstract interpretation of the item's template and response processing over
 * those three sizes, flow-insensitive: a variable's size is the join of its declared default and of
 * every rule that sets it, its value, its default or its correct response, wherever the rule
 * stands, so every branch a condition may take, every pass `qti-template-constraint` reruns and
 * every order the rules run in is covered at once. A rule's expression is sized operator by
 * operator from its operands' sizes; an operator with no rule of its own is sized by its static
 * type alone ({@link topOf}), as are the candidate's responses, the context's values, the built-in
 * variables and everything a test level reads. Sets that feed themselves (`X := X + X`) cannot
 * settle on a finite size, and after as many rounds as the item has variables every size still
 * growing is widened to its type's ceiling, which every larger value would pass in the run.
 *
 * The ceilings are the run's own: an integer of at most {@link integerBitBound} bits and a
 * container of at most {@link containerMemberBound} members, past either of which a run fails
 * (reading `engine-size-limit`). A text has no ceiling in the run, so an unbounded one is
 * `Infinity`.
 *
 * @module
 */
import type { Expression, LiteralOr, VariableRef } from "#processing/ir.ts";
import type {
  CompiledItem,
  CompiledItemRef,
  CompiledTest,
  Declaration,
  LookupTable,
  OutcomeRule,
  ResponseRule,
  TemplateRule,
} from "#processing/program.ts";
import { containerMemberBound, integerBitBound } from "#processing/run.ts";
import { singlesOf } from "#processing/value.ts";
import type { Single, Value, ValueType } from "#processing/value.ts";

/**
 * The most a value may hold: `members`, its members (0 for NULL alone, 1 for a single), at most
 * {@link containerMemberBound}; `bits`, the bits of an integer member's magnitude or of a point's
 * coordinate, at most {@link integerBitBound}; and `chars`, the UTF-16 code units of a text member
 * (an identifier, a string or a URI), of either identifier of a pair or of a file's longest part
 * (its digest, its content type or its name), `Infinity` where nothing bounds it. A size says
 * nothing of a float, a duration or a boolean, whose printed text its base type bounds alone.
 */
export interface ValueSize {
  readonly bits: number;
  readonly chars: number;
  readonly members: number;
}

/**
 * A variable's declared type and the most it may hold.
 */
export interface VariableSize {
  readonly size: ValueSize;
  readonly type: ValueType;
}

/**
 * The size of NULL, which holds nothing.
 */
const nothing: ValueSize = { bits: 0, chars: 0, members: 0 };

/**
 * Give the most any value of a type may hold: its cardinality's members (one for a single, the
 * container bound for a container or a record), the integer bound's bits and unbounded text.
 *
 * @param type - The type.
 * @returns Its ceiling.
 */
export const topOf = (type: ValueType): ValueSize => ({
  bits: integerBitBound,
  chars: Number.POSITIVE_INFINITY,
  members: type.cardinality === "single" ? 1 : containerMemberBound,
});

/**
 * The ceiling of an expression whose type only the run knows: any value at all.
 */
const anything: ValueSize = {
  bits: integerBitBound,
  chars: Number.POSITIVE_INFINITY,
  members: containerMemberBound,
};

/**
 * Join two sizes, the most of each.
 *
 * @param left - One size.
 * @param right - The other.
 * @returns The size that holds both.
 */
const join = (left: ValueSize, right: ValueSize): ValueSize => ({
  bits: Math.max(left.bits, right.bits),
  chars: Math.max(left.chars, right.chars),
  members: Math.max(left.members, right.members),
});

/**
 * Hold a size to the run's ceilings, which no value the run computes passes.
 *
 * @param size - The size.
 * @returns It, its members and bits at most the run's bounds.
 */
const held = (size: ValueSize): ValueSize => ({
  bits: Math.min(size.bits, integerBitBound),
  chars: size.chars,
  members: Math.min(size.members, containerMemberBound),
});

/**
 * Give the bits of an integer's magnitude.
 *
 * @param integer - The integer.
 * @returns Its bit length, 0 for 0.
 */
const bitsOf = (integer: bigint): number =>
  integer === 0n ? 0 : (integer < 0n ? -integer : integer).toString(2).length;

/**
 * Give the size of one member.
 *
 * @param single - The member.
 * @returns What it holds.
 */
const singleSize = (single: Single): ValueSize => {
  switch (single.base) {
    case "integer": {
      return { bits: bitsOf(single.value), chars: 0, members: 1 };
    }
    case "point": {
      return {
        bits: Math.max(bitsOf(single.value.x), bitsOf(single.value.y)),
        chars: 0,
        members: 1,
      };
    }
    case "identifier":
    case "string":
    case "uri": {
      return { bits: 0, chars: single.value.length, members: 1 };
    }
    case "pair": {
      return {
        bits: 0,
        chars: Math.max(single.value.first.length, single.value.second.length),
        members: 1,
      };
    }
    case "directedPair": {
      return {
        bits: 0,
        chars: Math.max(single.value.source.length, single.value.target.length),
        members: 1,
      };
    }
    case "file": {
      return {
        bits: 0,
        chars: Math.max(
          single.value.digest.sha256.length,
          single.value.contentType.length,
          single.value.name.length,
        ),
        members: 1,
      };
    }
    case "boolean":
    case "duration":
    case "float": {
      return { bits: 0, chars: 0, members: 1 };
    }
  }
};

/**
 * Give the size of a value: its members' sizes joined, its member count, NULL's nothing. A record's
 * fields are its members.
 *
 * @param value - The value.
 * @returns What it holds.
 */
export const sizeOfValue = (value: Value): ValueSize => {
  if (value.kind === "null") {
    return nothing;
  }

  const singles =
    value.kind === "record" ? value.fields.map((field) => field.value) : singlesOf(value);

  return { ...singles.map(singleSize).reduce(join, nothing), members: singles.length };
};

/**
 * Give the size a lookup table's targets may take, its default among them.
 *
 * @param table - The table.
 * @returns The join of its targets' sizes.
 */
const tableSize = (table: LookupTable): ValueSize =>
  table.entries
    .map((entry) => singleSize(entry.target))
    .reduce(join, singleSize(table.defaultValue));

/**
 * The most bits the integer part of a finite double takes, so the most an integer `qti-round` or
 * `qti-truncate` gives of a float takes: every finite double is below 2^1024.
 *
 * @formatConstant IEEE 754 binary64's largest finite value, (2 − 2^−52) × 2^1023.
 */
const doubleIntegerBits = 1024;

/**
 * Give the most an expression's value may hold, from what each variable it reads may hold.
 *
 * Each operator that copies, gathers, picks, repeats or computes integers is sized from its
 * operands: `qti-base-value` its literal; a variable, its default and its correct response by
 * `read`; `qti-multiple` and `qti-ordered` the sum of their operands' members; `qti-random` and
 * `qti-index` one member of their operand; `qti-delete` its container; `qti-repeat` its operands'
 * members times its literal `number-repeats`; `qti-random-integer` the larger of its bounds' bits;
 * and the integer arithmetic by the bits its result may take. Every other operator is sized by its
 * static type ({@link topOf}), a dynamic one as any value at all, which every value it gives fits.
 *
 * @param expression - The expression.
 * @param read - What a variable it reads may hold.
 * @returns What its value may hold.
 */
export const sizeOfExpression = (
  expression: Expression,
  read: (variable: VariableRef) => ValueSize,
): ValueSize => {
  const written: readonly Expression[] = expression.operands;
  const operands = written.map((operand) => sizeOfExpression(operand, read));
  const most = operands.reduce(join, nothing);
  const members = operands.reduce((n, size) => n + size.members, 0);
  const attributeBits = (attribute: LiteralOr<bigint>): number =>
    attribute.kind === "literal" ? bitsOf(attribute.value) : read(attribute.variable).bits;
  const integer = (bits: number): ValueSize => held({ bits, chars: 0, members: 1 });

  switch (expression.kind) {
    case "base-value": {
      return sizeOfValue(expression.value);
    }
    case "correct":
    case "default":
    case "variable": {
      return read(expression.variable);
    }
    case "null": {
      return nothing;
    }
    case "multiple":
    case "ordered": {
      return held({ ...most, members });
    }
    case "index":
    case "random": {
      return { ...most, members: Math.min(most.members, 1) };
    }
    case "delete": {
      return operands[1] ?? nothing;
    }
    case "repeat": {
      const { numberRepeats } = expression;

      return held({
        ...most,
        members:
          numberRepeats.kind === "literal"
            ? Math.max(0, Number(numberRepeats.value)) * members
            : containerMemberBound,
      });
    }
    case "random-integer": {
      return integer(Math.max(attributeBits(expression.min), attributeBits(expression.max)));
    }
    case "max":
    case "min":
    case "gcd":
    case "integer-modulus": {
      return integer(most.bits);
    }
    case "integer-divide": {
      return integer(operands[0]?.bits ?? 0);
    }
    case "sum": {
      return integer(most.bits + Math.ceil(Math.log2(Math.max(members, 1))) + 1);
    }
    case "subtract": {
      return integer(most.bits + 1);
    }
    case "lcm":
    case "product": {
      return integer(operands.reduce((n, size) => n + size.bits * size.members, 0));
    }
    case "round":
    case "truncate": {
      return integer(Math.max(most.bits, doubleIntegerBits));
    }
    case "container-size": {
      return integer(bitsOf(BigInt(containerMemberBound)));
    }
    case "and":
    case "any-n":
    case "contains":
    case "custom-operator":
    case "divide":
    case "duration-gte":
    case "duration-lt":
    case "equal":
    case "equal-rounded":
    case "field-value":
    case "gt":
    case "gte":
    case "inside":
    case "integer-to-float":
    case "is-null":
    case "lt":
    case "lte":
    case "map-response":
    case "map-response-point":
    case "match":
    case "math-constant":
    case "math-operator":
    case "member":
    case "not":
    case "number-correct":
    case "number-incorrect":
    case "number-presented":
    case "number-responded":
    case "number-selected":
    case "or":
    case "outcome-maximum":
    case "outcome-minimum":
    case "pattern-match":
    case "power":
    case "random-float":
    case "round-to":
    case "stats-operator":
    case "string-match":
    case "substring":
    case "test-variables": {
      return expression.type.kind === "typed" ? topOf(expression.type.type) : anything;
    }
  }
};

/**
 * A rule of template, response or outcome processing.
 */
type Rule = OutcomeRule | ResponseRule | TemplateRule;

/**
 * One way a rule sets a variable: the variable it sets and what it is set to.
 */
interface Setting {
  readonly target: VariableRef;
  readonly size: (read: (variable: VariableRef) => ValueSize) => ValueSize;
}

/**
 * Give the settings one template or response rule makes, at any depth of its conditions: a
 * `set-*` rule's expression, and a lookup's table.
 *
 * @param rule - The rule.
 * @returns Its settings.
 */
const settingsOfRule = (rule: Rule): readonly Setting[] => {
  switch (rule.kind) {
    case "condition": {
      const branches: readonly { readonly rules: readonly Rule[] }[] = rule.branches;

      return [
        ...branches.flatMap((branch) => branch.rules.flatMap(settingsOfRule)),
        ...rule.otherwise.flatMap(settingsOfRule),
      ];
    }
    case "lookup-outcome": {
      const { table, target } = rule;

      return [{ size: () => tableSize(table), target }];
    }
    case "set-correct":
    case "set-default":
    case "set-outcome":
    case "set-template": {
      const { expression, target } = rule;

      return [{ size: (read) => sizeOfExpression(expression, read), target }];
    }
    case "constraint":
    case "exit-response":
    case "exit-template":
    case "exit-test": {
      return [];
    }
  }
};

/**
 * Join two sizes, the most of each: the size that holds every value either holds.
 *
 * @param left - One size.
 * @param right - The other.
 * @returns Their join.
 */
export const joinSizes = (left: ValueSize, right: ValueSize): ValueSize => join(left, right);

/**
 * Settle what each template and outcome variable of a program may hold: its declared default,
 * joined with what `seeds` gives it and with every rule that sets it, settled by rounds, each
 * still growing after as many rounds as the program declares variables widened to its type's
 * ceiling. A variable another program owns, or a response, context or built-in one, holds what
 * `other` says.
 *
 * @param declarations - The program's declarations.
 * @param rules - Its rules.
 * @param seeds - What each variable may hold beside its default and its rules.
 * @param other - What a variable the program does not settle may hold.
 * @returns Each declared variable's type and size, by identifier.
 */
const settle = (
  declarations: ReadonlyMap<string, Declaration>,
  rules: readonly Rule[],
  seeds: ReadonlyMap<string, ValueSize>,
  other: (variable: VariableRef) => ValueSize,
): ReadonlyMap<string, VariableSize> => {
  const settled = (role: VariableRef["role"]): boolean => role === "outcome" || role === "template";
  const sizes = new Map<string, ValueSize>();
  for (const declaration of declarations.values()) {
    if (settled(declaration.role)) {
      sizes.set(
        declaration.identifier,
        join(sizeOfValue(declaration.default), seeds.get(declaration.identifier) ?? nothing),
      );
    }
  }

  const read = (variable: VariableRef): ValueSize =>
    variable.scope === "own" && settled(variable.role)
      ? (sizes.get(variable.identifier) ?? topOf(variable.type))
      : other(variable);
  const settings = rules
    .flatMap(settingsOfRule)
    .filter(({ target }) => target.scope === "own" && settled(target.role));
  const widenAfter = sizes.size + 1;
  const widened = new Set<string>();

  for (let round = 0; ; round += 1) {
    const grown = new Set<string>();
    for (const { size, target } of settings) {
      const identifier = target.scope === "own" ? target.identifier : "";
      if (widened.has(identifier)) {
        continue;
      }

      const was = sizes.get(identifier) ?? nothing;
      const now = held(join(was, size(read)));
      if (now.bits !== was.bits || now.chars !== was.chars || now.members !== was.members) {
        sizes.set(identifier, now);
        grown.add(identifier);
      }
    }

    if (grown.size === 0) {
      break;
    }

    if (round >= widenAfter) {
      for (const identifier of grown) {
        const declaration = declarations.get(identifier);
        sizes.set(identifier, declaration === undefined ? anything : topOf(declaration.type));
        widened.add(identifier);
      }
    }
  }

  return new Map(
    [...declarations.values()].map((declaration) => [
      declaration.identifier,
      {
        size: sizes.get(declaration.identifier) ?? topOf(declaration.type),
        type: declaration.type,
      },
    ]),
  );
};

/**
 * Give the most each template and outcome variable of an item may hold in any session: its
 * declared default joined with every rule of its template and response processing that sets it
 * and with the template default a test's ref may give it ({@link settle}). Every other variable
 * an expression reads holds whatever its type admits ({@link topOf}).
 *
 * @param item - The compiled item.
 * @param templateDefaults - What each template variable's default a test's
 *   `qti-template-default` gives may hold, by identifier, joined over every test that refers to
 *   the item ({@link templateDefaultSizesOf}); empty where none does.
 * @returns Each declared variable's type and size, by identifier; a response, context or built-in
 *   variable's its type's ceiling.
 */
export const valueSizesOf = (
  item: CompiledItem,
  templateDefaults: ReadonlyMap<string, ValueSize>,
): ReadonlyMap<string, VariableSize> =>
  settle(
    item.declarations,
    [...item.templateProcessing, ...item.responseProcessing],
    templateDefaults,
    (variable) => topOf(variable.type),
  );

/**
 * Give what each template default a test's item ref gives its item may hold
 * (`qti-template-default`, §5.152): each expression sized by {@link sizeOfExpression}, every test
 * variable it reads at its type's ceiling.
 *
 * @param ref - The item ref.
 * @returns Each template variable's default's size, by identifier.
 */
export const templateDefaultSizesOf = (ref: CompiledItemRef): ReadonlyMap<string, ValueSize> => {
  const sizes = new Map<string, ValueSize>();
  for (const { expression, template } of ref.templateDefaults) {
    const size = sizeOfExpression(expression, (variable) => topOf(variable.type));
    sizes.set(template, join(sizes.get(template) ?? nothing, size));
  }

  return sizes;
};

/**
 * Give the most each outcome variable of a test may hold in any sitting: its declared default
 * joined with every rule of its outcome processing that sets it ({@link settle}). A member's
 * variable it reads holds what that member's item may hold ({@link valueSizesOf}, under its ref's
 * template defaults), and every other variable, a member's weighted read or a `qti-test-variables`
 * gathering among them, whatever its type admits.
 *
 * @param test - The compiled test.
 * @returns Each declared variable's type and size, by identifier.
 */
export const testValueSizesOf = (test: CompiledTest): ReadonlyMap<string, VariableSize> => {
  const members = new Map(
    test.itemRefs.map((ref) => [
      ref.identifier,
      valueSizesOf(ref.item, templateDefaultSizesOf(ref)),
    ]),
  );

  return settle(test.declarations, test.outcomeProcessing, new Map(), (variable) =>
    variable.scope === "member" && variable.weight === undefined
      ? (members.get(variable.item)?.get(variable.variable)?.size ?? topOf(variable.type))
      : topOf(variable.type),
  );
};
