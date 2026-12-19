#!/usr/bin/env bash
cd -- "$(dirname -- "$0")" || exit 1
if command -v node >/dev/null 2>&1; then node serve.mjs; else python3 -m http.server 8765 --directory dist; fi
