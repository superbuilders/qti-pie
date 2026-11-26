/**
 * The finish's copies of saves (`#ledger/finish.ts`): each snapshot sidecar's rows of a closing
 * member's latest save, written again as the values of the attempt the finish writes for it, at
 * the instant the database stamps that attempt's snapshot with, one insert per sidecar, since
 * grizzle's types admit no helper generic over a relation's heading, each shape's inserts a
 * ChangeSet of their own, joined by `ChangeSet.union`. "The latest save of an item session is its
 * responses now: what ... the end of a simultaneous part submits" (the app's `saveTestItem`); a
 * save holds response values alone, so the attempt's response processing starts from exactly
 * them. A member with no save has none to copy, and its attempt holds no response value.
 *
 * Generated from the Ledger level's sidecars by `tools/gen/finish-copies.ts`: after changing one,
 * run `pnpm generate` in `packages/ledger`; `pnpm generate:check` refuses this file where it
 * differs.
 */
import { ChangeSet, query, v } from "@bjornpagen/grizzle";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { sittingHeading } from "#ledger/sitting-queries.ts";
import type { CloseReads } from "#ledger/sitting-queries.ts";

/**
 * Each closing member's latest save: an item session the end of one of the call's `sittings`
 * submits, with its latest save's instant, both the close's own reads (`CloseReads`), the one
 * source every copy reads.
 */
const closingSavesOf = (delivery: DeliveryLevel, { closing, saves }: CloseReads) =>
  query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const closingAt = closing.bind({ sittings });
    const savesAt = saves.bind({ sittings });
    const { child, package: pkg, path, stage } = v(closingAt, "closing");
    const { at } = v(savesAt, "save");

    return r
      .match(closingAt, { child, package: pkg, path, stage })
      .match(savesAt, { at, child, package: pkg, path, stage })
      .find({ at, child, package: pkg, path, stage });
  });

/**
 * The copies of each closing member's latest save.
 */
