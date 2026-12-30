# Research briefs

The plan is only as good as its research. This file sets the depth rules, the brief that
each research subagent gets, and the format of `research.md` and `discovery.json`.
The validation refuses a plan without both files.

## Depth rules

- **Primary sources first.** A primary source is the regulation text, the standards body, the
  breach report itself, the vendor's or the victim's own incident statement, or a government
  advisory (CISA, FBI, NIST). News, blogs and aggregators are secondary. Use them to find the
  primary source. If you cite one, mark it `secondary`. Every figure that rests on
  one goes in a list in the final report.
- **Two sources for a secondary figure.** A number in RELEVANT needs a primary source, or two
  independent secondary sources.
- **Recency.** Incidents and breach data come from the last three years. Regulations and
  frameworks are the current version. Check the amendment or the revision date.
- **No memory.** Do not cite a fact that you did not read in a source during this run. If you
  cannot fetch a source, leave the fact out of the plan, and name it in the report.
- **Conflicts.** When two sources disagree, write both values in `claims`, choose one, and
  give the reason.
- **Minimum depth** for a major initiative:
  - 5 or more incidents or breach-data sources (the validation requires 3).
  - Every regulation that applies, with the section numbers.
    If no regulation applies, say why in the report.
  - 2 or more frameworks, with the control or subcategory IDs.
  - One deliverable brief for each Task, or for each group of related Tasks.
  - One definition source for each metric.

The briefs are written for a security or risk initiative. For another topic, keep briefs C, D and
E, and change brief A to the evidence that shows the need (outages, costs, customer impact) and
brief B to the obligations that apply. Say in the report what you changed.

## How to run the briefs

Run briefs A to E in parallel subagents if the agent has them, or else one after the other.
Before brief B, set <sector> and <jurisdictions> from the user or the project context. If they
are not known, ask. Give each subagent:

1. the topic, the initiative scope, and the draft Task list (or the program components list in
   prose-rules.md if there is no draft yet),
2. its brief below, word for word,
3. its id range, so that the entries merge without a clash,
4. the entry format in this file.

Each subagent returns only entries in the `research.md` format. Merge them into one
`research.md` next to the plan file. Read the entries before you use them: a subagent can be
wrong in a confident tone. Open the URL of each figure that you put in RELEVANT or MEASURABLE.

### Brief A. Threats and incidents (R100 to R199)

Find real incidents from the last three years in which a failure in <topic> was the initial
access, the cause, or the reason the impact grew. For each incident give the victim (or the
sector if the victim is not public), the year, the attack mechanism, the control that failed
or that would have stopped it, and the impact with numbers. Prefer the victim's statement,
the regulator's order, the CISA or FBI advisory, or the incident-response firm's report. Add
the breach-data reports with the figures for <topic>: Verizon DBIR (current and previous year),
IBM Cost of a Data Breach, Mandiant M-Trends, and the CISA KEV catalog where it applies. Use
Kind `incident` or `breach-data`.

### Brief B. Regulations and supervisory guidance (R200 to R299)

Find each regulation and supervisory guidance that applies to <topic> for an organization in
<sector> that operates in <jurisdictions>. Check the sector rules, the privacy and breach
notification laws, the disclosure rules for public companies, and the contractual standards
(for example PCI DSS for card data). Leave out a rule that does not apply. For each one give
the section number, the obligation in one sentence, the deadline or the clock, and who must
do it. Use Kind `regulation`.

### Brief C. Frameworks and maturity models (R300 to R399)

Map <topic> to the current frameworks: CIS Controls v8.1 (safeguard IDs and implementation
groups), NIST CSF 2.0 (subcategory IDs), NIST SP 800-53 Rev. 5 (control IDs), ISO/IEC 27001:2022
Annex A, and the topic frameworks (for example Shared Assessments for third-party risk, Gartner
CTEM for exposure management, OWASP for application security). Find a maturity model for
<topic> if one exists, with its levels and its scoring method. Use Kind `framework`.

