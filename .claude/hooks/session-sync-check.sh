#!/usr/bin/env bash
# SessionStart hook: compact git/PR/docs snapshot injected as context so a
# fresh conversation (Rui's or Diogo's) always starts with an accurate
# picture instead of relying on memory of the AGENTS.md session protocol.
set +e

git fetch origin --quiet 2>/dev/null

BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
echo "## Sync check"
echo "- Branch: ${BRANCH:-unknown}"

if [ -n "$BRANCH" ] && git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
  COUNTS=$(git rev-list --left-right --count 'HEAD...@{u}' 2>/dev/null)
  AHEAD=$(echo "$COUNTS" | awk '{print $1}')
  BEHIND=$(echo "$COUNTS" | awk '{print $2}')
  if [ "${AHEAD:-0}" != "0" ] || [ "${BEHIND:-0}" != "0" ]; then
    echo "- vs remote tracking branch: ${AHEAD:-0} ahead, ${BEHIND:-0} behind"
  fi
else
  echo "- no remote tracking branch set for '$BRANCH' (never pushed yet?)"
fi

if [ "$BRANCH" != "main" ] && git show-ref --verify --quiet refs/remotes/origin/main; then
  MAIN_AHEAD=$(git rev-list --count "${BRANCH}"..origin/main 2>/dev/null)
  if [ -n "$MAIN_AHEAD" ] && [ "$MAIN_AHEAD" -gt 0 ] 2>/dev/null; then
    echo "- origin/main has $MAIN_AHEAD new commit(s) not in this branch — consider merging main in before continuing"
  fi
fi

if [ "$BRANCH" = "main" ] && git show-ref --verify --quiet refs/remotes/origin/main; then
  LOCAL_MAIN_BEHIND=$(git rev-list --count main..origin/main 2>/dev/null)
  if [ -n "$LOCAL_MAIN_BEHIND" ] && [ "$LOCAL_MAIN_BEHIND" -gt 0 ] 2>/dev/null; then
    echo "- local main is $LOCAL_MAIN_BEHIND commit(s) behind origin/main — pull before branching"
  fi
fi

if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  PRS=$(gh pr list --limit 10 --json number,title,author,headRefName \
    --template '{{range .}}#{{.number}} {{.title}} ({{.headRefName}}, @{{.author.login}}){{"\n"}}{{end}}' 2>/dev/null)
  if [ -n "$PRS" ]; then
    echo "- Open PRs:"
    echo "$PRS" | sed 's/^/  /'
  fi
fi

if [ -f docs/STATUS.md ]; then
  STATUS_DATE=$(git log -1 --format='%ad' --date=short -- docs/STATUS.md 2>/dev/null)
  echo "- docs/STATUS.md last updated: ${STATUS_DATE:-unknown} (read it for current state + next step)"
fi

if [ -f docs/DEVLOG.md ]; then
  echo "- docs/DEVLOG.md last entry:"
  tail -n 4 docs/DEVLOG.md | sed 's/^/  /'
fi

exit 0
