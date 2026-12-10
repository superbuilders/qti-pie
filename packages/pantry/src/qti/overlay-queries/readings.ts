/**
 * The readings of a test's variable references (information model §7.47 and §2.8.5; spec readings
 * `prefixed-variable-references`, `section-document`, `dotted-reference`,
 * `test-identifier-namespace`, `numbered-reference`, `prefixed-built-in-variables`,
 * `variable-mapping-adds-name`, `mapping-and-default-names` and `test-setter-scope`): what each
 * name a test's processing makes names, read over the assembled test.
 *
 * A reference written in a document a test places (the test itself, a section document a section
 * ref places, a rule fragment an include splices) resolves once for each test that places it
 * (reading `section-document`). It names, by reading `dotted-reference`, exactly one of:
 *
 * - **unsplit**, a variable of the test: one the test declares, or one of its built-ins (`duration`
 *   and `QTI_CONTEXT`, reading `duration-variable-type`);
 * - **split**, `SCOPE.VAR`: an item ref of the test and a variable of its item, one the item
 *   declares, one of an item's built-ins (reading `prefixed-built-in-variables`) or a name a
 *   variable mapping of the item ref gives one of the item's outcomes (reading
 *   `variable-mapping-adds-name`), any name through an item ref that names no item document, an LTI
 *   link or an href outside the package, read unchecked (reading `mapping-and-default-names`), save
 *   through one that names another package's item by `qti-package:`, whose name "Variable declared"
 *   holds to the item in its own package ({@link ForeignReading}); or a test part, a section or a
 *   section ref and its built-in `duration` (§2.8.5: "The values of these durations can be refered
 *   to during outcome-processing by using the variable name duration prefixed with the identifier
 *   of the part or section followed by the period character");
 * - **numbered**, `SCOPE.N.VAR`: an item ref a selection with replacement can repeat, an instance
 *   number at least 1 and a variable of its item (reading `numbered-reference`), as the importer
 *   states it (`NumberedReading`).
 *
 * Each placement of a name's scope is a reading of its own, so a name a section document placed
 * twice supplies is read twice, and refused as ambiguous (reading `test-identifier-namespace`). A
 * setter's `identifier` names a variable of its own document alone, so its split and numbered
 * readings count for nothing (reading `test-setter-scope`). A braced reference that names no
 * variable is a string value (reading `braced-pattern-string`), and needs no reading.
 *
 * The laws: **"Prefixed reference"** (reading `dotted-reference`), at most one reading of each
 * placed reference; **"Variable declared"** (`variable-declared`) over a test's assembly, at least
 * one; **"Variable kind"** over an item variable a prefixed reading names (reading
 * `test-prefixed-response-reads`); **"Weighted variable"**, a weight only on a reading through an
 * item ref (§7.47.2: "Weights are defined only in the test context ... and only when the item
 * identifier prefixing technique (see above) is being used to look up the value of an item
 * variable"); and the proofs of every stated numbered and link reading.
 *
 * A placed reference's one reading through a scope types it under the test (spec reading
 * `weighted-test-variables`): it is `read` (`PlacedVariableRef` of `#pantry/qti/expressions.ts`),
 * typed as the variable its reading names, an item's declaration of it or a variable mapping's
 * source declaration (`readDeclarations`, which `PlacedVariableDeclaration` of
 * `#pantry/qti/overlay-queries/reference.ts` types it by), an item's built-in ({@link ItemRead}) or
 * a scope's `duration` ({@link ScopeDurationRead}), each under each placement of its document, so a
 * document two tests place is typed in each.
 */
import * as g from "@bjornpagen/grizzle";
import { BuiltInVariable } from "#pantry/grammar/install.ts";
import { Attribute, namingPattern } from "#pantry/qti/attributes.ts";
import { ReferenceDeclaration } from "#pantry/qti/expression-types.ts";
import { builtIns, PlacedVariableRef, VariableRef } from "#pantry/qti/expressions.ts";
import { NamedDeclaration, QtiViews } from "#pantry/qti/names.ts";
import { Node } from "#pantry/qti/node.ts";
import { placedDocuments } from "#pantry/qti/overlay-queries/expression.ts";
import {
  assembledReplaceableRows,
  structureNodeRows,
  testInstances,
  variableMappingRows,
} from "#pantry/qti/overlay-queries/tests.ts";
import { PackageItemRef } from "#pantry/qti/package.ts";
import { ItemRefDocument } from "#pantry/qti/tests.ts";
import { setterKinds } from "#pantry/vocab/terms/expression-types.ts";
import {
  itemKind,
  itemRefKind,
  partKind,
  sectionKind,
  sectionRefKind,
  testKind,
} from "#pantry/vocab/terms/tests.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { keyedIdentifier, QtiIdentifier } from "#pantry/qti/limits.ts";

/**
 * The built-in variables of a root's processing, by name (`BuiltInVariable`, reading
 * `duration-variable-type`).
 *
 * @param root - The root kind.
 * @returns The names.
 */
const builtInsOf = (root: string): readonly string[] =>
  BuiltInVariable.rows.filter((row) => row.root === root).map(({ variable }) => variable);

/**
 * A test's built-in variables: `duration` and `QTI_CONTEXT`.
 */
const testBuiltIns = builtInsOf(testKind);

/**
 * An item's built-in variables, which a prefixed reading reaches through its item ref (reading
 * `prefixed-built-in-variables`): `numAttempts`, `duration`, `completionStatus` and `QTI_CONTEXT`.
 */
const itemBuiltIns = builtInsOf(itemKind);

/**
 * The item built-ins {@link TestReading} spells one rule each for, since a query's head names each
 * by a constant: exactly {@link itemBuiltIns}, which loading this module checks, so a built-in the
 * grammar gains or drops fails here, naming the rules to add or drop.
 */
const spelledItemBuiltIns = ["numAttempts", "duration", "completionStatus", "QTI_CONTEXT"] as const;

if (
  spelledItemBuiltIns.length !== itemBuiltIns.length ||
  spelledItemBuiltIns.some((name) => !itemBuiltIns.includes(name))
) {
  throw new Error(
    `TestReading spells a rule for each of the item built-ins ${spelledItemBuiltIns.join(", ")}, and the grammar's BuiltInVariable lists ${itemBuiltIns.join(", ")} under an item. Give TestReading one rule per item built-in.`,
  );
}

/**
 * The scopes whose `duration` a prefixed reading names (§2.8.5): a test part, a section, and a
 * section ref, the facade of its placement (§7.5, reading `test-identifier-namespace`).
 */
const durationScopes = [partKind, sectionKind, sectionRefKind] as const;