For an AOF-D strategy, anchor to the framework the strategy row names and to the program's standard
set, by prong: EASM and Gartner CTEM for Prong I; SSPM for Strategy 2; SBOM, SLSA and SCA for
Strategy 3; CISA KEV, EPSS and SSVC for Strategy 4; NIST SP 800-61r3 for Strategies 5 to 7; PEAK
and TaHiTI for Strategy 8; and MITRE ATT&CK, MITRE Engage, the MITRE Active Defense strategy, and
the OWASP Top 10 for LLM and for Agentic Applications for Prong IV (the Morrigan triad). Record the
control, technique or subcategory IDs, not only the framework name.

### Brief D. Deliverable lifecycle, one brief for each Task (R400 to R499)

For the deliverable of the Task "<Task summary>", find what a good version looks like, from
standards bodies, regulators, and published peer practice. Answer each stage:
design (the decisions and the required content), build (the structure, a template if one is
public), approve (who must sign off, and how often), operate (the cadence, the roles, the
hand-over to daily operation), measure (how the deliverable is shown to work), and review (the
review interval, and what starts an early review). Name the common ways this deliverable
fails. Use Kind `practice`.

### Brief E. Metrics (R500 to R599)

For each metric in the draft (or for the metrics that a <topic> program should report), find a
source for its definition, the formula (numerator and denominator), typical targets or
benchmarks, the data source type, and the reporting cadence. Prefer KRI guidance from
regulators, standards bodies and industry groups. Use Kind `metric`.

### Environment discovery (D1 and up, main agent)

Do this yourself, or in a subagent that has the same read tools. Log every read in
`discovery.json`, also a read that fails: a permission error is a visibility gap, and the plan
can cite it as one. Then set the `finding` of each read that the plan uses. See the list of
reads in prose-rules.md.

Data rule: a `note` or a `finding` holds counts, system names, page titles and issue keys. It
never holds customer, personal or financial data. Write "30 of 40 enabled guest
accounts have no MFA", never the account names.

## research.md format

```
# Research: <topic>

## Brief A. Threats and incidents

### R101
- Title: Snowflake customer data theft campaign (UNC5537)
- Publisher: Google Cloud Mandiant
- Date: 2024-06-10
- Type: primary
- Kind: incident
- URL: https://cloud.google.com/blog/topics/threat-intelligence/unc5537-snowflake-data-theft-extortion
- Claims: Attackers used credentials stolen by infostealer malware to sign in to customer
  Snowflake tenants that had no MFA. About 165 organizations were notified.
- Conflict: <optional: other values and why this one was chosen>
```

- One `### Rnnn` heading for each source, then `- Key: value` lines.
- Required keys: Title, Publisher, Date (YYYY, YYYY-MM or YYYY-MM-DD), Type (`primary` or
  `secondary`), Kind (`incident`, `breach-data`, `regulation`, `framework`, `practice`,
  `metric`, `vendor`, `internal`), Claims, and URL or Reference (for a text without a URL,
  for example a regulation section).
- A `## ` heading groups the entries. It is not an entry.

## discovery.json format

Add one entry for each read, at the time of the read. Do not fill it in later from memory.

```json
[
  {
    "id": "D1",
    "source": "wiki",
    "operation": "search pages",
    "query": "text contains \"third party risk\"",
    "count": 37,
    "truncated": false,
    "total": 37,
    "observedAt": "2026-12-17T14:02:11Z",
    "error": null,
    "note": "Existing vendor risk standards and processes",
    "finding": "No vendor risk standard page. One charter covers the review service."
  }
]
```

- `source` is the system, or `user` for a fact that the user gave.
- `operation` and `query` let another person repeat the read. Use the real tool name.
- `total` is `null` when the tool does not give it. `error` holds the message of a failed read.
- Never write a token or a password in this file.
