#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${FIREBASE_CLI:?Set FIREBASE_CLI to the official Firebase CLI executable}"
export SLEUTELSTAD_RUN_AUTH=1 CI=true
export XDG_CONFIG_HOME=${XDG_CONFIG_HOME:-/tmp/sleutelstad-firebase-cli}
mkdir -p "$XDG_CONFIG_HOME"
"$FIREBASE_CLI" emulators:exec --project demo-sleutelstad --only auth,firestore 'node --test firebase.integration.test.mjs'
