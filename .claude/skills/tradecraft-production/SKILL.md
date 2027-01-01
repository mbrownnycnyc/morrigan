---
name: tradecraft-production
description: The Morrigan methodology for running a tradecraft-pack production line that feeds ARTREKHA (offensive emulation) and ANTEX (deception). Defines the common six-stage pipeline (acquire, triage, research, produce, register, review), the relevance-and-routing gate, the dedup/parked ledger, and draft-until-reviewed governance; then dispatches to a cadence pattern - scheduled harvest, one-shot bulletin, or STIX/TAXII feed - and to the per-product producer skills. Use when someone wants to stand up tradecraft-pack production, turn a stream of threat sources into ARTREKHA/ANTEX packs, decide whether a source becomes a pack and which product it routes to, or understand how the pack pipeline and the starter repos fit together. Not itself a producer: the ARTREKHA pack is written by artrekha-tradecraft-pack and the ANTEX pack by antex-tradecraft-pack.
---

# Tradecraft pack production (methodology hub)

Morrigan is the operator glue. This skill runs the production LINE that turns a flow of threat
sources into **tradecraft packs** for the two product fleets. It does not write a pack itself - it
acquires, triages, routes, dedups, registers and governs, then hands the actual pack to a producer
skill in the product repo.

- Offensive emulation packs: **`artrekha-tradecraft-pack`** (in `artrekha/.claude/skills/`) ->
  `STEERING_PACKS` entry + `docs/steering/` writeup + ATT&CK coverage note.
- Deception packs: **`antex-tradecraft-pack`** (in `antex/.claude/skills/`) ->
  `docs/tradecraft/<id>.md` + `<id>.coverage.json`, mapped to MITRE Engage.
- Detection rules: no producer skill yet; write the pack by hand in `gtfo/packs/<id>/` (format: `gtfo/docs/SPEC.md` section 8.1) ->
  Sigma or Suricata rules with samples and a `frameworks.json`. GTFO loads them as drafts and refuses what it cannot test.

Drafts land in the two starter repos (`artrekha-tradecraft-pack-starter`,
`antex-tradecraft-pack-starter`), never directly in the product repos. Promotion into a product is a
reviewed, human action.

## The one pipeline (every pattern feeds it)

1. **Acquire** - the cadence pattern fetches the source and emits a normalised intake record
   (`source_id`, `url`, `retrieved`, `title`, `raw_ref`, `content_type`).
2. **Triage** - the relevance-and-routing gate (below). Dedup against `ledger/seen.jsonl`. An item
   with no concrete TTP is PARKED with a reason, not forced into a pack.
3. **Research** - hand the intake record to the chosen producer skill's deep-research step
   (REQUIRED there; do not skip). Edge cases and failure modes are enumerated before any constraint.
4. **Produce** - the producer skill emits the pack in the product's on-disk format.
5. **Register** - write the pack + a `seen` ledger entry into the matching starter repo as a DRAFT.
6. **Review** - a human promotes the draft into the product repo. Never automatic.

## Relevance-and-routing gate (stage 2)

Decide, per item, which products it feeds. A source commonly yields one pack of each kind.

- **-> ARTREKHA** only if emulating the technique makes an *authorized* test **quieter, safer for the
  client, or more accountable** (the adoption rule). Destructive, self-propagating, evasion or
  anti-forensics behaviour is **excluded** from steering; where useful it is routed to ANTEX instead.
- **-> ANTEX** if the attacker **interacts with** something we can make fake (poison, not venom) and
  the lure can be designed so it never fires on an allowlisted client.
- **-> GTFO** if the behaviour leaves a trace in a log somebody already keeps. Alert only, never a fence. Say which log and fields it needs.
- **-> both** when the source describes an attacker behaviour the red fleet should emulate safely
  *and* the attacker touches something the blue fleet can fake.
- **-> parked** when the item is strategy, commentary or news with no concrete technique. Record a
  `parked` ledger entry with the reason; a later item from the same source may still produce a pack.

Routing details and a worked decision table: `references/routing.md`.

## The ledger (dedup + parked, stage 2 and 5)

`ledger/seen.jsonl` in each starter repo, one JSON object per line. Shapes:

    {"id":"<source_id>:<item-key>","source":"<source_id>","url":"...","retrieved":"<date>","status":"produced","pack":"<pack-id>"}
    {"id":"...","source":"...","url":"...","retrieved":"...","status":"parked","reason":"strategy; no concrete TTP"}
    {"id":"...","source":"...","url":"...","retrieved":"...","status":"fetch-blocked","remedy":"use archive/RSS or operator-supplied post URL"}

Item-key: post URL for P1, bulletin URL for P2, `<stix-id>@<modified>` for P3. Before producing,
check the key is not already `produced`; a seen key is skipped. Full shapes: `references/ledger.md`.

## Pick the cadence pattern

| Source behaviour | Pattern skill | Example sources |
|---|---|---|
| Revisit a blog/newsletter on a timer | `tradecraft-scheduled-harvest` | dogesec blog, detectionengineering archive, ollieatncsc |
| A single bulletin/CVE, now | `tradecraft-oneshot-bulletin` | Microsoft / ThreatLocker NemesIIS advisories |
| A STIX/TAXII feed, as objects arrive | `tradecraft-feed-stix-taxii` | a TAXII 2.1 collection; a STIX 2.1 bundle |

Each pattern skill owns stage 1-2 for its cadence and then calls back into this pipeline for 3-6.

## Governance (binding, inherited from the products)

- **Draft-until-reviewed.** Writing a pack does not deploy it. Live deception / live steering is a
  signed, human action under each product's Rules of Engagement.
- **ARTREKHA RoE:** authorized targets only (two-person sign), findings-not-loot (redact, no bulk
  exfil), no provider resource change, artifact ledger, adoption rule.
- **ANTEX RoE:** poison-not-venom (never act against the caller), allowlisted clients are never
  deceived, decoys on defender-owned surfaces only.
- **No real values committed.** Real targets/secrets live only in gitignored product config. Decoy
  values stay generic (`example.lan`, `192.0.2.0/24`, personas `dana`/`lee`). Public bulletin IOCs
  may be cited as *source reference*; committed decoy artifacts use generic placeholders.
- **Frameworks.** Map each pack to the catalogue in `gtfo/packs/frameworks.json` (ATT&CK, D3FEND, AWS/Azure/Google Cloud security pillars,
  Microsoft cloud security benchmark, CIS v8.1, NYDFS 500). Check an id at its publisher before adding it. "Supports", never "compliant".
- **ASCII only** in every file and log.

## Standing up a new production line (checklist)

1. Clone the two starter repos (or the one you need).
2. Add each source to `sources/registry.yaml` with its pattern, cadence and route.
3. For P1/P3, register the schedule from `schedules/*.example.yaml` using the `schedule` skill.
4. Let the pattern skill run the pipeline; review each draft before promoting it into the product.

References: `references/pipeline.md` (stage detail), `references/routing.md` (the gate),
`references/ledger.md` (ledger shapes), `references/starter-repos.md` (repo layout and pack formats).
