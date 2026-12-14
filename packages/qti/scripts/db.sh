#!/usr/bin/env bash
# The QTI package's database for one lane on the machine's shared PostgreSQL 19 (`systemctl --user start postgres`),
# which this script never starts or makes: a lane takes a database and an owner role of its own there, never a server.
#
#   scripts/db.sh create    create the database through grizzle's deploy entry, owned by the migration identity
#   scripts/db.sh secrets   write each login's new password file, only where none of the installation's login roles
#                           exists yet (a fresh database): the one place a new password is made; run before migrate
#   scripts/db.sh migrate   grizzle migrate, which signs each of this package's logins in by its password
#   scripts/db.sh reset     drop the database and the installation's roles, then create, secrets and migrate
#   scripts/db.sh drop      drop the database, the installation's roles and the password directory
#   scripts/db.sh check-clear  list the installation's roles and the database left on the server, read from the
#                              server's catalog without connecting to the database; exit 1 if any, 2 if it cannot
#                              list them, else 0
#
# Every setting is required, and a missing one stops every command with exit 2, naming it: QTI_PIE_PG_HOST,
# QTI_PIE_PG_PORT and QTI_PIE_PG_CA (the server, verified verify-full against its CA, PGSSLROOTCERT on this machine),
# QTI_PIE_PG_DATABASE (the lane's database), QTI_PIE_PG_MIGRATION_ROLE (the lane's owner role, which owns the database
# and every schema grizzle migrate installs), QTI_PIE_PG_MIGRATION_PASSWORD_FILE (the owner's password, a mode-600
# file) and QTI_PIE_PG_SECRETS (the folder of the logins' password files) unless QTI_PIE_PG_PASSWORD_COMMAND gives
# every password, and QTI_PIE_PG_ROUTING (how every connection names its role to the server: direct, the role itself,
# for a server with no router in front of it, this machine's; or branch:<id>, <role>.<id>, for a PlanetScale branch).
#
# The database's name is its installation's role prefix (src/db/connection.ts), so grizzle names every role here.
# QTI_PIE_PG_DATABASE must be a role prefix grizzle admits (rolePrefixOf, scripts/role-prefix.ts), or every command
# exits 2 before any statement names it.
# QTI_PIE_PG_PASSWORD_COMMAND, when set and not empty, names an executable that prints a role's password: every
# connection runs it, without a shell, with the role's name as its one argument, and reads its output, trimmed, as
# src/db/connection.ts does. A run that exits otherwise than 0, whatever it printed, or prints nothing gives no
# password, and the command stops before psql or grizzle starts. It then replaces the migration identity's password
# file and every login's: grizzle migrate signs each login in by the command's password for it. This script runs
# it before psql or grizzle starts, with no bound; grizzle runs it with QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT's.
# QTI_PIE_GRIZZLE_CONFIG names the grizzle config every grizzle command runs (grizzle.config.ts by default).
# QTI_PIE_GRIZZLE_DIR, required like the server's settings, is the absolute path of the grizzle checkout whose pinned
# PostgreSQL build every psql here is: qti-pie's vendor/grizzle, or the one grizzle of a repository that folds qti-pie
# in. The script never guesses it from where it stands.
set -euo pipefail
cd "$(dirname "$0")/.."

# Usage: required <setting>. Stops the script with exit 2, naming the setting, where it is unset or empty.
required() {
	[[ -n "${!1:-}" ]] && return 0
	echo "$1 is unset: scripts/db.sh reaches the shared PostgreSQL server only through the QTI_PIE_PG_* settings and grizzle's pin only through QTI_PIE_GRIZZLE_DIR, every one of them set (packages/qti-pie/AGENTS.md, \"Local database\")." >&2
	exit 2
}

# psql is grizzle's pinned build's, the build the shared server runs: <prefix>/bin of scripts/pg/pin.env in the grizzle
# checkout QTI_PIE_GRIZZLE_DIR names. The pin assigns without checking, so a caller's GRIZZLE_PG_BIN is kept before it is
# read, and wins.
required QTI_PIE_GRIZZLE_DIR
caller_bin="${GRIZZLE_PG_BIN:-}"
source "$QTI_PIE_GRIZZLE_DIR/scripts/pg/pin.env"
GRIZZLE_PG_BIN="${caller_bin:-$GRIZZLE_PG_PREFIX/bin}"

