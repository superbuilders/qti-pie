/**
 * The profile in force for a person in a context, from a bulk records file, as QTI 3.0.1's
 * implementation guide rules it (IG §5.5, Bulk PNP Files).
 *
 * @module
 */
import { Option } from "effect";
import { personKey } from "#afa-pnp/model.ts";
import type { AccessForAllPnp, AccessForAllPnpRecords } from "#afa-pnp/model.ts";

/**
 * Choose the profile in force for a person in an assessment context: the record for that
 * appointment when the file holds one, else the person's universal record, the one with no
 * appointment-id, else none.
 *
 * IG §5.5: "if a record does not contain an assignment-id, the profile is considered a universal
 * profile" and "For candidates with universal and specific test assignments, the profile
 * associated with the specific test assignment is intended to override the universal profile only
 * in the context of that specific test assignment context." The override is whole: the specific
 * profile is returned as it is, and nothing of the universal one is merged into it, so a support
 * the universal profile gives and the specific one omits is not in force (the guide's own example:
 * the profile for g8ela5678 "has removed the keyword-translation support"). A record that names
 * several appointments applies in each ("the test taker's profile should apply to both assessment
 * assignments"). A person is the pair of `source-system` and the id (spec reading
 * `afa-pnp-records`); a file holds at most one record per person and context, which its type
 * carries, so the choice is never ambiguous.
 *
 * @param file The records file.
 * @param person The person, by the system that allocated their id and the id, as a host names
 *   them.
 * @param appointment The appointment-id of the context, or none for the universal context.
 * @returns The profile in force, none when the file holds no record for the person that applies.
 */
export const profileFor = (
  file: AccessForAllPnpRecords,
  person: { readonly sourceSystem: string; readonly sourcedId: string },
  appointment: Option.Option<string>,
): Option.Option<AccessForAllPnp> => {
  const key = personKey(person);
  const theirs = file.records.filter((record) => personKey(record.personSourcedId) === key);
  const universal = (): Option.Option<AccessForAllPnp> =>
    Option.fromNullishOr(theirs.find((record) => record.appointmentIds.length === 0)).pipe(
      Option.map((record) => record.accessForAllPnp),
    );

  return Option.match(appointment, {
    onNone: universal,
    onSome: (id) =>
      Option.orElse(
        Option.fromNullishOr(
          theirs.find((record) => record.appointmentIds.some((held) => held === id)),
        ).pipe(Option.map((record) => record.accessForAllPnp)),
        universal,
      ),
  });
};
