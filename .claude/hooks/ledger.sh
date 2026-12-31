#!/bin/sh
# Morrigan deployment ledger: what the operator answered, what was changed, and how to undo it.
# Plain POSIX sh on purpose: it runs on a fresh host, before Python, Node or jq are installed.
#
# It holds real addresses and names, so it lives OUTSIDE this public repo, mode 0700:
#   ${MORRIGAN_STATE_DIR:-${XDG_STATE_HOME:-~/.local/state}/morrigan}/current/
#     status          open | deployed | rolling-back
#     answers.jsonl   every AskUserQuestion call and its answers (written by the hook)
#     actions.jsonl   every change, its undo, and the outcome (written by the agent)
#     backups/        copies of files taken before they were changed
#     ROLLBACK.md     the rollback plan for this deployment, written when it finishes
set -eu
umask 077

STATE="${MORRIGAN_STATE_DIR:-${XDG_STATE_HOME:-$HOME/.local/state}/morrigan}"
CUR="$STATE/current"

die() { echo "ledger: $*" >&2; exit 1; }
now() { date -u +%Y-%m-%dT%H:%M:%SZ; }
status() { cat "$CUR/status" 2>/dev/null || echo none; }
need() { [ -d "$CUR" ] || die "no deployment is being tracked; run: ledger.sh start"; }

# JSON string body. Newlines and tabs are kept as escapes, other control characters are dropped.
esc() {
  printf '%s' "$1" | tr -d '\000-\010\013-\037' | sed 's/\\/\\\\/g; s/"/\\"/g' |
    awk '{ gsub(/\t/, "\\t"); if (NR > 1) printf "\\n"; printf "%s", $0 }'
}

start() {
  mkdir -p "$CUR/backups"
  case "$(status)" in
    rolling-back) die "a rollback is in progress; finish it with the morrigan-rollback skill first" ;;
  esac
  touch "$CUR/answers.jsonl" "$CUR/actions.jsonl"
  echo open > "$CUR/status"
}

# Reduce actions.jsonl to "id state undo-state", in the order the changes were planned.
summary() {
  sed -n 's/^{"ts":"[^"]*","kind":"\([a-z]*\)","id":"\([^"]*\)"\(,"state":"\([a-z]*\)"\)\{0,1\}.*/\1 \2 \4/p' \
    "$CUR/actions.jsonl" | awk '
      $1 == "plan"   { order[++n] = $2; did[$2] = "pending"; un[$2] = "-" }
      $1 == "result" { did[$2] = $3 }
      $1 == "undo"   { un[$2] = $3 }
      END { for (i = 1; i <= n; i++) print order[i], did[order[i]], un[order[i]] }'
}
known() { summary | grep -q "^$1 " || die "unknown action id: $1"; }

cmd="${1:-help}"; [ $# -eq 0 ] || shift
case "$cmd" in
  hook-prompt) # UserPromptSubmit: start tracking when the operator persona is invoked
    if grep -Eq '"prompt": *"[^"]*invoke morrigan-deployment-operator'; then
      start
      echo "Morrigan ledger is open at $CUR. AskUserQuestion answers are recorded there automatically."
      echo "Record every change you make, before you make it, as the persona's 'Keeping the ledger' section describes."
    fi ;;

  hook-answer) # PostToolUse on AskUserQuestion: append the whole event as one line
    case "$(status)" in
      open|rolling-back)
        event="$(tr -d '\n\r')"
        [ -n "$event" ] || die "the hook received no event; this answer was NOT recorded"
        printf '{"ts":"%s","event":%s}\n' "$(now)" "$event" >> "$CUR/answers.jsonl" ;;
      *) cat > /dev/null ;;
    esac ;;

  start) start; echo "$CUR" ;;
  path) echo "$CUR" ;;

  plan) # plan <target> <change> <undo>  -> prints an id
    need; [ $# -eq 3 ] && [ -n "$1" ] && [ -n "$2" ] && [ -n "$3" ] ||
      die "usage: ledger.sh plan <target> <change> <undo>"
    [ "$(status)" = open ] || die "status is $(status), not open; run: ledger.sh start"
    id="$(date -u +%Y%m%dT%H%M%S)-$$"
    printf '{"ts":"%s","kind":"plan","id":"%s","target":"%s","change":"%s","undo":"%s"}\n' \
      "$(now)" "$id" "$(esc "$1")" "$(esc "$2")" "$(esc "$3")" >> "$CUR/actions.jsonl"
    echo "$id" ;;

  result|undone) # result <id> ok|failed|skipped [note]   undone <id> ok|failed|kept [note]
    need; [ $# -ge 2 ] || die "usage: ledger.sh $cmd <id> <state> [note]"
    case "$cmd:$2" in
      result:ok|result:failed|result:skipped) kind=result ;;
      undone:ok|undone:failed|undone:kept) kind=undo ;;
      *) die "bad state for $cmd: $2" ;;
    esac
    known "$1"
    printf '{"ts":"%s","kind":"%s","id":"%s","state":"%s","note":"%s"}\n' \
      "$(now)" "$kind" "$1" "$2" "$(esc "${3:-}")" >> "$CUR/actions.jsonl" ;;

  status)
    echo "status: $(status)"; echo "path: $CUR"
    if [ -d "$CUR" ]; then
      echo "answers: $(wc -l < "$CUR/answers.jsonl" | tr -d ' ')"
      echo "actions (id, result, undo):"; summary | sed 's/^/  /'
    fi ;;

  finish) # deployment verified and ROLLBACK.md written
    need; [ "$(status)" = open ] || die "status is $(status), not open"
    [ -s "$CUR/ROLLBACK.md" ] || die "write $CUR/ROLLBACK.md first (see the morrigan-rollback skill)"
    p="$(summary | awk '$2 == "pending" { print $1 }')"
    [ -z "$p" ] || die "these actions have no result yet: $(echo $p)"
    echo deployed > "$CUR/status"; echo "deployed; rollback plan: $CUR/ROLLBACK.md" ;;

  rollback) # begin rolling back, or resume a rollback; works on an unfinished deployment too
    need; echo rolling-back > "$CUR/status"; echo "rolling back: $CUR" ;;

  close) # everything undone, or deliberately kept: archive the ledger
    need; [ "$(status)" = rolling-back ] || die "status is $(status), not rolling-back"
    # A failed or unresolved change may be half applied, so only a skipped one needs no undo.
    p="$(summary | awk '$2 != "skipped" && $3 != "ok" && $3 != "kept" { print $1 }')"
    [ -z "$p" ] || die "not undone yet: $(echo $p)"
    mkdir -p "$STATE/archive"; dest="$STATE/archive/$(date -u +%Y%m%dT%H%M%SZ)-$$"
    echo rolled-back > "$CUR/status"; mv "$CUR" "$dest"; echo "rolled back; ledger archived: $dest" ;;

  *) echo "usage: ledger.sh start | path | status | plan | result | finish | rollback | undone | close" >&2
     exit 1 ;;
esac
