#!/usr/bin/env bash
# TEMPORARY, for local testing: installs @plone/plate and
# @kitconcept/volto-plate from local checkouts instead of npm, until both are
# released.
#
#   scripts/link-local-packages.sh <Aurora checkout> <volto-plate checkout>
#
# To refresh: run it again after every change in one of the checkouts, then
# restart the frontend. It also has to run once after a checkout of this
# branch, before `make install`. It only reads the checkouts, whose own
# dependencies must be installed.
#
# A plain `link:` to the checkouts would resolve the dependencies of the
# packages from the checkouts' own node_modules, with React 19 and second
# copies of platejs, slate and @plone/registry. So this packs the packages as
# for a release, which also turns their `workspace:` and `catalog:` versions
# into real ones, and unpacks them in `.local-packages/`. The overrides in
# `pnpm-workspace.yaml` install them from there, with the dependencies of this
# workspace.
set -euo pipefail

usage="Usage: $0 <Aurora checkout> <volto-plate checkout>"
aurora=$(cd "${1:?$usage}" && pwd)
volto_plate=$(cd "${2:?$usage}" && pwd)
frontend=$(cd "$(dirname "$0")/.." && pwd)

# pack <package folder> <name in .local-packages>
pack() {
  local packed target="$frontend/.local-packages/$2"
  packed=$(mktemp -d)
  (cd "$1" && pnpm pack --pack-destination "$packed" >/dev/null)
  if [ -d "$target" ]; then rm -r "$target"; fi
  mkdir -p "$target"
  tar xzf "$packed"/*.tgz -C "$target" --strip-components 1
  rm -r "$packed"
}

pack "$aurora/packages/plate" plone-plate
pack "$volto_plate/frontend/packages/volto-plate" volto-plate

cd "$frontend"
pnpm install