/**
 * The table readers whose `identifier` claims a table of the variable it names: a map response its
 * `qti-mapping` and a map response point its `qti-area-mapping` (§7.22, §6.9.46).
 */
const mappedReaders = ["qti-map-response", "qti-map-response-point"] as const;

/**
 * The tables {@link mappedReaders} claim.
 */
const mappedTables = ["qti-mapping", "qti-area-mapping"] as const;

/**
 * Each variable reference written in a document a test places, by the test and the reference, with
 * its name, its element's kind and whether it is braced: what reads each name across the test.
 */
const placedReferences = g.query(QtiViews).rule((r) => {
  const { assembly, package: pkg, path } = g.v(testInstances, "instance");
  const { attribute, before, identifier, start } = g.v(VariableRef, "reference");
  const { kind } = g.v(Node, "element");

  return r
    .match(testInstances, { assembly, package: pkg, path })
    .match(VariableRef, { attribute, before, identifier, package: pkg, path, start })
    .match(Node, { kind, package: pkg, path, start })
    .find({ assembly, attribute, before, identifier, kind, package: pkg, path, start });
});

/**
 * The placed references that need a reading, by the test and the reference: every one but a braced
 * one, which names no variable where none of its name resolves and is then a string value (reading
 * reading `braced-pattern-string`).
 */
const PlacedTestReference = g.derived(
  "PlacedTestReference",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      before,
      package: pkg,
      path,
      start,
    } = g.v(placedReferences, "reference");

    return r
      .match(placedReferences, { assembly, attribute, before, package: pkg, path, start })
      .where(r.ne(before, "{"))
      .find({ assembly, attribute, package: pkg, path, start });
  }),
);

/**
 * The placed references that read prefixes, every one but a setter's `identifier` (reading
 * `test-setter-scope`).
 */
const prefixingReferences = g
  .query(QtiViews)
  .rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      kind,
      package: pkg,
      path,
      start,
    } = g.v(placedReferences, "reference");

    return r
      .match(placedReferences, { assembly, attribute, identifier, kind, package: pkg, path, start })
      .where(g.Logic.not(r.in(kind, setterKinds)))
      .find({ assembly, attribute, identifier, kind, package: pkg, path, start });
  })
  .rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      kind,
      package: pkg,
      path,
      start,
    } = g.v(placedReferences, "reference");

    return r
      .match(placedReferences, { assembly, attribute, identifier, kind, package: pkg, path, start })
      .where(r.ne(attribute, "identifier"))
      .find({ assembly, attribute, identifier, kind, package: pkg, path, start });
  });

/**
 * Each scope a placed reference may be read through, by the test and the scope's placement: an
 * item ref, a test part, a section or a section ref of a document the test places, with its
 * identifier and kind.
 */
const assembledScopes = g.query(QtiViews).rule((r) => {
  const { assembly, instance, package: pkg, path } = g.v(testInstances, "instance");
  const { identifier, kind, start } = g.v(structureNodeRows, "scope");

  return r
    .match(testInstances, { assembly, instance, package: pkg, path })
    .match(structureNodeRows, { identifier, kind, package: pkg, path, start })
    .find({ assembly, identifier, instance, kind, package: pkg, path, start });
});

/**
 * Each item ref of a test's assembly beside the item document it names, by the test and the item
 * ref's placement.
 */
const assembledItems = g.query(QtiViews).rule((r) => {
  const { assembly, identifier, instance, package: pkg, path, start } = g.v(assembledScopes, "ref");
  const { target: item } = g.v(ItemRefDocument, "item");

  return r
    .match(assembledScopes, {
      assembly,
      identifier,
      instance,
      kind: itemRefKind,
      package: pkg,
      path,
      start,
    })
    .match(ItemRefDocument, { package: pkg, path, start, target: item })
    .find({ assembly, identifier, instance, item, package: pkg, path, start });
});

/**
 * The variables each item ref of a test's assembly names through its item, by the test, the item
 * ref's placement and the variable's name, with the item ref's identifier and the kind of the
 * declaration a declared or mapped one reads: each the item declares (§7.47), and each a variable
 * mapping of the item ref gives one of the item's outcomes (§7.48, reading
 * `variable-mapping-adds-name`). The item ref's document is its placement's, so it is no field.
 */
const itemVariables = g
  .query(QtiViews)
  .rule((r) => {
    const {
      assembly,
      identifier: scopeName,
      instance,
      item,
      package: pkg,
      start,
    } = g.v(assembledItems, "ref");
    const { declarationKind, identifier: variable } = g.v(NamedDeclaration, "declaration");

    return r
      .match(assembledItems, {
        assembly,
        identifier: scopeName,
        instance,
        item,
        package: pkg,
        start,
      })
      .match(NamedDeclaration, {
        declarationKind,
        identifier: variable,
        package: pkg,
        path: item,
      })
      .find({ assembly, declarationKind, instance, package: pkg, scopeName, start, variable });
  })
  .rule((r) => {
    const {
      assembly,
      identifier: scopeName,
      instance,
      item,
      package: pkg,
      path,
      start,
    } = g.v(assembledItems, "ref");
    const { source, target: variable } = g.v(variableMappingRows, "mapping");
    const { declarationKind } = g.v(NamedDeclaration, "declaration");

    return r
      .match(assembledItems, {
        assembly,
        identifier: scopeName,
        instance,
        item,
        package: pkg,
        path,
        start,
      })
      .match(variableMappingRows, { package: pkg, path, ref: start, source, target: variable })
      .match(NamedDeclaration, {
        declarationKind,
        identifier: source,
        package: pkg,
        path: item,
      })
      .find({
        assembly,
        declarationKind,
        instance,
        package: pkg,
        scopeName,
        start,
        variable: keyedIdentifier(variable),
      });
  });

/**
 * The item refs of a test's assembly that name no item document, an LTI link or an href outside the
 * package, by the test and the item ref's placement: a prefixed reading through one names a
 * variable the package declares nowhere, and is read unchecked (spec reading
 * `mapping-and-default-names`).
 */
const linkScopes = g.query(QtiViews).rule((r) => {
  const { assembly, identifier, instance, package: pkg, path, start } = g.v(assembledScopes, "ref");

  return r
    .match(assembledScopes, {
      assembly,
      identifier,
      instance,
      kind: itemRefKind,
      package: pkg,
      path,
      start,
    })
    .where(r.not(ItemRefDocument, { package: pkg, path, start }))
    .find({ assembly, identifier, instance, package: pkg, path, start });
});

/**
 * The patterns of a numbered reading's instance number: all digits, and at least 1 (reading
 * `numbered-reference`: "its number is all digits and at least 1, the first instance being 1").
 */
const instanceNumber = g.Text.pattern("^0*[1-9][0-9]*$");

