# Prose rules and content basis

The reader is the person who does the work, and the reviewer who closes it. Neither wrote
the issue. Each sentence must give them a fact, an action, or a test.

## General rules

- Write in American English, in the STE style: short sentences, active voice, one action
  for each step, no contractions, no semicolons, no marketing words.
- Use the established term of the field: SLA, KRI, risk acceptance, root cause analysis,
  change control, inherent risk tier. Never replace it with a metaphor or a coined label.
- State the relation outright: "X depends on Y", "the tier sets the SLA".
- No slogans, no fragments, no punchline triplets.
- Every number has a unit, and every observed number has a date: "120 of 200 vendors
  (60%) on 2026-12-17". A number from your own memory, not from a read or a fetched source,
  goes in the report as a figure to check.
- Name issues by key, and give the full URL at least once in the tree. Never use local
  codes (P01, T3, G07) that the reader cannot resolve. A gap ID that the source deck also
  uses (for example G01 to G25) is allowed, because the reader can find it there.
- Do not restate counts from another document. Cite the section or the requirement ID.
- Name a role in its shortest exact form: "the vendor risk lead", "the CISO".
- A dated milestone that nobody approved gets "(proposed)" after the date.
- Every fact has a citation marker in the plan file: `[Rn]` for research, `[Dn]` for an
  environment read. The markers do not go to Jira. The rules are in description-format.md, and the
  research depth rules are in research-briefs.md.
- Each Task covers the full lifecycle of its deliverable. See lifecycle.md.

## What each field must say

### Epic

| Field | Content basis | Test |
|---|---|---|
| OBJECTIVE | Current state, target state, and the outcome, in one paragraph. Name the regulation if one drives it. | A reader can say what changes and why in one sentence. |
| SPECIFIC | One bullet for each Task, or for each group of related Tasks, in Task order. Each bullet names the deliverable (a standard, a gate, a feed, a report). | Each Task maps to exactly one bullet. |
| MEASURABLE | Targets as numbers: coverage %, counts at 0, SLA attainment %, cadence. Give the baseline from environment discovery. | Each target can be read from a named system on a given day. |
| ACHIEVABLE | The controls, tools, pages, records and Jira issues that exist. Name the one or two new decisions in scope. | Each claim of "exists" came from a logged environment read. |
| RELEVANT | Why the work matters now: real incidents from the last three years (name, year, mechanism), breach data (with source, year and %), and the regulation sections. For a topic outside security, use the matching evidence, such as outages, costs, customer impact or obligations. | Each threat or need named here is answered by at least one Task. |
| TIME-BOUND | 3 to 5 dated milestones, each a set of deliverables. The last date equals the Epic due date. | Each milestone is a date, not a quarter. |
| SOURCES | Wiki pages as full URLs. External sources by name, issuer and date. | Each internal source has a URL that opens. |

### Task

| Field | Content basis | Test |
|---|---|---|
| GOAL | What the Task makes true, and the gap today with a count or a fact from discovery. | One paragraph, two to three sentences. |
| DONE WHEN | 3 to 6 checkable conditions: an approved artifact, a number met, a record in a system, a recurring job that runs. | A reviewer can check each bullet with no help from the author. |
| REFERENCES | The pages, standards, issues and records the work depends on. | Each reference is a URL or an issue key. |

### Sub-task

| Field | Content basis | Test |
|---|---|---|
| STEPS | 3 to 8 actions in order. Start each with a verb. Name the system, the field, the role, the regulation section, or the skill to run if one exists for the step. | Each step is one action that one person can start today. |
| ACCELERATORS | What exists already that the steps use: a page, a record, a tool feature, a count with its date. | Each item came from environment discovery. |
| DONE WHEN | One or two checks, best a read that a machine can run (a query result, a Jira record, a page status). | The check proves this Sub-task and nothing larger. |

## Program components

A program Epic covers the full life cycle. Start from this list, and keep the items that
the research supports. Add topic items. Each kept item becomes one Task. The list fits a security
or risk program. For another topic, keep the idea of each item and change the content.

- Governance: a standard, a RACI, a maturity baseline, an annual review.
- Inventory and scope: one list with an owner and a tier for each item.
- Review gates: where the review sits in the intake or onboarding process, and what blocks
  the next step.
- Assessment depth by tier: what evidence each tier must give.
- Cadence for the existing population: reassessment intervals by tier, and a backlog plan.
- Continuous monitoring: feeds, alert triage SLA, who acts.
- Incident management: the playbook, the notification deadlines that apply,
  tabletop exercises.
- Metrics: a KRI framework, plus one Sub-task for each metric (definition, owner, data
  source, query, target, threshold, reporting cadence).
- Findings and risk treatment: SLAs by severity, risk acceptance, exceptions, issue records.
- Contracts or configuration standards: required clauses or settings.
- Exit: offboarding, access removal, exit and continuity plans.
- Emerging risk: for example AI vendors, or new attack surface types.

### AOF-D program components

For the Agentic-Offensive-Framework Defense (AOF-D) program, use this list in place of the
generic one. The program is four prongs and the strategies that populate them, plus the Morrigan
triad (ARTREKHA red, ANTEX blue, GTFO purple) that adds the active-defense layer. Size the Epic
one of two ways:

- **Whole program.** Epic = the AOF-D program. One Task for each in-scope strategy below, plus a
  governance Task and a metrics Task. 8 to 16 Tasks.
