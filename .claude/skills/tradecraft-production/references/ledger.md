# The seen-ledger

`ledger/seen.jsonl` in each starter repo. One JSON object per line (JSONL). It is the dedup record
AND the parked/blocked record, so a scheduled run never re-produces a pack and a reviewer can see
what was skipped and why.

## Item-key

- P1 scheduled harvest: the post/issue URL.
- P2 one-shot bulletin: the bulletin URL (or a stable doc id).
- P3 STIX/TAXII feed: `<stix-id>@<modified>` so a revised object re-triggers but an unchanged one
  does not.

The `id` field is `<source_id>:<item-key>` (or just the STIX key for P3).

## Statuses

    produced      - a pack was written. Carry "pack": "<pack-id>".
    parked        - triaged out. Carry "reason": "<why>".
    fetch-blocked - acquire failed (client-side listing, 403, paywall). Carry "remedy": "<how>".
    superseded    - a newer item replaced this pack (P3 revised object). Carry "by": "<new key>".

## Examples

    {"id":"dogesec-blog:https://www.dogesec.com/blog/artex_detection_basics/","source":"dogesec-blog","url":"https://www.dogesec.com/blog/artex_detection_basics/","retrieved":"2026-12-29","status":"produced","pack":"okta-agent-identity-abuse"}
    {"id":"detectioneng:https://www.detectionengineering.net/p/2-blue-team-agents-id-build-or-buy","source":"detectioneng","url":"https://www.detectionengineering.net/p/2-blue-team-agents-id-build-or-buy","retrieved":"2026-12-29","status":"parked","reason":"strategy essay on SOC agent buying; no concrete TTP to emulate or deceive"}
    {"id":"ollieatncsc:listing","source":"ollieatncsc","url":"https://substack.com/@ollieatncsc","retrieved":"2026-12-29","status":"fetch-blocked","remedy":"profile listing is client-side; harvest ctoatncsc.substack.com/archive, the RSS feed, or an operator-supplied post URL"}

## Reading and writing

Append-only in normal operation. To re-produce a pack after a source correction, change the old
line's status to `superseded` and append a new `produced` line; do not delete history. Keep it
ASCII and one object per line so it diffs cleanly and a cron run can grep it.