/**
 * The numbered readings of each placed reference (information model §7.47: "a number that denotes
 * the instance's place in the sequence of the item's instantiation is inserted between the item
 * variable identifier and the item variable, separated by a period character"; spec reading
 * `numbered-reference`), by the test, the reference and the reading's scope and number: through
 * each item ref of the test's assembly a selection with replacement can repeat
 * (`assembledReplaceableRows`), the reference's name the item ref's identifier, a period, an
 * instance number at least 1 (all digits), a period and a variable its item names: one it declares
 * or a mapping of the ref gives ({@link itemVariables}), one of an item's built-ins, or any through
 * an item ref that names no item document (reading `mapping-and-default-names`). The name is cut
 * by its prefixes (`r.rest`), never at every period, since an identifier may hold one. The number
 * is held as a `QtiIdentifier` under its own match, whose other arm the rule's `where` never lets
 * stand.
 */
const numberedReadingRows = g
  .query(QtiViews)
  .rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      instance: scopeInstance,
      path: scopePath,
      start: scope,
    } = g.v(assembledReplaceableRows, "scope");
    const { identifier: scopeName } = g.v(structureNodeRows, "named");
    const { rest } = g.v(r.rest(identifier, g.Text.concat(scopeName, ".")), "after");
    const number = g.Text.cutBefore(rest, ".");
    const { rest: variable } = g.v(r.rest(rest, g.Text.concat(number, ".")), "variable");
    const { variable: target } = g.v(itemVariables, "target");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(assembledReplaceableRows, {
        assembly,
        instance: scopeInstance,
        package: pkg,
        path: scopePath,
        start: scope,
      })
      .match(structureNodeRows, {
        identifier: scopeName,
        package: pkg,
        path: scopePath,
        start: scope,
      })
      .match(r.rest(identifier, g.Text.concat(scopeName, ".")), { rest })
      .where(g.Text.matches(number, instanceNumber))
      .match(r.rest(rest, g.Text.concat(number, ".")), { rest: variable })
      .where(r.ne(variable, ""))
      .match(itemVariables, {
        assembly,
        instance: scopeInstance,
        package: pkg,
        start: scope,
        variable: target,
      })
      .where(r.eq(g.Type.base(target), variable))
      .find({
        assembly,
        attribute,
        number: g.Logic.when(
          g.Text.matches(number, instanceNumber),
          (digits) => keyedIdentifier(digits),
          g.Type.literal(QtiIdentifier, "1"),
        ),
        package: pkg,
        path,
        scope,
        scopeInstance,
        scopePath,
        start,
        variable: keyedIdentifier(variable),
      });
  })
  .rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      instance: scopeInstance,
      path: scopePath,
      start: scope,
    } = g.v(assembledReplaceableRows, "scope");
    const { identifier: scopeName } = g.v(structureNodeRows, "named");
    const { rest } = g.v(r.rest(identifier, g.Text.concat(scopeName, ".")), "after");
    const number = g.Text.cutBefore(rest, ".");
    const { rest: variable } = g.v(r.rest(rest, g.Text.concat(number, ".")), "variable");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(assembledReplaceableRows, {
        assembly,
        instance: scopeInstance,
        package: pkg,
        path: scopePath,
        start: scope,
      })
      .match(structureNodeRows, {
        identifier: scopeName,
        package: pkg,
        path: scopePath,
        start: scope,
      })
      .match(r.rest(identifier, g.Text.concat(scopeName, ".")), { rest })
      .where(g.Text.matches(number, instanceNumber))
      .match(r.rest(rest, g.Text.concat(number, ".")), { rest: variable })
      .where(r.ne(variable, ""))
      .match(assembledItems, {
        assembly,
        instance: scopeInstance,
        package: pkg,
        path: scopePath,
        start: scope,
      })
      .where(r.in(variable, itemBuiltIns))
      .find({
        assembly,
        attribute,
        number: g.Logic.when(
          g.Text.matches(number, instanceNumber),
          (digits) => keyedIdentifier(digits),
          g.Type.literal(QtiIdentifier, "1"),
        ),
        package: pkg,
        path,
        scope,
        scopeInstance,
        scopePath,
        start,
        variable: keyedIdentifier(variable),
      });
  })
  .rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      instance: scopeInstance,
      path: scopePath,
      start: scope,
    } = g.v(assembledReplaceableRows, "scope");
    const { identifier: scopeName } = g.v(structureNodeRows, "named");
    const { rest } = g.v(r.rest(identifier, g.Text.concat(scopeName, ".")), "after");
    const number = g.Text.cutBefore(rest, ".");
    const { rest: variable } = g.v(r.rest(rest, g.Text.concat(number, ".")), "variable");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(assembledReplaceableRows, {
        assembly,
        instance: scopeInstance,
        package: pkg,
        path: scopePath,
        start: scope,
      })
      .match(structureNodeRows, {
        identifier: scopeName,
        package: pkg,
        path: scopePath,
        start: scope,
      })
      .match(r.rest(identifier, g.Text.concat(scopeName, ".")), { rest })
      .where(g.Text.matches(number, instanceNumber))
      .match(r.rest(rest, g.Text.concat(number, ".")), { rest: variable })
      .where(r.ne(variable, ""))
      .match(linkScopes, {
        assembly,
        instance: scopeInstance,
        package: pkg,
        path: scopePath,
        start: scope,
      })
      .find({
        assembly,
        attribute,
        number: g.Logic.when(
          g.Text.matches(number, instanceNumber),
          (digits) => keyedIdentifier(digits),
          g.Type.literal(QtiIdentifier, "1"),
        ),
        package: pkg,
        path,
        scope,
        scopeInstance,
        scopePath,
        start,
        variable: keyedIdentifier(variable),
      });
  });

/**
 * Each stated numbered reading, as a relation of `Qti` ({@link numberedReadingRows}).
 */
const NumberedReading = g.derived("NumberedReading", numberedReadingRows);

/**
 * The link readings of each placed reference through an item ref of the test's assembly that names
 * no item document, an LTI link or an href outside the package (spec reading
 * `mapping-and-default-names`): the reference's name the item ref's identifier, a period and an
 * NCName, as every variable's identifier is (`IdentifierDType`, §4.5.1), which no declaration of
 * the package can check.
 */
const linkReadingRows = g.query(QtiViews).rule((r) => {
  const {
    assembly,
    attribute,
    identifier,
    package: pkg,
    path,
    start,
  } = g.v(prefixingReferences, "reference");
  const {
    identifier: scopeName,
    instance: scopeInstance,
    path: scopePath,
    start: scope,
  } = g.v(linkScopes, "scope");
  const { rest: variable } = g.v(r.rest(identifier, g.Text.concat(scopeName, ".")), "after");

  return r
    .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
    .match(linkScopes, {
      assembly,
      identifier: scopeName,
      instance: scopeInstance,
      package: pkg,
      path: scopePath,
      start: scope,
    })
    .match(r.rest(identifier, g.Text.concat(scopeName, ".")), { rest: variable })
    .where(g.Text.matches(variable, namingPattern))
    .find({
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopeInstance,
      scopePath,
      start,
      variable: keyedIdentifier(variable),
    });
});

