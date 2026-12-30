# Examples

These examples are fictional. The issue keys, the URLs, the internal counts and the dates are
invented. Copy the shape and the level of detail. Do not copy the facts: research them again
for each topic. The citation markers are left out, as in the text that goes to Jira.

## Create mode: Epic (Improve third-party risk management)

```
OBJECTIVE:
Change the third-party risk management (TPRM) program from a review of new vendors into a program that covers the full vendor life cycle, meets the third-party requirements of PCI DSS and NIST CSF 2.0, and reports measured results each quarter.
SPECIFIC:
- Publish a TPRM standard and a RACI that set the tier model, the review gates, the reassessment cadence and the contract security clauses.
- Move the risk decision for Critical and High vendors to before contract signature.
- Define, automate and report 8 key risk indicators (KRIs).
- Reassess every existing Critical and High vendor on the new cadence.
- Extend the incident playbook to breaches at a vendor.
MEASURABLE:
- 100% of vendors with an active contract have an inherent risk tier and a business owner. The baseline on 2027-01-05 was 120 of 200 (60%).
- 0 new Critical or High vendors reach contract signature without a risk decision.
- 95% or more of reassessments finish by their due date.
- Each KRI has a definition, an owner, a data source, a target and a quarterly value.
ACHIEVABLE:
- The work reuses the vendor intake form, the vendor list in the asset inventory, and the review template on the wiki.
- One new decision is in scope: the tool for continuous vendor monitoring.
RELEVANT:
- Third parties were involved in 30% of breaches in the Verizon 2025 DBIR.
- Attackers used stolen credentials to sign in to Snowflake customer tenants that had no MFA (2024).
- NIST CSF 2.0 GV.SC-01 to GV.SC-10 set the outcomes for supply chain risk management.
TIME-BOUND:
- By 2027-03-31 (proposed): the standard and the RACI are approved, and all vendors have a tier.
- By 2027-06-30 (proposed): the review gate is in use, and the first quarterly KRI report is published.
- By 2027-12-15 (proposed): all Critical and High vendors are reassessed.
SOURCES:
- Vendor review template: https://example.atlassian.net/wiki/spaces/SEC/pages/100001
- NIST CSF 2.0 (2024-02-26) and Verizon 2025 DBIR.
```

## Create mode: plan file for one Task and its first two Sub-tasks

The `#TASK` and `##SUB` lines are plan-file headers. They are not part of the description. A
complete Task also covers the other lifecycle stages. See `assets/plan.example.txt`.

```
#TASK|T1|2027-01-04|2027-03-31|TPRM governance: standard, RACI and maturity baseline
GOAL:
Give the program a written, approved TPRM standard and RACI, and a measured maturity baseline. On 2027-01-05, a wiki search found no TPRM standard page.
DONE WHEN:
- A maturity self-assessment with a score per category and a gap list is published on the wiki.
- The TPRM standard is approved and covers NIST CSF 2.0 GV.SC-01 to GV.SC-10.
- A RACI names the accountable role for each life-cycle step.
- The standard has an annual review date in the system of record.
REFERENCES:
- Vendor review template: https://example.atlassian.net/wiki/spaces/SEC/pages/100001
##SUB|Run the maturity baseline self-assessment|design
STEPS:
- Get the current version of the chosen maturity model and confirm its scoring scale.
- Score each category with the vendor risk lead, and link the evidence for each score.
- Map each gap to NIST CSF 2.0 GV.SC-01 to GV.SC-10.
- Publish the score table and the gap list on one wiki page.
DONE WHEN:
- The baseline page has a score per category, the evidence links, and a mapped gap list.
##SUB|Draft the TPRM standard|build
STEPS:
- Create the page from the standard template of the organization.
- Write the sections for scope, tiering, review gates, contract clauses, reassessment, incidents, exceptions and offboarding.
- Map each requirement to its NIST CSF 2.0 subcategory.
- Send the draft to the vendor risk lead for a completeness check.
ACCELERATORS:
- The vendor review template already lists the evidence for each tier.
DONE WHEN:
- The draft page exists, and each requirement has a mapped subcategory.
```

## Reshape mode: Task

```
GOAL:
Close the 12 gaps that the external attack surface review of 2027-01-05 found. Each gap is one Sub-task. The gaps leave known internet-facing assets untested. 6 gaps are Now (30 days), 4 are Soon (60 days) and 2 are Later (90 days).
DONE WHEN:
- All 12 Sub-tasks are Done, or closed with a recorded reason.
- The next monthly coverage comparison shows 0 high-priority domains that are not monitored.
- 0 open findings are without a ticket, an owner and an SLA.
REFERENCES:
- The gap review is attached to the Epic https://example.atlassian.net/browse/PROJ-120
```

## Reshape mode: Sub-task (STEPS and DONE WHEN only)

This Sub-task shows the reshape mapping: the owner is the first step, and the ranking is the last step.

```
STEPS:
- Assign the work to the vulnerability management team.
- Take the 20 high-priority domains from the Gaps sheet of the coverage workbook.
- Add each domain that the organization owns to the scanner scope.
- Record in this item the reason for each domain that is not owned, and leave it out of scope.
- Finish within 30 days after the start date (NOW ranking).
DONE WHEN:
- The scanner lists each of the 20 domains as monitored, or the domain has a recorded reason in this item.
```