- **One strategy.** Epic = one row of the strategy paper's Table 1. This is the mode Prompt A in
  `morrigan-aofd-defense-strategy.pdf` drives. Tasks = the concrete implementation steps of that
  one strategy. Carry the prong (I to IV) and posture (proactive/reactive) labels through.

Prong I, know the ground (proactive; attack-surface knowledge and reduction):
- Strategy 1: external attack-surface knowledge and reduction (EASM, continuous discovery, the
  scope-and-discover phases of CTEM).
- Strategy 2: SaaS and third-party exposure (tenant inventory, posture, SSPM).

Prong II, harden ingress (proactive and reactive; what gets in):
- Strategy 3: software dependency ingress (SBOM, SLSA provenance, SCA, signed artifacts).
- Strategy 4: time to vulnerability mitigation and remediation (CISA KEV deadlines, EPSS, SSVC;
  remediation SLAs by tier).

Prong III, answer what gets through (reactive; incident response and hunting):
- Strategy 5: incident-response analysis (triage, scoping; NIST SP 800-61r3).
- Strategy 6: containment (reversible, out of band; this is where GTFO fits).
- Strategy 7: time to incident-response eradication (eradication SLAs, root-cause closure).
- Strategy 8: threat-hunting preparedness and observability (PEAK, TaHiTI, OpenTelemetry,
  detection coverage).

Prong IV, turn the attacker's effort back (active defense; the Morrigan triad):
- D1: deceive inline (ANTEX), inline layer-7 deception against an automated attacker.
- D2: change the attacker's cost out of band (GTFO), reversible containment on an ANTEX verdict.
- The proving harness (ARTREKHA), a governed, two-person-signed red capability that continuously
  proves the prongs hold. Map its technique set to MITRE ATT&CK; map D1 and D2 to MITRE Engage.

Governance and metrics (keep for the whole-program Epic):
- Governance: the AOF-D standard, a RACI across red, blue and purple, the two-person-sign rule for
  any ARTREKHA scope (the drafter is never the signer), an annual review.
- Metrics: one Sub-task for each metric, with definition, owner, data source, query, target,
  threshold and cadence. Typical set: attack-surface drift, KEV-overdue count (target 0), MTTR by
  severity tier, mean time to contain, deception false-positive rate (target 0), hunt coverage.

Keep the strategies the engagement scope supports. Drop a prong the operator is not running yet,
and say so in the report. When the Morrigan triad itself is in scope, each system (ARTREKHA, ANTEX,
GTFO) is stood up by its own Morrigan deployment skill, so the Sub-task STEPS name that skill (for
example `artrekha-engagement-scope`, `antex-protected-services`, `gtfo-firewall-integration`)
rather than restating the wizard here.

## Environment discovery

List the read tools that the agent has in this session: MCP servers, skills and CLIs. Choose
the reads that answer a question of the plan. Do not guess a tool name. Typical finds:

| Look for | Where |
|---|---|
| Existing and duplicate work | Jira search with the topic words and labels, across all projects that you can read |
| Existing standards, processes, charters, SOPs | the wiki or the document store |
| Policies and controls, and their compliance state | the governance, risk and compliance tool |
| Assets, applications, vendors | the asset inventory, the CMDB, the cloud accounts |
| Identity exposure | the identity provider |
| Detection coverage | the SIEM or the monitoring tool |
| Current behavior and configuration | the source code repositories |
| Attachments and decks of earlier analyses | the Jira and wiki attachments |

Use read operations only. If the agent can read Jira and nothing else, do the Jira searches, then
ask the user for the facts that the plan needs. Log each answer as an entry with the source
`user`. Never invent a baseline: if nobody knows it, make "measure the baseline" a step.

Log every read in `discovery.json` (format in research-briefs.md), with its count, whether the
result was truncated, and the time. Then record what the read showed in `finding`. The `Dn` id
is what the plan cites.

Put the counts in MEASURABLE (as a baseline), in ACCELERATORS, or in GOAL (as the gap), with
the `[Dn]` marker. A zero result can mean that your account cannot see the records: it is
unknown, not absent. A truncated read gives a partial count: say "at least". Do the discovery
for each Task, not only for the Epic. Each Task needs to know what exists for its own deliverable.

## Overlap with other work

Before you write the plan, compare the Task list with the work that discovery found:

- An open issue that delivers the same thing: reference it in the Task, and make the Task
  depend on it or extend it. Do not create a second copy.
- A closed issue or a published page: cite it in ACHIEVABLE or ACCELERATORS as an asset.
- Two Tasks in this plan that build the same thing: merge them.

List each overlap and its decision in the report, under Found.

## Reshape mapping

When you reshape an existing tree, move the old content into the new fields like this:

| Old content | New place |
|---|---|
| S.M.A.R.T. targets and dates on a Task | GOAL and DONE WHEN |
| "Controls in place", "Related work" | REFERENCES (Task), or a step (Sub-task) |
| Owner or team | first step: "Assign the work to <team>." |
| Dependency | a step: "Do not start until <KEY> is Done." |
| Now / Soon / Later ranking | last step: "Finish within <30 / 60 / 90> days after the start date (<RANK> ranking)." |
| Accelerators, evidence, data | folded into the steps that use them |
| Risk statement, scores, sizes, slide numbers | dropped. List them in the report |
| Local codes (P01 to P12) | the real issue key |

Issue links (Blocks, Relates) stay as they are. Do not change fields other than the
description.