/**
 * Each stated link reading, as a relation of `Qti` ({@link linkReadingRows}).
 */
const LinkReading = g.derived("LinkReading", linkReadingRows);

/**
 * Every reading of every placed reference that resolves, by the test, the reference, and the
 * reading's scope (its placement and element, the test document's node 0 for an unsplit reading)
 * and its variable's name: what "Prefixed reference" keys and "Variable declared" holds every
 * placed reference to (readings `dotted-reference`, `test-identifier-namespace`,
 * `numbered-reference`, `prefixed-built-in-variables`, `variable-mapping-adds-name`,
 * `mapping-and-default-names` and `test-setter-scope`). The scope's placement names its document,
 * so the document is no field ({@link scopedReadingRows}).
 */
const testReadingRows = g
  .query(QtiViews)
  .rule((r) => {
    /**
     * Unsplit, declared by the test.
     */
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(placedReferences, "reference");

    return r
      .match(placedReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(NamedDeclaration, { identifier, package: pkg, path: assembly })
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope: 0n,
        scopeInstance: 0n,
        start,
        variable: identifier,
      });
  })
  .rule((r) => {
    /**
     * Unsplit, a built-in of the test.
     */
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(placedReferences, "reference");

    return r
      .match(placedReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .where(r.in(identifier, testBuiltIns))
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope: 0n,
        scopeInstance: 0n,
        start,
        variable: identifier,
      });
  })
  .rule((r) => {
    /**
     * Split, a variable an item ref's item declares or a mapping names.
     */
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      instance: scopeInstance,
      scopeName,
      start: scope,
      variable,
    } = g.v(itemVariables, "variable");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(itemVariables, {
        assembly,
        instance: scopeInstance,
        package: pkg,
        scopeName,
        start: scope,
        variable,
      })
      .where(r.eq(identifier, g.Text.concat(g.Text.concat(scopeName, "."), variable)))
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable,
      });
  })
  .rule((r) => {
    /**
     * Split, the item built-in numAttempts through its item ref.
     */
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      identifier: scopeName,
      instance: scopeInstance,
      start: scope,
    } = g.v(assembledItems, "ref");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(assembledItems, {
        assembly,
        identifier: scopeName,
        instance: scopeInstance,
        package: pkg,
        start: scope,
      })
      .where(r.eq(identifier, g.Text.concat(scopeName, ".numAttempts")))
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable: g.Type.literal(QtiIdentifier, "numAttempts"),
      });
  })
  .rule((r) => {
    /**
     * Split, the item built-in duration through its item ref.
     */
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      identifier: scopeName,
      instance: scopeInstance,
      start: scope,
    } = g.v(assembledItems, "ref");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(assembledItems, {
        assembly,
        identifier: scopeName,
        instance: scopeInstance,
        package: pkg,
        start: scope,
      })
      .where(r.eq(identifier, g.Text.concat(scopeName, ".duration")))
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable: g.Type.literal(QtiIdentifier, "duration"),
      });
  })
  .rule((r) => {
    /**
     * Split, the item built-in completionStatus through its item ref.
     */
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      identifier: scopeName,
      instance: scopeInstance,
      start: scope,
    } = g.v(assembledItems, "ref");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(assembledItems, {
        assembly,
        identifier: scopeName,
        instance: scopeInstance,
        package: pkg,
        start: scope,
      })
      .where(r.eq(identifier, g.Text.concat(scopeName, ".completionStatus")))
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable: g.Type.literal(QtiIdentifier, "completionStatus"),
      });
  })
  .rule((r) => {
    /**
     * Split, the item built-in QTI_CONTEXT through its item ref.
     */
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      identifier: scopeName,
      instance: scopeInstance,
      start: scope,
    } = g.v(assembledItems, "ref");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(assembledItems, {
        assembly,
        identifier: scopeName,
        instance: scopeInstance,
        package: pkg,
        start: scope,
      })
      .where(r.eq(identifier, g.Text.concat(scopeName, ".QTI_CONTEXT")))
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable: g.Type.literal(QtiIdentifier, "QTI_CONTEXT"),
      });
  })
  .rule((r) => {
    /**
     * Split, through an item ref that names no item document, as the importer states it.
     */
    const {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopeInstance,
      start,
      variable,
    } = g.v(linkReadingRows, "link");

    return r
      .match(linkReadingRows, {
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable,
      })
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable,
      });
  })
  .rule((r) => {
    /**
     * Split, a part's, a section's or a section ref's duration.
     */
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      identifier: scopeName,
      instance: scopeInstance,
      kind,
      start: scope,
    } = g.v(assembledScopes, "scope");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(assembledScopes, {
        assembly,
        identifier: scopeName,
        instance: scopeInstance,
        kind,
        package: pkg,
        start: scope,
      })
      .where(r.in(kind, durationScopes), r.eq(identifier, g.Text.concat(scopeName, ".duration")))
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable: g.Type.literal(QtiIdentifier, "duration"),
      });
  })
  .rule((r) => {
    /**
     * Numbered, as the importer states it and the laws below prove it.
     */
    const {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopeInstance,
      start,
      variable,
    } = g.v(numberedReadingRows, "numbered");

    return r
      .match(numberedReadingRows, {
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable,
      })
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable,
      });
  });

/**
 * {@link testReadingRows} as a relation of `Qti`, which "Prefixed reference" keys and "Variable
 * declared" holds every placed reference to: each reading's scope by its placement and element
 * alone, since its placement, `scopeInstance`, names its document, and its variable a
 * `QtiIdentifier`, as every variable a reading names is: an item's or a test's declared
 * identifier, a built-in, a variable mapping's target ({@link itemVariables}) or a numbered or
 * linked reading's own, each held within `identifierBytes` where a document writes it ("Key text
 * bound").
 */
const TestReading = g.derived(
  "TestReading",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopeInstance,
      start,
      variable,
    } = g.v(testReadingRows, "reading");

    return r
      .match(testReadingRows, {
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable,
      })
      .find({
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopeInstance,
        start,
        variable,
      });
  }),
);

/**
 * Each reading of {@link testReadingRows} beside its scope's document, `scopePath`, the document
 * its placement places: what a reading whose scope is an element of that document (an item ref, a
 * test part, a section or a section ref) is read through. The test document's own placement, 0,
 * places the test, so an unsplit reading's scope is the test document's node 0.
 */
