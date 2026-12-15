#!/usr/bin/env bash
# The install gate: qti-pie's tree at a commit installs by itself, as a pin's fresh checkout does. The commit's tree is
# written into a scratch folder with vendor/grizzle and vendor/toolchain at the commits its gitlinks name, read from
# those submodules' repositories, and `pnpm install --frozen-lockfile --offline` runs there, so a workspace list or
# catalog the pinned grizzle outgrew, or a lockfile out of date with them, fails here (ERR_PNPM_OUTDATED_LOCKFILE),
# never in a consumer. The live checkout and its node_modules are never touched. Offline: the gate judges the lockfile
# against the tree, not the registry; a package missing from the store fails as such (ERR_PNPM_NO_OFFLINE_TARBALL),
# naming it, and is fetched by one online install, not by the gate.
#
# Usage: tools/install-gate.sh <commit> <scratch> [grizzle repository] [toolchain repository]
# <scratch> must not exist; it is left for inspection and removed by the caller. The repositories default to the
# checkout's own vendor/grizzle and vendor/toolchain.
set -euo pipefail

commit=$1
scratch=$2
root=$(git rev-parse --show-toplevel)
grizzle=${3:-$root/vendor/grizzle}
toolchain=${4:-$root/vendor/toolchain}

if [[ -e $scratch ]]; then
	echo "install-gate: $scratch exists; name a folder that does not, so no earlier tree is installed over" >&2
	exit 2
fi

mkdir -p "$scratch/vendor/grizzle" "$scratch/vendor/toolchain"
git -C "$root" archive "$commit" | tar -x -C "$scratch"
git -C "$grizzle" archive "$(git -C "$root" rev-parse "$commit:vendor/grizzle")" | tar -x -C "$scratch/vendor/grizzle"
git -C "$toolchain" archive "$(git -C "$root" rev-parse "$commit:vendor/toolchain")" | tar -x -C "$scratch/vendor/toolchain"

cd "$scratch"
pnpm install --frozen-lockfile --offline
