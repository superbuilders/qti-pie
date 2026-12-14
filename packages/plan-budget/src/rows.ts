/**
 * A statement's answer on a PostgreSQL session, decoded once where the driver hands it over: its
 * rows read by the statement's own schema, so nothing past it reads the driver's untyped rows, and
 * a statement the session refuses, or one that answers rows of another shape, fails as its caller
 * names the failure.
 *
 * @module
 */
import { Effect, Schema } from "effect";

/**
 * A PostgreSQL session as its statements are sent on it: the driver's client, whose answer's rows
 * nothing reads but their decoder.
 */
export interface Session {
  readonly query: (sql: string, values: unknown[]) => Promise<{ readonly rows: unknown }>;
}

/**
 * A statement's rows, decoded by `rows`.
 *
 * @param client - The session.
 * @param sql - The statement.
 * @param values - Its parameters, `$1` onwards.
 * @param rows - The schema its rows are read by.
 * @param failed - The caller's failure, from what failed: the session's refusal, or the rows'.
 * @returns The rows, decoded.
 */
export const rowsOf = <A, I, E>(
  client: Session,
  sql: string,
  values: readonly unknown[],
  rows: Schema.Codec<A, I>,
  failed: (detail: string) => E,
): Effect.Effect<A, E> =>
  Effect.tryPromise({
    catch: (cause) => failed(String(cause)),
    try: () => client.query(sql, [...values]),
  }).pipe(
    Effect.flatMap((answered) =>
      Effect.mapError(Schema.decodeUnknownEffect(rows)(answered.rows), (error) =>
        failed(`its rows are not of the shape they are read as: ${error.message}`),
      ),
    ),
  );