required QTI_PIE_PG_HOST
required QTI_PIE_PG_PORT
required QTI_PIE_PG_CA
required QTI_PIE_PG_DATABASE
required QTI_PIE_PG_MIGRATION_ROLE
required QTI_PIE_PG_ROUTING
required QTI_PIE_PG_ROLE_SPACE
if [[ -z "${QTI_PIE_PG_PASSWORD_COMMAND:-}" ]]; then
	required QTI_PIE_PG_MIGRATION_PASSWORD_FILE
	required QTI_PIE_PG_SECRETS
fi
config="${QTI_PIE_GRIZZLE_CONFIG:-grizzle.config.ts}"

node scripts/role-prefix.ts "$QTI_PIE_PG_DATABASE" || exit 2

# The settings are exported, so the grizzle config connects where this script does (src/db/connection.ts reads the same
# variables).
export QTI_PIE_PG_HOST QTI_PIE_PG_PORT QTI_PIE_PG_CA QTI_PIE_PG_DATABASE QTI_PIE_PG_SECRETS QTI_PIE_PG_MIGRATION_ROLE
export QTI_PIE_PG_ROUTING

owner="$QTI_PIE_PG_MIGRATION_ROLE"
# The startup user psql signs the owner in by, as every connection of src/db/connection.ts names it under
# QTI_PIE_PG_ROUTING (scripts/startup-user.ts): the owner itself over direct, <owner>.<id> over a branch's.
owner_user="$(node scripts/startup-user.ts "$owner")" || exit 2

