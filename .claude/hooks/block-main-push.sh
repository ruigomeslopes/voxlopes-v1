#!/usr/bin/env bash
# PreToolUse(Bash) hook: block `git push` that would land directly on `main`.
# Substitutes for GitHub branch protection, which requires GitHub Pro on a
# private repo (confirmed unavailable on this repo's free plan). All changes
# must reach main via a reviewed Pull Request instead.
set +e

INPUT=$(cat)
CMD=$(printf '%s' "$INPUT" | python3 -c "
import json, sys
try:
    print(json.load(sys.stdin).get('tool_input', {}).get('command', ''))
except Exception:
    print('')
" 2>/dev/null)

FOUND=false
REST=()
read -ra TOKENS <<< "$CMD"
for ((i = 0; i < ${#TOKENS[@]} - 1; i++)); do
  if [ "${TOKENS[$i]}" = "git" ] && [ "${TOKENS[$i + 1]}" = "push" ]; then
    FOUND=true
    REST=("${TOKENS[@]:$((i + 2))}")
    break
  fi
done

[ "$FOUND" = true ] || exit 0

BRANCH_ARGS=()
for tok in "${REST[@]}"; do
  case "$tok" in
    -*) continue ;;
    origin|upstream) continue ;;
    *:*) BRANCH_ARGS+=("${tok##*:}") ;;
    *) BRANCH_ARGS+=("$tok") ;;
  esac
done

CUR_BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
TARGETS_MAIN=false

if [ ${#BRANCH_ARGS[@]} -eq 0 ]; then
  [ "$CUR_BRANCH" = "main" ] && TARGETS_MAIN=true
else
  for b in "${BRANCH_ARGS[@]}"; do
    if [ "$b" = "main" ]; then
      TARGETS_MAIN=true
    elif [ "$b" = "HEAD" ] && [ "$CUR_BRANCH" = "main" ]; then
      TARGETS_MAIN=true
    fi
  done
fi

if [ "$TARGETS_MAIN" = true ]; then
  cat <<'JSON'
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"Direct push to main is blocked in this project. Changes reach main only via a reviewed Pull Request (the co-auditoria step) - run `gh pr create --base main` from your feature branch instead. This hook substitutes for GitHub branch protection, unavailable on this private free-tier repo."}}
JSON
fi
exit 0
