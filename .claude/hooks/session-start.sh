#!/bin/bash
# SessionStart hook: gets a claude.ai cloud session ready to run bin/guard, bin/meta,
# bin/check-pages and the pre-commit hook. Local and dev container sessions use
# bin/setup instead, so this does nothing unless CLAUDE_CODE_REMOTE is true.
# Safe to re-run: each step is skipped when already done.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

# Install output goes to stderr; stdout stays empty.
exec 1>&2

cd "${CLAUDE_PROJECT_DIR:-$(dirname "${BASH_SOURCE[0]}")/../..}"
HOOK=.claude/hooks/session-start.sh

# bin/meta needs a UTF-8 locale. Set it here and for the rest of the session.
export LANG=C.UTF-8
if [ -n "${CLAUDE_ENV_FILE:-}" ] && ! grep -qs '^export LANG=C.UTF-8$' "$CLAUDE_ENV_FILE"; then
  echo 'export LANG=C.UTF-8' >>"$CLAUDE_ENV_FILE"
elif [ -z "${CLAUDE_ENV_FILE:-}" ]; then
  echo "session-start: CLAUDE_ENV_FILE is unset; run 'export LANG=C.UTF-8' before bin/meta." >&2
fi

# Gems live outside the repo, so ask Bundler rather than keep a hash file.
bundle check >/dev/null 2>&1 || bundle install

# npm packages for bin/check-pages, reinstalled when the manifests or this script change.
stamp=node_modules/.session-start.sha256
want=$(cat package.json package-lock.json "$HOOK" | sha256sum | cut -d' ' -f1)
if [ "$(cat "$stamp" 2>/dev/null || true)" != "$want" ]; then
  rm -f "$stamp"
  npm install --no-fund --no-audit
  echo "$want" >"$stamp"
fi

# Download Chromium only if Playwright can't find one (cloud images usually ship it).
if ! node -e 'process.exit(require("fs").existsSync(require("playwright").chromium.executablePath()) ? 0 : 1)' 2>/dev/null; then
  npx playwright install chromium
fi

# Same as bin/setup: run .githooks/pre-commit (gitleaks, then bin/precommit).
git config core.hooksPath .githooks

# gitleaks, for the pre-commit hook's staged secret scan. Last, and allowed to fail,
# so a download problem never blocks the steps above; the hook then skips the scan.
# Linux only, so a local run can't replace a Homebrew gitleaks in /usr/local/bin.
# Keep the version and checksums in step with .devcontainer/Dockerfile and
# .github/workflows/checks.yml. Each step exits on failure itself, because set -e
# does not apply inside a subshell whose status || tests.
GITLEAKS_VERSION=8.30.1
GITLEAKS_SHA256_AMD64=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
GITLEAKS_SHA256_ARM64=e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080
if [ "$(uname -s)" = Linux ] &&
  [ "$(/usr/local/bin/gitleaks version 2>/dev/null || true)" != "$GITLEAKS_VERSION" ]; then
  (
    case "$(uname -m)" in
      x86_64) arch=x64; sha=$GITLEAKS_SHA256_AMD64 ;;
      aarch64 | arm64) arch=arm64; sha=$GITLEAKS_SHA256_ARM64 ;;
      *) echo "session-start: no gitleaks build for $(uname -m)" >&2; exit 1 ;;
    esac
    tmp=$(mktemp -d) || exit 1
    trap 'rm -rf "$tmp"' EXIT
    curl -fsSL --retry 5 --retry-delay 2 --retry-all-errors \
      "https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/gitleaks_${GITLEAKS_VERSION}_linux_${arch}.tar.gz" \
      -o "$tmp/gitleaks.tar.gz" || exit 1
    echo "${sha}  $tmp/gitleaks.tar.gz" | sha256sum -c - || exit 1
    tar -xzf "$tmp/gitleaks.tar.gz" -C /usr/local/bin gitleaks || exit 1
    /usr/local/bin/gitleaks version
  ) || echo "session-start: gitleaks install failed; the pre-commit hook will skip the secret scan" >&2
fi