export const savedCopiesOf = (delivery: DeliveryLevel, reads: CloseReads) => {
  const closingSaves = closingSavesOf(delivery, reads);
  const {
    SnapshotMultipleBoolean,
    SnapshotMultipleDirectedPair,
    SnapshotMultipleDuration,
    SnapshotMultipleFile,
    SnapshotMultipleFloat,
    SnapshotMultipleIdentifier,
    SnapshotMultipleInteger,
    SnapshotMultiplePair,
    SnapshotMultiplePoint,
    SnapshotMultipleString,
    SnapshotMultipleUri,
    SnapshotOrderedBoolean,
    SnapshotOrderedDirectedPair,
    SnapshotOrderedDuration,
    SnapshotOrderedFile,
    SnapshotOrderedFloat,
    SnapshotOrderedIdentifier,
    SnapshotOrderedInteger,
    SnapshotOrderedPair,
    SnapshotOrderedPoint,
    SnapshotOrderedString,
    SnapshotOrderedUri,
    SnapshotRecord,
    SnapshotRecordBoolean,
    SnapshotRecordDirectedPair,
    SnapshotRecordDuration,
    SnapshotRecordFile,
    SnapshotRecordFloat,
    SnapshotRecordIdentifier,
    SnapshotRecordInteger,
    SnapshotRecordPair,
    SnapshotRecordPoint,
    SnapshotRecordString,
    SnapshotRecordUri,
    SnapshotSingleBoolean,
    SnapshotSingleDirectedPair,
    SnapshotSingleDuration,
    SnapshotSingleFile,
    SnapshotSingleFloat,
    SnapshotSingleIdentifier,
    SnapshotSingleInteger,
    SnapshotSinglePair,
    SnapshotSinglePoint,
    SnapshotSingleString,
    SnapshotSingleUri,
  } = delivery.relations;
  const singles = ChangeSet.empty(delivery)
    .insert(
      SnapshotSingleIdentifier,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value } = v(SnapshotSingleIdentifier, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSingleIdentifier, {
            at,
            child,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotSingleBoolean,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value } = v(SnapshotSingleBoolean, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSingleBoolean, { at, child, package: pkg, path, stage, value, variable })
          .find({ child, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotSingleInteger,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value } = v(SnapshotSingleInteger, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSingleInteger, { at, child, package: pkg, path, stage, value, variable })
          .find({ child, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotSingleFloat,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value } = v(SnapshotSingleFloat, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSingleFloat, { at, child, package: pkg, path, stage, value, variable })
          .find({ child, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotSingleString,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value } = v(SnapshotSingleString, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSingleString, { at, child, package: pkg, path, stage, value, variable })
          .find({ child, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotSinglePoint,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, x, y } = v(SnapshotSinglePoint, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSinglePoint, { at, child, package: pkg, path, stage, variable, x, y })
          .find({ child, package: pkg, path, stage, variable, x, y });
      }),
    )
    .insert(
      SnapshotSinglePair,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, greatest, least } = v(SnapshotSinglePair, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSinglePair, {
            at,
            child,
            greatest,
            least,
            package: pkg,
            path,
            stage,
            variable,
          })
          .find({ child, greatest, least, package: pkg, path, stage, variable });
      }),
    )
    .insert(
      SnapshotSingleDirectedPair,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, source, target } = v(SnapshotSingleDirectedPair, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSingleDirectedPair, {
            at,
            child,
            package: pkg,
            path,
            source,
            stage,
            target,
            variable,
          })
          .find({ child, package: pkg, path, source, stage, target, variable });
      }),
    )
    .insert(
      SnapshotSingleDuration,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value } = v(SnapshotSingleDuration, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSingleDuration, { at, child, package: pkg, path, stage, value, variable })
          .find({ child, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotSingleUri,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value } = v(SnapshotSingleUri, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSingleUri, { at, child, package: pkg, path, stage, value, variable })
          .find({ child, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotSingleFile,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, digest, name, type } = v(SnapshotSingleFile, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotSingleFile, {
            at,
            child,
            digest,
            name,
            package: pkg,
            path,
            stage,
            type,
            variable,
          })
          .find({ child, digest, name, package: pkg, path, stage, type, variable });
      }),
    );
  const multiples = ChangeSet.empty(delivery)
    .insert(
      SnapshotMultipleIdentifier,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value, count } = v(SnapshotMultipleIdentifier, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultipleIdentifier, {
            at,
            child,
            count,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, count, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotMultipleBoolean,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value, count } = v(SnapshotMultipleBoolean, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultipleBoolean, {
            at,
            child,
            count,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, count, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotMultipleInteger,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value, count } = v(SnapshotMultipleInteger, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultipleInteger, {
            at,
            child,
            count,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, count, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotMultipleFloat,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, bits, value, count } = v(SnapshotMultipleFloat, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultipleFloat, {
            at,
            bits,
            child,
            count,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ bits, child, count, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotMultipleString,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value, count } = v(SnapshotMultipleString, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultipleString, {
            at,
            child,
            count,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, count, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotMultiplePoint,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, x, y, count } = v(SnapshotMultiplePoint, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultiplePoint, {
            at,
            child,
            count,
            package: pkg,
            path,
            stage,
            variable,
            x,
            y,
          })
          .find({ child, count, package: pkg, path, stage, variable, x, y });
      }),
    )
    .insert(
      SnapshotMultiplePair,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, greatest, least, count } = v(SnapshotMultiplePair, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultiplePair, {
            at,
            child,
            count,
            greatest,
            least,
            package: pkg,
            path,
            stage,
            variable,
          })
          .find({ child, count, greatest, least, package: pkg, path, stage, variable });
      }),
    )
    .insert(
      SnapshotMultipleDirectedPair,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, source, target, count } = v(SnapshotMultipleDirectedPair, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultipleDirectedPair, {
            at,
            child,
            count,
            package: pkg,
            path,
            source,
            stage,
            target,
            variable,
          })
          .find({ child, count, package: pkg, path, source, stage, target, variable });
      }),
    )
    .insert(
      SnapshotMultipleDuration,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, bits, value, count } = v(SnapshotMultipleDuration, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultipleDuration, {
            at,
            bits,
            child,
            count,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ bits, child, count, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotMultipleUri,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, value, count } = v(SnapshotMultipleUri, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultipleUri, {
            at,
            child,
            count,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, count, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotMultipleFile,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, digest, name, type, count } = v(SnapshotMultipleFile, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotMultipleFile, {
            at,
            child,
            count,
            digest,
            name,
            package: pkg,
            path,
            stage,
            type,
            variable,
          })
          .find({ child, count, digest, name, package: pkg, path, stage, type, variable });
      }),
    );
  const ordereds = ChangeSet.empty(delivery)
    .insert(
      SnapshotOrderedIdentifier,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, value } = v(SnapshotOrderedIdentifier, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedIdentifier, {
            at,
            child,
            package: pkg,
            path,
            place,
            stage,
            value,
            variable,
          })
          .find({ child, package: pkg, path, place, stage, value, variable });
      }),
    )
    .insert(
      SnapshotOrderedBoolean,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, value } = v(SnapshotOrderedBoolean, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedBoolean, {
            at,
            child,
            package: pkg,
            path,
            place,
            stage,
            value,
            variable,
          })
          .find({ child, package: pkg, path, place, stage, value, variable });
      }),
    )
    .insert(
      SnapshotOrderedInteger,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, value } = v(SnapshotOrderedInteger, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedInteger, {
            at,
            child,
            package: pkg,
            path,
            place,
            stage,
            value,
            variable,
          })
          .find({ child, package: pkg, path, place, stage, value, variable });
      }),
    )
    .insert(
      SnapshotOrderedFloat,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, value } = v(SnapshotOrderedFloat, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedFloat, {
            at,
            child,
            package: pkg,
            path,
            place,
            stage,
            value,
            variable,
          })
          .find({ child, package: pkg, path, place, stage, value, variable });
      }),
    )
    .insert(
      SnapshotOrderedString,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, value } = v(SnapshotOrderedString, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedString, {
            at,
            child,
            package: pkg,
            path,
            place,
            stage,
            value,
            variable,
          })
          .find({ child, package: pkg, path, place, stage, value, variable });
      }),
    )
    .insert(
      SnapshotOrderedPoint,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, x, y } = v(SnapshotOrderedPoint, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedPoint, {
            at,
            child,
            package: pkg,
            path,
            place,
            stage,
            variable,
            x,
            y,
          })
          .find({ child, package: pkg, path, place, stage, variable, x, y });
      }),
    )
    .insert(
      SnapshotOrderedPair,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, greatest, least } = v(SnapshotOrderedPair, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedPair, {
            at,
            child,
            greatest,
            least,
            package: pkg,
            path,
            place,
            stage,
            variable,
          })
          .find({ child, greatest, least, package: pkg, path, place, stage, variable });
      }),
    )
    .insert(
      SnapshotOrderedDirectedPair,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, source, target } = v(SnapshotOrderedDirectedPair, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedDirectedPair, {
            at,
            child,
            package: pkg,
            path,
            place,
            source,
            stage,
            target,
            variable,
          })
          .find({ child, package: pkg, path, place, source, stage, target, variable });
      }),
    )
    .insert(
      SnapshotOrderedDuration,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, value } = v(SnapshotOrderedDuration, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedDuration, {
            at,
            child,
            package: pkg,
            path,
            place,
            stage,
            value,
            variable,
          })
          .find({ child, package: pkg, path, place, stage, value, variable });
      }),
    )
    .insert(
      SnapshotOrderedUri,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, value } = v(SnapshotOrderedUri, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedUri, {
            at,
            child,
            package: pkg,
            path,
            place,
            stage,
            value,
            variable,
          })
          .find({ child, package: pkg, path, place, stage, value, variable });
      }),
    )
    .insert(
      SnapshotOrderedFile,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, place, digest, name, type } = v(SnapshotOrderedFile, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotOrderedFile, {
            at,
            child,
            digest,
            name,
            package: pkg,
            path,
            place,
            stage,
            type,
            variable,
          })
          .find({ child, digest, name, package: pkg, path, place, stage, type, variable });
      }),
    );
  const records = ChangeSet.empty(delivery)
    .insert(
      SnapshotRecord,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, baseType } = v(SnapshotRecord, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecord, {
            at,
            baseType,
            child,
            field,
            package: pkg,
            path,
            stage,
            variable,
          })
          .find({ baseType, child, field, package: pkg, path, stage, variable });
      }),
    )
    .insert(
      SnapshotRecordIdentifier,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, value } = v(SnapshotRecordIdentifier, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordIdentifier, {
            at,
            child,
            field,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, field, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotRecordBoolean,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, value } = v(SnapshotRecordBoolean, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordBoolean, {
            at,
            child,
            field,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, field, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotRecordInteger,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, value } = v(SnapshotRecordInteger, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordInteger, {
            at,
            child,
            field,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, field, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotRecordFloat,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, value } = v(SnapshotRecordFloat, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordFloat, {
            at,
            child,
            field,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, field, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotRecordString,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, value } = v(SnapshotRecordString, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordString, {
            at,
            child,
            field,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, field, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotRecordPoint,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, x, y } = v(SnapshotRecordPoint, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordPoint, {
            at,
            child,
            field,
            package: pkg,
            path,
            stage,
            variable,
            x,
            y,
          })
          .find({ child, field, package: pkg, path, stage, variable, x, y });
      }),
    )
    .insert(
      SnapshotRecordPair,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, greatest, least } = v(SnapshotRecordPair, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordPair, {
            at,
            child,
            field,
            greatest,
            least,
            package: pkg,
            path,
            stage,
            variable,
          })
          .find({ child, field, greatest, least, package: pkg, path, stage, variable });
      }),
    )
    .insert(
      SnapshotRecordDirectedPair,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, source, target } = v(SnapshotRecordDirectedPair, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordDirectedPair, {
            at,
            child,
            field,
            package: pkg,
            path,
            source,
            stage,
            target,
            variable,
          })
          .find({ child, field, package: pkg, path, source, stage, target, variable });
      }),
    )
    .insert(
      SnapshotRecordDuration,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, value } = v(SnapshotRecordDuration, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordDuration, {
            at,
            child,
            field,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, field, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotRecordUri,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, value } = v(SnapshotRecordUri, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordUri, {
            at,
            child,
            field,
            package: pkg,
            path,
            stage,
            value,
            variable,
          })
          .find({ child, field, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      SnapshotRecordFile,
      query(delivery).rule((r) => {
        const savedAt = closingSaves.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, package: pkg, path, stage } = v(savedAt, "closingSave");
        const { variable, field, digest, name, type } = v(SnapshotRecordFile, "saved");

        return r
          .match(savedAt, { at, child, package: pkg, path, stage })
          .match(SnapshotRecordFile, {
            at,
            child,
            digest,
            field,
            name,
            package: pkg,
            path,
            stage,
            type,
            variable,
          })
          .find({ child, digest, field, name, package: pkg, path, stage, type, variable });
      }),
    );

  return ChangeSet.union(ChangeSet.union(singles, multiples), ChangeSet.union(ordereds, records));
};