const scopedReadingRows = g.query(QtiViews).rule((r) => {
  const {
    assembly,
    attribute,
    package: pkg,
    path,
    scope,
    scopeInstance,
    start,
    variable,
  } = g.v(testReadingRows, "reading");
  const { path: scopePath } = g.v(testInstances, "placement");

  return r
    .match(testReadingRows, {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopeInstance,
      start,
      variable,
    })
    .match(testInstances, { assembly, instance: scopeInstance, package: pkg, path: scopePath })
    .find({
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopeInstance,
      scopePath,
      start,
      variable,
    });
});

/**
 * Each weighted `qti-variable` placed in a test's assembly, by the test and the variable's place:
 * one that writes a `weight-identifier`.
 */
const PlacedWeightedVariable = g.derived(
  "PlacedWeightedVariable",
  g.query(QtiViews).rule((r) => {
    const { assembly, package: pkg, path } = g.v(testInstances, "instance");
    const { start } = g.v(Attribute, "weight");

    return r
      .match(testInstances, { assembly, package: pkg, path })
      .match(Attribute, {
        kind: "qti-variable",
        name: "weight-identifier",
        package: pkg,
        path,
        start,
      })
      .find({ assembly, package: pkg, path, start });
  }),
);

/**
 * The placed references whose reading resolves through an item ref, by the test and the
 * reference's element: a split or numbered reading whose scope is an item ref.
 */
const ItemScopedReading = g.derived(
  "ItemScopedReading",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopePath,
      start,
    } = g.v(scopedReadingRows, "reading");

    return r
      .match(scopedReadingRows, {
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopePath,
        start,
      })
      .match(Node, { kind: itemRefKind, package: pkg, path: scopePath, start: scope })
      .where(r.eq(attribute, "identifier"))
      .find({ assembly, package: pkg, path, start });
  }),
);

/**
 * The prefixed readings of a reference by `identifier` that name an item variable a declaration
 * declares, by the test and the reference, with the reference's element kind and the declaration's
 * kind: what "Variable kind" holds to the declaration kinds the element may name (reading
 * `test-prefixed-response-reads`: it "binds a prefixed name as it binds an unprefixed one").
 */
const PrefixedDeclaration = g.derived(
  "PrefixedDeclaration",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      kind,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const {
      declarationKind,
      instance: scopeInstance,
      scopeName,
      start: scope,
      variable,
    } = g.v(itemVariables, "variable");

    return r
      .match(prefixingReferences, {
        assembly,
        attribute,
        identifier,
        kind,
        package: pkg,
        path,
        start,
      })
      .match(itemVariables, {
        assembly,
        declarationKind,
        instance: scopeInstance,
        package: pkg,
        scopeName,
        start: scope,
        variable,
      })
      .where(
        r.eq(attribute, "identifier"),
        r.eq(identifier, g.Text.concat(g.Text.concat(scopeName, "."), variable)),
      )
      .find({ assembly, attribute, declarationKind, kind, package: pkg, path, start });
  }),
);

/**
 * The type a built-in variable of a root stands as ({@link builtIns}).
 *
 * @param root - The root's kind.
 * @param variable - The built-in's name.
 * @returns Its base type and cardinality.
 * @throws {Error} When the root holds no built-in of the name, which the grammar's `BuiltInVariable`
 *   gives every name this module reads: a defect of the module.
 */
const builtInTypeOf = (root: string, variable: string) => {
  const found = builtIns.find((row) => row.root === root && row.variable === variable);
  if (found === undefined) {
    throw new Error(
      `The grammar's BuiltInVariable lists no ${variable} under ${root}, which the readings type. Read a built-in BuiltInVariable lists.`,
    );
  }

  return found;
};

/**
 * Each read placed reference of a test's assembly beside each of its readings (`TestReading`), by
 * the placed reference, with its type and the reading's scope, its placement and document, and
 * variable: what its proofs read.
 */
const readRows = g.query(QtiViews).rule((r) => {
  const {
    assembly,
    attribute,
    baseType,
    cardinality,
    instance,
    package: pkg,
    path,
    start,
  } = g.v(PlacedVariableRef, "placed");
  const { scope, scopeInstance, scopePath, variable } = g.v(scopedReadingRows, "reading");

  return r
    .match(PlacedVariableRef, {
      assembly,
      attribute,
      baseType,
      cardinality,
      instance,
      package: pkg,
      path,
      resolution: "read",
      start,
    })
    .match(scopedReadingRows, {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopeInstance,
      scopePath,
      start,
      variable,
    })
    .find({
      assembly,
      attribute,
      baseType,
      cardinality,
      instance,
      package: pkg,
      path,
      scope,
      scopeInstance,
      scopePath,
      start,
      variable,
    });
});

/**
 * Each read placed reference beside its readings through an item ref that names an item document
 * whose variable is a declaration of the item: its own of the name, or else the source declaration
 * a variable mapping of the ref gives the name (§7.48), by the item's path `declPath` and the
 * declaration's place `declStart`, with the reference's type. The reference's document is its
 * placement's, so it is no field. Exported for the typing of a placed reference as its declaration
 * (`PlacedVariableDeclaration`, `#pantry/qti/overlay-queries/reference.ts`).
 */
export const readDeclarations = g
  .query(QtiViews)
  .rule((r) => {
    const {
      assembly,
      attribute,
      baseType,
      cardinality,
      instance,
      package: pkg,
      scope,
      scopePath,
      start,
      variable,
    } = g.v(readRows, "read");
    const { target: item } = g.v(ItemRefDocument, "ref");
    const { start: declaration } = g.v(NamedDeclaration, "declared");

    return r
      .match(readRows, {
        assembly,
        attribute,
        baseType,
        cardinality,
        instance,
        package: pkg,
        scope,
        scopePath,
        start,
        variable,
      })
      .match(ItemRefDocument, { package: pkg, path: scopePath, start: scope, target: item })
      .match(NamedDeclaration, {
        identifier: variable,
        package: pkg,
        path: item,
        start: declaration,
      })
      .find({
        assembly,
        attribute,
        baseType,
        cardinality,
        declPath: item,
        declStart: declaration,
        instance,
        package: pkg,
        start,
      });
  })
  .rule((r) => {
    const {
      assembly,
      attribute,
      baseType,
      cardinality,
      instance,
      package: pkg,
      scope,
      scopePath,
      start,
      variable,
    } = g.v(readRows, "read");
    const { target: item } = g.v(ItemRefDocument, "ref");
    const { source } = g.v(variableMappingRows, "mapping");
    const { start: declaration } = g.v(NamedDeclaration, "declared");

    return r
      .match(readRows, {
        assembly,
        attribute,
        baseType,
        cardinality,
        instance,
        package: pkg,
        scope,
        scopePath,
        start,
        variable,
      })
      .match(ItemRefDocument, { package: pkg, path: scopePath, start: scope, target: item })
      .match(variableMappingRows, {
        package: pkg,
        path: scopePath,
        ref: scope,
        source,
        target: variable,
      })
      .match(NamedDeclaration, { identifier: source, package: pkg, path: item, start: declaration })
      .where(r.not(NamedDeclaration, { identifier: variable, package: pkg, path: item }))
      .find({
        assembly,
        attribute,
        baseType,
        cardinality,
        declPath: item,
        declStart: declaration,
        instance,
        package: pkg,
        start,
      });
  });

