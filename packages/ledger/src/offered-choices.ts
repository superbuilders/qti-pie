/**
 * The choices an item session's responses may name, at the Delivery level over the ledger: a
 * response a choice-bearing interaction binds holds only identifiers of the choices that
 * interaction shows the candidate in that session, in every snapshot, a save's as an attempt's,
 * whoever writes it (an application's autosave posts responses a forged save could fill with any
 * text an identifier's bound admits).
 *
 * - **OfferedChoice**, a query: each choice of an item's interaction that binds a response by its
 *   `response-identifier` (pantry's `BoundVariable`, the binding every read of the ledger's takes;
 *   an included fragment's interaction binds through `PlacedBinding`, which none reads yet), by the
 *   item and the response: a choice whose nearest interaction it is (`ChoiceInteraction`), or a
 *   hottext whose nearest interaction is the hottext interaction (`Node`'s `nearest`), with the
 *   choice's own place, which its template attributes are read by.
 * - **ShownChoice** `(child, package, path, n, response, identifier)`: each offered choice of the
 *   session's item its template values show. A choice with no `template-identifier` always shows;
 *   one with it shows where the variable it names matches or contains its identifier, or, under
 *   `show-hide` hide, where it does not. The values are the session's start record's
 *   (`StartSingleIdentifier`, `StartMultipleIdentifier`), each template variable at its set or
 *   declared value, read by the session's key: Showing carries no choice's facts.
 * - **HeldChoice** `(child, package, path, n, at, variable, value)`: each identifier a snapshot holds
 *   of a response a choice-bearing interaction binds, a single's, a multiple's or an ordered's
 *   value and each side of a pair or a directed pair; "Offered choice" holds each to its session's
 *   **ShownChoice** of the response.
 *
 * QTI 3.0.1 information model §2.4.1.1, Choice Interaction: "The choice interaction presents a set
 * of choices to the candidate. The candidate's task is to select one or more of the choices"; and
 * Table 5.132.3, SimpleChoice's `template-identifier` (each choice class's alike): "When the
 * associated interaction is part of an Item Template the value of the identified template variable
 * is used to control the visibility of the choice. When a choice is hidden it is not selectable and
 * its content is not visible to the candidate unless otherwise stated", which Table 5.132.4's
 * `show-hide` reads: "If set to 'show' then the choice is hidden by default and shown only if the
 * associated template variable matches, or contains, the identifier of the choice. If set to 'hide'
 * then the choice is shown by default and hidden if the associated template variable matches, or
 * contains, the choice's identifier." So no response names a choice of another interaction, one
 * its item does not hold, or one its session's template values hide. A portable custom
 * interaction presents no choices of QTI's, and a free-text or numeric response holds no
 * identifier: neither is bound here.
 *
 * Every read is a probe by a snapshot row's own keys: its item's bindings and choices by
 * `(package, path)`, its session by `(child, package, path, n)`, and its start values by the
 * session's `(child, stage, package, path, variable)`, never a whole table.
 *
 * @module
 * @see {@link https://www.imsglobal.org/spec/qti/v3p0/info#ChoiceInt | QTI 3.0.1 information model, §2.4.1.1 Choice Interaction}
 * @see {@link https://www.imsglobal.org/spec/qti/v3p0/info#DataCharacteristic_SimpleChoice.Attr_template-identifier | QTI 3.0.1 information model, Table 5.132.3 SimpleChoice template-identifier}
 */
import { contained, derived, on, query, Type, v } from "@bjornpagen/grizzle";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";

/**
 * The interactions whose responses name their choices (information model §2.4.1 to §2.4.3, each
 * bound to a response of base type identifier, pair or directedPair), by their element kind.
 */
const choiceBearingKinds = [
  "qti-associate-interaction",
  "qti-choice-interaction",
  "qti-gap-match-interaction",
  "qti-graphic-associate-interaction",
  "qti-graphic-gap-match-interaction",
  "qti-graphic-order-interaction",
  "qti-hotspot-interaction",
  "qti-hottext-interaction",
  "qti-inline-choice-interaction",
  "qti-match-interaction",
  "qti-order-interaction",
] as const;

/**
 * The Delivery level's relations of the choices a response may name over the ledger `ledger`, and
 * their law, for the level to spread.
 *
 * @param ledger - The ledger level.
 * @returns The derived relations and their law.
 */
