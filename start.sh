#!/usr/bin/env bash

# Starts QualiRépar Express from a macOS or Linux terminal.
# Node.js is intentionally not installed by this script: system-level
# installation depends on the host operating system and user permissions.

set -Eeuo pipefail

readonly MINIMUM_NODE_MAJOR=18
readonly NODE_DOWNLOAD_URL="https://nodejs.org/"
readonly PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  printf 'Usage: ./start.sh\n\nVérifie Node.js, installe les dépendances si nécessaire, compile puis démarre l’application.\n'
  exit 0
fi

if [[ $# -gt 0 ]]; then
  printf 'Argument non reconnu : %s\nUtilisez ./start.sh --help pour l’aide.\n' "$1" >&2
  exit 2
fi

print_node_install_help() {
  printf '\nNode.js %s+ est requis. Installez la version LTS recommandée depuis :\n%s\n\n' \
    "$MINIMUM_NODE_MAJOR" "$NODE_DOWNLOAD_URL" >&2
}

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  print_node_install_help
  exit 1
fi

node_version="$(node --version)"
node_major="${node_version#v}"
node_major="${node_major%%.*}"

if ! [[ "$node_major" =~ ^[0-9]+$ ]] || (( node_major < MINIMUM_NODE_MAJOR )); then
  printf '\nVersion Node.js détectée : %s\n' "$node_version" >&2
  print_node_install_help
  exit 1
fi

cd "$PROJECT_DIR"

if [[ ! -d node_modules ]]; then
  printf 'Installation des dépendances…\n'
  npm ci
fi

printf 'Compilation de l’interface…\n'
npm run build

printf '\nDémarrage de QualiRépar Express…\n'
exec npm start