# Prints the migration identity's password for one connection: QTI_PIE_PG_PASSWORD_COMMAND's output for it, trimmed,
# where the command is set, else the password file QTI_PIE_PG_MIGRATION_PASSWORD_FILE names. Fails, printing nothing,
# where the command exits otherwise than 0 or prints no password. Its callers read it in a command substitution, where
# errexit does not reach, so each checks its status.
owner_password() {
	if [[ -z "${QTI_PIE_PG_PASSWORD_COMMAND:-}" ]]; then
		cat "$QTI_PIE_PG_MIGRATION_PASSWORD_FILE"
		return
	fi
	local password status=0
	password="$("$QTI_PIE_PG_PASSWORD_COMMAND" "$owner")" || status=$?
	if ((status != 0)); then
		echo "The password command $QTI_PIE_PG_PASSWORD_COMMAND exited with code $status for the role $owner, so the connection has no password. Run it by hand with $owner as its one argument to see why it fails, and sign in if it asks you to; or unset QTI_PIE_PG_PASSWORD_COMMAND to read the owner's password file QTI_PIE_PG_MIGRATION_PASSWORD_FILE instead." >&2
		return 1
	fi
	password="${password#"${password%%[![:space:]]*}"}"
	password="${password%"${password##*[![:space:]]}"}"
	if [[ -z "$password" ]]; then
		echo "The password command $QTI_PIE_PG_PASSWORD_COMMAND exited with code 0 for the role $owner but printed no password on standard output. QTI_PIE_PG_PASSWORD_COMMAND must print the role's password; run it by hand with $owner as its one argument to check that it is signed in." >&2
		return 1
	fi
	printf '%s' "$password"
}

# Usage: as_owner <database> [psql args...]
as_owner() {
	local db=$1
	shift
	local password
	password="$(owner_password)" || return
	PGPASSWORD="$password" "$GRIZZLE_PG_BIN/psql" -X -q -v ON_ERROR_STOP=1 -At \
		"host=$QTI_PIE_PG_HOST port=$QTI_PIE_PG_PORT dbname=$db user=$owner_user sslmode=verify-full sslrootcert=$QTI_PIE_PG_CA" "$@"
}

# Usage: as_migration migrate. Only this is given the migration identity's password, unless
# QTI_PIE_PG_PASSWORD_COMMAND gives every role its own. It reads the password first either way, so a password command
# that gives none is refused here, by owner_password's message, before any grizzle command runs; grizzle then runs
# the command again for each connection it opens. grizzle is the package's own bin, which starts node on grizzle's
# entry; `pnpm exec` would start a node of its own before it.
as_migration() {
	local password
	password="$(owner_password)" || return
	if [[ -n "${QTI_PIE_PG_PASSWORD_COMMAND:-}" ]]; then
		node_modules/.bin/grizzle "$1" "$config" "${@:2}"
	else
		QTI_PIE_PG_MIGRATION_PASSWORD="$password" node_modules/.bin/grizzle "$1" "$config" "${@:2}"
	fi
}

# Usage: lifecycle ensure|drop. The database's lifecycle through grizzle's deploy entry, the config run as a command
# (src/db/lifecycle.ts, the one implementation every creation, copy and drop goes through): ensure makes the database
# from template0 under grizzle's locale where it does not stand, owned by the migration identity, its sessions
# preloading pg_plan_advice, which the identity's SET on session_preload_libraries allows; drop closes the database,
# ends its sessions, drops it without FORCE and then drops every role of the installation nothing depends on any
# longer. Given the migration identity's password as as_migration gives it.
lifecycle() {
	local password
	password="$(owner_password)" || return
	if [[ -n "${QTI_PIE_PG_PASSWORD_COMMAND:-}" ]]; then
		node "$config" "$1"
	else
		QTI_PIE_PG_MIGRATION_PASSWORD="$password" node "$config" "$1"
	fi
}

create() {
	lifecycle ensure
}

# Usage: secrets. Writes each login's password file, <QTI_PIE_PG_SECRETS>/<role>.password, 24 random bytes in hex (mode
# 600, the folder 700), where the file is absent, and only for a database where none of the installation's login roles
# exists yet: the one place a new password is made. The roles are the configuration's logins under the declared role
# space (node <config> logins, src/db/lifecycle.ts loginRolesOf). grizzle migrate's sign-in only reads these files, so a
# role that already exists keeps the password it has; a role renamed by a crossing keeps its former role's, which the
# operator carries to the new name's file before migrate. Refused, exit 2, where QTI_PIE_PG_PASSWORD_COMMAND is set (the
# command gives every password) or where any login role already stands in the cluster's catalog, naming them; an
# existing file is never overwritten (noclobber).
secrets() {
	if [[ -n "${QTI_PIE_PG_PASSWORD_COMMAND:-}" ]]; then
		echo "scripts/db.sh secrets writes the logins' password files, but QTI_PIE_PG_PASSWORD_COMMAND is set, so the command gives every login its password: give it each login's password, or unset it to use the files in QTI_PIE_PG_SECRETS." >&2
		return 2
	fi
	local roles list existing role file
	roles="$(node "$config" logins)" || return 2
	[[ -n "$roles" ]] || return 0
	list="$(printf "'%s'," $roles)"
	existing="$(as_owner postgres -c "SELECT rolname FROM pg_roles WHERE rolname IN (${list%,}) ORDER BY 1")" || return 2
	if [[ -n "$existing" ]]; then
		echo "scripts/db.sh secrets makes new passwords only for a database where none of the installation's login roles exists, and these stand: $(echo $existing). An existing role keeps the password it has: write each one's existing password to $QTI_PIE_PG_SECRETS/<role>.password (a role renamed by the V1 crossing keeps its former role's), then run scripts/db.sh migrate." >&2
		return 2
	fi
	mkdir -p "$QTI_PIE_PG_SECRETS"
	chmod 700 "$QTI_PIE_PG_SECRETS"
	for role in $roles; do
		file="$QTI_PIE_PG_SECRETS/$role.password"
		[[ -e "$file" ]] && continue
		(set -o noclobber && umask 077 && openssl rand -hex 24 > "$file") || return 2
		echo "$role: written"
	done
}

# grizzle reads no environment variable for where to connect: the config's connection (src/db/connection.ts) reads
# the settings exported above, the CA among them. grizzle migrate signs every login in by its password (the config's
# signIn): the password command's for the login where one is set, else the login's file in QTI_PIE_PG_SECRETS, which it
# only reads: a login whose file is absent refuses the migrate, naming the role and the path (PasswordFileMissing), and
# no step but secrets ever writes one.
#
# Before any role is made, the owner's sessions are set to grant each role they create to the owner WITH INHERIT
# (`createrole_self_grant = 'inherit'`, a default of the owner's own, ALTER ROLE ... SET), so the owner holds the
# privileges of every role it makes the moment that role exists: grizzle's installation's roles and logins, a test's
# role made after the reset, any. A drop (dropped below, and each test file's copy's, grizzle's dropDatabase both)
# terminates each backend of a role still in the database (pg_terminate_backend),
# and PostgreSQL lets a role terminate only a backend of a role whose privileges it has (42501 otherwise). A backend
# outlives its client's close by an exit PostgreSQL announces by no event, so a role's backend may still stand at the
# drop (FORM-AUDIO's t4941 at 55006, CORE's t5075 and R1's t5169 at 42501, 2026-11-28). Since PostgreSQL 16 the role
# that creates a role holds it with ADMIN OPTION alone, inheriting nothing, unless createrole_self_grant says
# otherwise; a sweep of the roles after the installation missed a role made later (t5169). Never pg_signal_backend,
# which reaches every role on the server.
self_granting() {
	as_owner postgres -c "ALTER ROLE $owner SET createrole_self_grant = 'inherit'"
}

# grizzle migrate needs --lock-wait <seconds>: how long it waits for the locks a folder takes at once, the window the run
# may hold the installation's writers off. QTI_PIE_PG_LOCK_WAIT states it, required here and never defaulted.
migrate() {
	required QTI_PIE_PG_LOCK_WAIT
	self_granting
	as_migration migrate --lock-wait "$QTI_PIE_PG_LOCK_WAIT"
}

dropped() {
	lifecycle drop
}

drop() {
	dropped
	[[ -n "${QTI_PIE_PG_PASSWORD_COMMAND:-}" ]] || rm -rf "$QTI_PIE_PG_SECRETS"
}

# A fresh database every time: the one standing is dropped, so the new one passes through the one creation (create)
# and carries what it sets, the libraries every session preloads among them, whatever the old one was made under.
# Keeps the password files, which migrate sets on the new login roles; secrets writes only those that are absent.
reset() {
	dropped
	create
	secrets
	migrate
}

# Prints each leftover as "role: <name>" or "database: <name>"; exits 1 if any were found. It reads the server's
# catalog through the postgres database and never connects to the installation's own, which drop removes: grizzle
# names every cluster role of an installation <prefix>__<name>, its roles, its logins, its decoder login and a role set
# aside alike (roleInSpace in grizzle's packages/engine/src/core/identity.ts), and the prefix is the database's name
# (src/db/connection.ts), which holds no __, so the roles that start with <database>__ are exactly this installation's
# role space, whatever levels and logins its config lists today. Roles are the server's, not a database's, so the
# database's name, and so its prefix, is the lane's own: two lanes never share one.
check_clear() {
	local found
	found="$(as_owner postgres -c "SELECT 'role: ' || rolname FROM pg_roles WHERE starts_with(rolname, '${QTI_PIE_PG_DATABASE}__')
		UNION ALL SELECT 'database: ' || datname FROM pg_database WHERE datname = '$QTI_PIE_PG_DATABASE' ORDER BY 1")" || return 2
	if [[ -n "$found" ]]; then
		echo "$found"
		return 1
	fi
}

case "${1:-}" in
	create) create ;;
	secrets) secrets ;;
	migrate) migrate ;;
	reset) reset ;;
	drop) drop ;;
	check-clear) check_clear ;;
	*)
		echo "usage: scripts/db.sh create|secrets|migrate|reset|drop|check-clear" >&2
		exit 2
		;;
esac
