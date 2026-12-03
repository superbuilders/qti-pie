/**
 * The Checks database a lane's lease names: the lease's name with {@link checksSuffix} after it,
 * so each lane's Checks installation is its own and its name is derived from the lease, never
 * chosen, as the ledger's result database is.
 *
 * @module
 */

/**
 * What follows a lease's name in its Checks database's name.
 */
export const checksSuffix = "_k";