export const offeredChoicesOf = (ledger: LedgerLevel) => {
  const {
    Attribute,
    Choice,
    ChoiceInteraction,
    Hottext,
    ItemSession,
    BoundVariable,
    Node,
    SnapshotMultipleDirectedPair,
    SnapshotMultipleIdentifier,
    SnapshotMultiplePair,
    SnapshotOrderedDirectedPair,
    SnapshotOrderedIdentifier,
    SnapshotOrderedPair,
    SnapshotSingleDirectedPair,
    SnapshotSingleIdentifier,
    SnapshotSinglePair,
    StartMultipleIdentifier,
    StartSingleIdentifier,
  } = ledger.relations;

  /**
   * Each response a choice-bearing interaction of an item binds, with the interaction's place.
   */
  const bindings = query(ledger).rule((r) => {
    const {
      identifier: response,
      package: pkg,
      path: item,
      start: interaction,
    } = v(BoundVariable, "choiceBinding");
    const { kind } = v(Node, "bindingInteraction");

    return r
      .match(BoundVariable, {
        attribute: "response-identifier",
        identifier: response,
        package: pkg,
        path: item,
        start: interaction,
      })
      .match(Node, { kind, package: pkg, path: item, start: interaction })
      .where(r.in(kind, choiceBearingKinds))
      .find({ interaction, item, package: pkg, response });
  });

  /**
   * Each choice an interaction that binds a response offers, by its identifier and its own place.
   */
  const offered = query(ledger)
    .rule((r) => {
      const { interaction, item, package: pkg, response } = v(bindings, "choiceOffer");
      const { path: place, start } = v(ChoiceInteraction, "offeredChoice");
      const { identifier } = v(Choice, "choiceIdentifier");

      return r
        .match(bindings, { interaction, item, package: pkg, response })
        .match(ChoiceInteraction, {
          interaction,
          interactionPath: item,
          package: pkg,
          path: place,
          start,
        })
        .match(Choice, { identifier, package: pkg, path: place, start })
        .find({ identifier, item, package: pkg, place, response, start });
    })
    .rule((r) => {
      const { interaction, item, package: pkg, response } = v(bindings, "hottextOffer");
      const { path: place, start } = v(Node, "offeredHottext");
      const { identifier } = v(Hottext, "hottextIdentifier");

      return r
        .match(bindings, { interaction, item, package: pkg, response })
        .match(Node, {
          kind: "qti-hottext",
          nearest: interaction,
          nearestKind: "qti-hottext-interaction",
          nearestPath: item,
          package: pkg,
          path: place,
          start,
        })
        .match(Hottext, { identifier, package: pkg, path: place, start })
        .find({ identifier, item, package: pkg, place, response, start });
    });

  const ShownChoice = derived(
    "ShownChoice",
    query(ledger)
      .rule((r) => {
        const { child, n, package: pkg, path } = v(ItemSession, "untemplatedSession");
        const { identifier, place, response, start } = v(offered, "untemplatedChoice");

        return r
          .match(ItemSession, { child, n, package: pkg, path })
          .match(offered, { identifier, item: path, package: pkg, place, response, start })
          .where(
            r.not(Attribute, { name: "template-identifier", package: pkg, path: place, start }),
          )
          .find({ child, identifier: Type.base(identifier), n, package: pkg, path, response });
      })
      .rule((r) => {
        const { child, n, package: pkg, path, stage } = v(ItemSession, "singleShownSession");
        const { identifier, place, response, start } = v(offered, "singleShownChoice");
        const { value: template } = v(Attribute, "singleShownTemplate");
        const { value, variable } = v(StartSingleIdentifier, "singleShowing");

        return r
          .match(ItemSession, { child, n, package: pkg, path, stage })
          .match(offered, { identifier, item: path, package: pkg, place, response, start })
          .match(Attribute, {
            name: "template-identifier",
            package: pkg,
            path: place,
            start,
            value: template,
          })
          .match(StartSingleIdentifier, { child, package: pkg, path, stage, value, variable })
          .where(
            r.eq(Type.base(variable), template),
            r.eq(Type.base(value), Type.base(identifier)),
            r.not(Attribute, {
              name: "show-hide",
              package: pkg,
              path: place,
              start,
              value: "hide",
            }),
          )
          .find({ child, identifier: Type.base(identifier), n, package: pkg, path, response });
      })
      .rule((r) => {
        const { child, n, package: pkg, path, stage } = v(ItemSession, "multipleShownSession");
        const { identifier, place, response, start } = v(offered, "multipleShownChoice");
        const { value: template } = v(Attribute, "multipleShownTemplate");
        const { value, variable } = v(StartMultipleIdentifier, "multipleShowing");

        return r
          .match(ItemSession, { child, n, package: pkg, path, stage })
          .match(offered, { identifier, item: path, package: pkg, place, response, start })
          .match(Attribute, {
            name: "template-identifier",
            package: pkg,
            path: place,
            start,
            value: template,
          })
          .match(StartMultipleIdentifier, { child, package: pkg, path, stage, value, variable })
          .where(
            r.eq(Type.base(variable), template),
            r.eq(Type.base(value), Type.base(identifier)),
            r.not(Attribute, {
              name: "show-hide",
              package: pkg,
              path: place,
              start,
              value: "hide",
            }),
          )
          .find({ child, identifier: Type.base(identifier), n, package: pkg, path, response });
      })
      .rule((r) => {
        const { child, n, package: pkg, path, stage } = v(ItemSession, "unhiddenSession");
        const { identifier, place, response, start } = v(offered, "unhiddenChoice");
        const { value: template } = v(Attribute, "unhiddenTemplate");

        return r
          .match(ItemSession, { child, n, package: pkg, path, stage })
          .match(offered, { identifier, item: path, package: pkg, place, response, start })
          .match(Attribute, {
            name: "template-identifier",
            package: pkg,
            path: place,
            start,
            value: template,
          })
          .match(Attribute, { name: "show-hide", package: pkg, path: place, start, value: "hide" })
          .where(
            r.not(StartSingleIdentifier, {
              child,
              package: pkg,
              path,
              stage,
              value: identifier,
              variable: template,
            }),
            r.not(StartMultipleIdentifier, {
              child,
              package: pkg,
              path,
              stage,
              value: identifier,
              variable: template,
            }),
          )
          .find({ child, identifier: Type.base(identifier), n, package: pkg, path, response });
      }),
  );

  const HeldChoice = derived(
    "HeldChoice",
    query(ledger)
      .rule((r) => {
        const {
          at,
          child,
          n,
          package: pkg,
          path,
          value,
          variable,
        } = v(SnapshotSingleIdentifier, "singleHeld");

        return r
          .match(SnapshotSingleIdentifier, { at, child, n, package: pkg, path, value, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(value), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          n,
          package: pkg,
          path,
          value,
          variable,
        } = v(SnapshotMultipleIdentifier, "multipleHeld");

        return r
          .match(SnapshotMultipleIdentifier, { at, child, n, package: pkg, path, value, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(value), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          n,
          package: pkg,
          path,
          value,
          variable,
        } = v(SnapshotOrderedIdentifier, "orderedHeld");

        return r
          .match(SnapshotOrderedIdentifier, { at, child, n, package: pkg, path, value, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(value), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          least,
          n,
          package: pkg,
          path,
          variable,
        } = v(SnapshotSinglePair, "singleLeast");

        return r
          .match(SnapshotSinglePair, { at, child, least, n, package: pkg, path, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(least), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          greatest,
          n,
          package: pkg,
          path,
          variable,
        } = v(SnapshotSinglePair, "singleGreatest");

        return r
          .match(SnapshotSinglePair, { at, child, greatest, n, package: pkg, path, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(greatest), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          least,
          n,
          package: pkg,
          path,
          variable,
        } = v(SnapshotMultiplePair, "multipleLeast");

        return r
          .match(SnapshotMultiplePair, { at, child, least, n, package: pkg, path, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(least), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          greatest,
          n,
          package: pkg,
          path,
          variable,
        } = v(SnapshotMultiplePair, "multipleGreatest");

        return r
          .match(SnapshotMultiplePair, { at, child, greatest, n, package: pkg, path, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(greatest), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          least,
          n,
          package: pkg,
          path,
          variable,
        } = v(SnapshotOrderedPair, "orderedLeast");

        return r
          .match(SnapshotOrderedPair, { at, child, least, n, package: pkg, path, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(least), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          greatest,
          n,
          package: pkg,
          path,
          variable,
        } = v(SnapshotOrderedPair, "orderedGreatest");

        return r
          .match(SnapshotOrderedPair, { at, child, greatest, n, package: pkg, path, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(greatest), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          n,
          package: pkg,
          path,
          source,
          variable,
        } = v(SnapshotSingleDirectedPair, "singleSource");

        return r
          .match(SnapshotSingleDirectedPair, { at, child, n, package: pkg, path, source, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(source), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          n,
          package: pkg,
          path,
          target,
          variable,
        } = v(SnapshotSingleDirectedPair, "singleTarget");

        return r
          .match(SnapshotSingleDirectedPair, { at, child, n, package: pkg, path, target, variable })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(target), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          n,
          package: pkg,
          path,
          source,
          variable,
        } = v(SnapshotMultipleDirectedPair, "multipleSource");

        return r
          .match(SnapshotMultipleDirectedPair, {
            at,
            child,
            n,
            package: pkg,
            path,
            source,
            variable,
          })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(source), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          n,
          package: pkg,
          path,
          target,
          variable,
        } = v(SnapshotMultipleDirectedPair, "multipleTarget");

        return r
          .match(SnapshotMultipleDirectedPair, {
            at,
            child,
            n,
            package: pkg,
            path,
            target,
            variable,
          })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(target), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          n,
          package: pkg,
          path,
          source,
          variable,
        } = v(SnapshotOrderedDirectedPair, "orderedSource");

        return r
          .match(SnapshotOrderedDirectedPair, {
            at,
            child,
            n,
            package: pkg,
            path,
            source,
            variable,
          })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(source), variable });
      })
      .rule((r) => {
        const {
          at,
          child,
          n,
          package: pkg,
          path,
          target,
          variable,
        } = v(SnapshotOrderedDirectedPair, "orderedTarget");

        return r
          .match(SnapshotOrderedDirectedPair, {
            at,
            child,
            n,
            package: pkg,
            path,
            target,
            variable,
          })
          .match(bindings, { item: path, package: pkg, response: variable })
          .find({ at, child, n, package: pkg, path, value: Type.base(target), variable });
      }),
  );

  const relations = [ShownChoice, HeldChoice] as const;

  const laws = [
    named(
      "Offered choice",
      contained(
        on(HeldChoice, "child", "package", "path", "n", "variable", "value"),
        on(ShownChoice, "child", "package", "path", "n", "response", "identifier"),
      ),
    ),
  ] as const;

  return { laws, relations } as const;
};