/**
 * Each read placed reference beside its readings through an item ref that names an item document of
 * a variable no mapping of the ref names, an item's built-in (reading
 * `prefixed-built-in-variables`), with the variable's name and the reference's type: "E1 derived"
 * types each as the built-in stands.
 */
const ItemRead = g.derived(
  "ItemRead",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      baseType,
      cardinality,
      instance,
      package: pkg,
      path,
      scope,
      scopePath,
      start,
      variable,
    } = g.v(readRows, "read");

    return r
      .match(readRows, {
        assembly,
        attribute,
        baseType,
        cardinality,
        instance,
        package: pkg,
        path,
        scope,
        scopePath,
        start,
        variable,
      })
      .match(ItemRefDocument, { package: pkg, path: scopePath, start: scope })
      .where(
        r.in(variable, itemBuiltIns),
        r.not(variableMappingRows, { package: pkg, path: scopePath, ref: scope, target: variable }),
      )
      .find({
        assembly,
        attribute,
        baseType,
        cardinality,
        instance,
        package: pkg,
        path,
        start,
        variable,
      });
  }),
);

/**
 * Each read placed reference beside its readings as a test part's, a section's or a section ref's
 * `duration` (§2.8.5), with the reference's type: "E1 derived" types each as the test's built-in
 * `duration` stands.
 */
const ScopeDurationRead = g.derived(
  "ScopeDurationRead",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      baseType,
      cardinality,
      instance,
      package: pkg,
      path,
      scope,
      scopePath,
      start,
    } = g.v(readRows, "read");
    const { kind } = g.v(Node, "scope");

    return r
      .match(readRows, {
        assembly,
        attribute,
        baseType,
        cardinality,
        instance,
        package: pkg,
        path,
        scope,
        scopePath,
        start,
      })
      .match(Node, { kind, package: pkg, path: scopePath, start: scope })
      .where(r.in(kind, durationScopes))
      .find({ assembly, attribute, baseType, cardinality, instance, package: pkg, path, start });
  }),
);

/**
 * The readings that type a placed reference, by the test and the reference: each reading
 * (`TestReading`) through an item ref that names an item document, or through a test part, a
 * section or a section ref, whose variable has a type (`readDeclarations`, {@link ItemRead},
 * {@link ScopeDurationRead}).
 */
const typedReadingRows = g
  .query(QtiViews)
  .rule((r) => {
    const {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopePath,
      start,
    } = g.v(scopedReadingRows, "reading");

    return r
      .match(scopedReadingRows, {
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopePath,
        start,
      })
      .match(ItemRefDocument, { package: pkg, path: scopePath, start: scope })
      .find({ assembly, attribute, package: pkg, path, start });
  })
  .rule((r) => {
    const {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopePath,
      start,
    } = g.v(scopedReadingRows, "reading");
    const { kind } = g.v(Node, "scope");

    return r
      .match(scopedReadingRows, {
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopePath,
        start,
      })
      .match(Node, { kind, package: pkg, path: scopePath, start: scope })
      .where(r.in(kind, durationScopes))
      .find({ assembly, attribute, package: pkg, path, start });
  });

/**
 * The placed references read twice, by the test and the reference: two readings that differ in
 * their scope's placement or element or in their variable's name, which "Prefixed reference"
 * refuses (reading `test-identifier-namespace`).
 */
const rivalReadings = g.query(QtiViews).rule((r) => {
  const {
    assembly,
    attribute,
    package: pkg,
    path,
    scope,
    scopeInstance,
    start,
    variable,
  } = g.v(testReadingRows, "reading");
  const {
    scope: otherScope,
    scopeInstance: otherInstance,
    variable: otherVariable,
  } = g.v(testReadingRows, "other");

  return r
    .match(testReadingRows, {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopeInstance,
      start,
      variable,
    })
    .match(testReadingRows, {
      assembly,
      attribute,
      package: pkg,
      path,
      scope: otherScope,
      scopeInstance: otherInstance,
      start,
      variable: otherVariable,
    })
    .where(
      r.or([
        r.ne(scope, otherScope),
        r.ne(scopeInstance, otherInstance),
        r.ne(variable, otherVariable),
      ]),
    )
    .find({ assembly, attribute, package: pkg, path, start });
});

/**
 * Each placed reference of a test's placement whose one reading types it, by the placement and the
 * reference (`placedDocuments` of `#pantry/qti/overlay-queries/expression.ts`): exactly the `read`
 * ones, which "E1 derived" holds to it both ways (spec reading `weighted-test-variables`). A name
 * the test declares, or one of its built-ins, has an unsplit reading of its own, so a reference
 * that resolves before any scope is never one of these; and a reference read twice is none either,
 * so "Prefixed reference" alone refuses it.
 */
const SoleReading = g.derived(
  "SoleReading",
  g.query(QtiViews).rule((r) => {
    const { assembly, instance, package: pkg, path } = g.v(placedDocuments, "placement");
    const { attribute, start } = g.v(typedReadingRows, "reading");

    return r
      .match(placedDocuments, { assembly, instance, package: pkg, path })
      .match(typedReadingRows, { assembly, attribute, package: pkg, path, start })
      .where(r.not(rivalReadings, { assembly, attribute, package: pkg, path, start }))
      .find({ assembly, attribute, instance, package: pkg, path, start });
  }),
);

/**
 * The tables an item ref's item variables hold, by the item ref's place and the variable's name in
 * the test's view of it: each `qti-mapping` and `qti-area-mapping` a declaration of the ref's item
 * holds (a child of the declaration's node), under the declaration's own identifier, and under the
 * target of each variable mapping of the ref whose source the declaration declares (§7.48:
 * mappings "allow outcome variables declared with the name source-identifier in the corresponding
 * item to be treated as if they were declared with the name target-identifier").
 */
