# Starter repos: layout and pack formats

Two forkable template repos hold produced packs as drafts before promotion into the products.

    artrekha-tradecraft-pack-starter/
    antex-tradecraft-pack-starter/

## Shared layout

    README.md                     - what it is, how packs flow in, governance
    TASKS.md                      - repo convention: track steps here
    .gitignore                    - *.private.*, config/*.private.yaml, scratch
    sources/registry.yaml         - source catalogue (id, url, pattern, cadence, route, enabled)
    schedules/*.example.yaml       - cron for P1 harvest and P3 feed poll
    ledger/seen.jsonl             - dedup + parked ledger (see ledger.md)
    docs/METHODOLOGY.md           - points back to the Morrigan pattern skills
    docs/CONTRIBUTING.md          - draft-until-reviewed governance, ASCII, no real values
    samples/                      - P3 sample STIX bundle input (feed example)
    packs/                        - produced packs (drafts)

## ARTREKHA pack on disk (`packs/<pack-id>/`)

- `pack.json` - portable, carries everything needed to promote:

      {
        "id": "<pack-id>",
        "title": "<STEERING_PACKS title>",
        "status": "draft",
        "source": {"name":"...","url":"...","retrieved":"<date>","pattern":"oneshot|scheduled|feed"},
        "attack": {"tactics":["TA0001",...], "techniques":["T1190",...]},
        "dispositions": [{"tip":"...","disposition":"Adopted|Adopted(infra)|Not adopted (-> ANTEX)","mechanism":"..."}],
        "constraints": ["<operator-voice constraint>", "..."],
        "edge_cases": ["<destructive/irreversible step excluded or gated>", "..."],
        "coverage": {"TA0001":2, ...}
      }

- `README.md` - the human writeup: source, dispositions table (T-style), edge-case findings, and the
  promotion steps (where in `steering.ts` it goes).
- `steering-fragment.ts` - the exact `STEERING_PACKS` entry to paste, ASCII, matching the existing
  packs' operator-voice register.

## ANTEX pack on disk (`packs/`)

Exactly the product format:

- `<pack-id>.md` - source and principle, technique table (source technique -> ANTEX implementation
  -> Engage id -> coverage), inherited rules, how to extend.
- `<pack-id>.coverage.json` - machine-readable Engage contribution, same shape as
  `antex/docs/engage-coverage.json` with a `techniques` back-reference.

## registry.yaml row

    - id: dogesec-blog
      name: DOGESEC blog
      url: https://www.dogesec.com/blog/
      pattern: scheduled           # scheduled | oneshot | feed
      cadence: weekly              # for scheduled/feed
      route: [artrekha, antex]     # which starters receive packs
      enabled: true
      notes: CTI engineering; recent posts cover AOF/ARTEX detection