const ItemRefTable = g.derived(
  "ItemRefTable",
  g
    .query(QtiViews)
    .rule((r) => {
      const { package: pkg, path, start, target: item } = g.v(ItemRefDocument, "ref");
      const { identifier: variable, start: declaration } = g.v(NamedDeclaration, "declaration");
      const { kind: table } = g.v(Node, "table");

      return r
        .match(ItemRefDocument, { package: pkg, path, start, target: item })
        .match(NamedDeclaration, {
          identifier: variable,
          package: pkg,
          path: item,
          start: declaration,
        })
        .match(Node, { kind: table, package: pkg, parent: declaration, path: item })
        .where(r.in(table, mappedTables))
        .find({ package: pkg, path, start, table, variable });
    })
    .rule((r) => {
      const { package: pkg, path, start, target: item } = g.v(ItemRefDocument, "ref");
      const { source, target: variable } = g.v(variableMappingRows, "mapping");
      const { start: declaration } = g.v(NamedDeclaration, "declaration");
      const { kind: table } = g.v(Node, "table");

      return r
        .match(ItemRefDocument, { package: pkg, path, start, target: item })
        .match(variableMappingRows, { package: pkg, path, ref: start, source, target: variable })
        .match(NamedDeclaration, {
          identifier: source,
          package: pkg,
          path: item,
          start: declaration,
        })
        .match(Node, { kind: table, package: pkg, parent: declaration, path: item })
        .where(r.in(table, mappedTables))
        .find({ package: pkg, path, start, table, variable: keyedIdentifier(variable) });
    }),
);

/**
 * The item variables a test's readers of a kind read through an item's ref, by the ref's place and
 * the variable: each placed `qti-map-response` or `qti-map-response-point` by `identifier` and each
 * of its readings whose scope is an item ref with an item document, split or numbered. What "Mapped
 * response" holds to the ref's tables, the readers' own places standing in the query. A reading
 * through a link names a variable no document of the package declares, and is read unchecked
 * (reading `mapping-and-default-names`).
 *
 * @param kind - The reader's kind.
 * @returns The view's definition.
 */
const tableReadersOf = (kind: (typeof mappedReaders)[number]) =>
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      package: pkg,
      path,
      scope,
      scopePath,
      start,
      variable,
    } = g.v(scopedReadingRows, "reading");

    return r
      .match(scopedReadingRows, {
        assembly,
        attribute,
        package: pkg,
        path,
        scope,
        scopePath,
        start,
        variable,
      })
      .match(placedReferences, { assembly, attribute, kind, package: pkg, path, start })
      .match(ItemRefDocument, { package: pkg, path: scopePath, start: scope })
      .where(r.eq(attribute, "identifier"))
      .find({ package: pkg, scope, scopePath, variable });
  });

/**
 * The item variables the prefixed map responses read through an item's ref ({@link
 * tableReadersOf}), each of which claims the variable's `qti-mapping` (reading
 * `test-prefixed-response-reads`).
 */
const PrefixedMapResponse = g.derived("PrefixedMapResponse", tableReadersOf("qti-map-response"));

/**
 * The item variables the prefixed map response points read through an item's ref ({@link
 * tableReadersOf}), each of which claims the variable's `qti-area-mapping` (reading
 * `test-prefixed-response-reads`).
 */
const PrefixedMapResponsePoint = g.derived(
  "PrefixedMapResponsePoint",
  tableReadersOf("qti-map-response-point"),
);

/**
 * Each item ref of a test's assembly that names an item of another package by the scheme
 * `qti-package:` (its `PackageItemRef`, spec reading `package-item-ref`), by the test and the item
 * ref's placement, with its identifier and the item's package and document, `itemPackage` and
 * `itemPath`. Such an item ref names no item document of the test's package, so the test's
 * readings read a prefixed reference through it as through a link ({@link linkScopes}), unchecked;
 * {@link ForeignPrefixedRead} and {@link ForeignReading} are where its name is checked. An item
 * ref a selection with replacement can repeat is none of these: its numbered readings (reading
 * `numbered-reference`) stay a link's.
 */
const foreignScopes = g.query(QtiViews).rule((r) => {
  const { assembly, identifier, package: pkg, path, start } = g.v(assembledScopes, "scope");
  const { itemPackage, itemPath } = g.v(PackageItemRef, "item");

  return r
    .match(assembledScopes, { assembly, identifier, kind: itemRefKind, package: pkg, path, start })
    .match(PackageItemRef, { itemPackage, itemPath, package: pkg, path, start })
    .where(r.not(assembledReplaceableRows, { assembly, package: pkg, path, start }))
    .find({ assembly, identifier, itemPackage, itemPath, package: pkg, path, start });
});

/**
 * Each placed reference that reads a prefix through an item ref of {@link foreignScopes}: its text
 * the item ref's identifier, a period and more (§7.47, "the item identifier prefixing technique"),
 * by the test and the reference. What "Variable declared" holds to a reading of the item in its own
 * package ({@link ForeignReading}), as a reading through an item ref of the test's own package is
 * held by {@link itemVariables}.
 */
const ForeignPrefixedRead = g.derived(
  "ForeignPrefixedRead",
  g.query(QtiViews).rule((r) => {
    const {
      assembly,
      attribute,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(prefixingReferences, "reference");
    const { identifier: scopeName } = g.v(foreignScopes, "scope");

    return r
      .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
      .match(foreignScopes, { assembly, identifier: scopeName, package: pkg })
      .where(g.Text.startsWith(identifier, g.Text.concat(scopeName, ".")))
      .find({ assembly, attribute, package: pkg, path, start });
  }),
);

/**
 * Each {@link ForeignPrefixedRead} whose name a variable of the item names in the item's own
 * package, by the test and the reference: one the item declares (§7.47), one of an item's
 * built-ins (reading `prefixed-built-in-variables`), or one a variable mapping of the item ref
 * gives one of the item's outcomes (§7.48, reading `variable-mapping-adds-name`), whose source
 * "Variable mapping source" holds to the item's declarations.
 */
const ForeignReading = g.derived(
  "ForeignReading",
  g
    .query(QtiViews)
    .rule((r) => {
      const {
        assembly,
        attribute,
        identifier,
        package: pkg,
        path,
        start,
      } = g.v(prefixingReferences, "reference");
      const { identifier: scopeName, itemPackage, itemPath } = g.v(foreignScopes, "scope");
      const { identifier: variable } = g.v(NamedDeclaration, "declared");

      return r
        .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
        .match(foreignScopes, {
          assembly,
          identifier: scopeName,
          itemPackage,
          itemPath,
          package: pkg,
        })
        .match(NamedDeclaration, { identifier: variable, package: itemPackage, path: itemPath })
        .where(r.eq(identifier, g.Text.concat(g.Text.concat(scopeName, "."), variable)))
        .find({ assembly, attribute, package: pkg, path, start });
    })
    .rule((r) => {
      const {
        assembly,
        attribute,
        identifier,
        package: pkg,
        path,
        start,
      } = g.v(prefixingReferences, "reference");
      const { identifier: scopeName, path: scopePath, start: scope } = g.v(foreignScopes, "scope");
      const { target: variable } = g.v(variableMappingRows, "mapping");

      return r
        .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
        .match(foreignScopes, {
          assembly,
          identifier: scopeName,
          package: pkg,
          path: scopePath,
          start: scope,
        })
        .match(variableMappingRows, { package: pkg, path: scopePath, ref: scope, target: variable })
        .where(r.eq(identifier, g.Text.concat(g.Text.concat(scopeName, "."), variable)))
        .find({ assembly, attribute, package: pkg, path, start });
    })
    .rule((r) => {
      const {
        assembly,
        attribute,
        identifier,
        package: pkg,
        path,
        start,
      } = g.v(prefixingReferences, "reference");
      const { identifier: scopeName } = g.v(foreignScopes, "scope");

      return r
        .match(prefixingReferences, { assembly, attribute, identifier, package: pkg, path, start })
        .match(foreignScopes, { assembly, identifier: scopeName, package: pkg })
        .where(
          g.Logic.or(
            spelledItemBuiltIns.map((builtIn) =>
              g.Logic.eq(identifier, g.Text.concat(g.Text.concat(scopeName, "."), builtIn)),
            ),
          ),
        )
        .find({ assembly, attribute, package: pkg, path, start });
    }),
);

/**
 * The readings' laws, each named by its law:
 *
 * - **"Prefixed reference"** (reading `dotted-reference`): no placed reference has two readings that
 *   resolve;
 * - **"Variable declared"** (`variable-declared`, over a test's assembly): every placed reference
 *   that is no braced string has one;
 * - **"Variable kind"** (reading `test-prefixed-response-reads`): a prefixed reference by
 *   `identifier` names a declaration of a kind its element may name;
 * - **"Mapped response"** (reading `test-prefixed-response-reads`, §7.22: a map response "transforms
 *   it using the associated mapping, which must have been declared"): a prefixed map response's
 *   reading through an item's ref names a variable whose declaration holds a `qti-mapping`, and a
 *   map response point's one that holds a `qti-area-mapping`, a built-in variable none;
 * - **"E1 derived"**: a placed reference is read exactly where its one reading types it, and is typed
 *   as its variable (spec reading `weighted-test-variables`): as a declaration over
 *   `readDeclarations` (overlay-queries/reference.ts), and here as an item's built-in or a scope's
 *   `duration` it reads; and each stated numbered reading is a placed reference's, spelled
 *   `SCOPE.NUMBER.VARIABLE`, its number at least 1, its item ref one a replacement can repeat in
 *   its placement, and its variable one its item names.
 */
export const readingLawsByName = {
  "E1 derived": declared("E1 derived", [
    g.mirrors(
      g.on(
        g.select(PlacedVariableRef, (ref) => ref.eq(ref.resolution, "read")),
        "package",
        "assembly",
        "instance",
        "path",
        "start",
        "attribute",
      ),
      g.on(SoleReading, "package", "assembly", "instance", "path", "start", "attribute"),
    ),
    g.check("E1_derived", ItemRead, (b) =>
      b.or(
        builtIns
          .filter(({ root }) => root === itemKind)
          .map(({ baseType, cardinality, variable }) =>
            b.and([
              b.eq(b.variable, variable),
              b.eq(b.baseType, baseType),
              b.eq(b.cardinality, cardinality),
            ]),
          ),
      ),
    ),
    g.check("E1_derived", ScopeDurationRead, (b) => {
      const { baseType, cardinality } = builtInTypeOf(testKind, "duration");

      return b.and([b.eq(b.baseType, baseType), b.eq(b.cardinality, cardinality)]);
    }),
    g.contained(
      g.on(NumberedReading, "package", "assembly", "path", "start", "attribute"),
      g.on(PlacedTestReference, "package", "assembly", "path", "start", "attribute"),
    ),
    g.contained(
      g.on(LinkReading, "package", "assembly", "path", "start", "attribute"),
      g.on(PlacedTestReference, "package", "assembly", "path", "start", "attribute"),
    ),
  ]),
  "Mapped response": declared("Mapped response", [
    g.contained(
      g.on(PrefixedMapResponse, "package", "scopePath", "scope", "variable"),
      g.on(
        g.select(ItemRefTable, (t) => t.eq(t.table, "qti-mapping")),
        "package",
        "path",
        "start",
        "variable",
      ),
    ),
    g.contained(
      g.on(PrefixedMapResponsePoint, "package", "scopePath", "scope", "variable"),
      g.on(
        g.select(ItemRefTable, (t) => t.eq(t.table, "qti-area-mapping")),
        "package",
        "path",
        "start",
        "variable",
      ),
    ),
  ]),
  "Prefixed reference": declared("Prefixed reference", [
    g.key(g.on(TestReading, "package", "assembly", "path", "start", "attribute")),
  ]),
  "Variable declared": declared("Variable declared", [
    g.contained(
      g.on(PlacedTestReference, "package", "assembly", "path", "start", "attribute"),
      g.on(TestReading, "package", "assembly", "path", "start", "attribute"),
    ),
    g.contained(
      g.on(ForeignPrefixedRead, "package", "assembly", "path", "start", "attribute"),
      g.on(ForeignReading, "package", "assembly", "path", "start", "attribute"),
    ),
  ]),
  "Variable kind": declared("Variable kind", [
    g.contained(
      g.on(PrefixedDeclaration, "kind", "attribute", "declarationKind"),
      g.on(ReferenceDeclaration, "kind", "attribute", "declaration"),
    ),
  ]),
  "Weighted variable": declared("Weighted variable", [
    g.contained(
      g.on(PlacedWeightedVariable, "package", "assembly", "path", "start"),
      g.on(ItemScopedReading, "package", "assembly", "path", "start"),
    ),
  ]),
} as const;

/**
 * The queries of this module, each carrying its own name.
 */
export const readingRelations = [
  ItemRead,
  ItemRefTable,
  ItemScopedReading,
  LinkReading,
  NumberedReading,
  PlacedTestReference,
  PlacedWeightedVariable,
  PrefixedDeclaration,
  PrefixedMapResponse,
  PrefixedMapResponsePoint,
  ScopeDurationRead,
  SoleReading,
  ForeignPrefixedRead,
  ForeignReading,
  TestReading,
] as const;

/**
 * The rules of this module, {@link readingLawsByName} flattened.
 */
export const readingLaws = Object.values(readingLawsByName).flat();
