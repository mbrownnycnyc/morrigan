# Description format

The plan file holds each description as plain text with three line forms:

| Line form | Shows in Jira as |
|---|---|
| a line of only upper-case words that ends in `:` (for example `DONE WHEN:`) | a bold label paragraph |
| a line that starts with `- ` | a bullet. Consecutive bullet lines join one list |
| a full URL as a whole word | a link |

Every other line is a paragraph. Do not use Markdown in the plan file (`**`, `#`,
`[text](url)`, tables). The write step converts the line forms to the format that the Jira
interface takes. See jira-interface.md, "Description format".

Write each label on its own line, with no text after the colon. Put the content on the
lines below it.

## Epic

```
OBJECTIVE:
<one paragraph: change the program from <current state> into <target state> that <outcome>.>
SPECIFIC:
- <one bullet for each Task, or for each group of related Tasks, in Task order, with the deliverable it produces>
MEASURABLE:
- <one bullet for each target: a number, a unit, and the baseline with its date where known>
ACHIEVABLE:
- <the controls, tools, pages and issues that exist and that the work reuses>
- <the one or two new decisions or purchases that are in scope>
RELEVANT:
- <real incidents and breach data that show the threat, with year and source>
- <the regulation or framework requirement, with section numbers>
TIME-BOUND:
- By <YYYY-MM-DD>: <milestone>
- <3 to 5 milestones. Write "(proposed)" after the date if nobody approved it>
SOURCES:
- <name>: <wiki URL>
- <external sources by name, with issue date or version>
```

## Task

```
GOAL:
<one paragraph: what this Task makes true, and the gap that exists today, with a count.>
DONE WHEN:
- <3 to 6 bullets. Each is a test that a reviewer can check: an artifact exists, a number is
  met, a record is in a system>
REFERENCES:
- <name>: <wiki URL or issue key>
```

## Sub-task

```
STEPS:
- <3 to 8 bullets. Each is one action with one verb first. Name the tool, the system, the
  field, the role, or the skill>
ACCELERATORS:
- <optional: what already exists that makes the steps faster, with counts and dates>
DONE WHEN:
- <1 or 2 bullets: the check that proves the Sub-task is finished>
```

In Reshape mode the user can ask for STEPS and DONE WHEN only. Then fold the accelerators
into the steps (see prose-rules.md).

## Plan file

The Create mode input. One file for the whole tree, with `research.md` and `discovery.json`
in the same folder. A full example is in `assets/`.

```
#EPIC|<start YYYY-MM-DD>|<due YYYY-MM-DD>|<Epic summary>
<Epic description lines>

#TASK|T1|<start>|<due>|<Task summary>
#ASSIGNEE|<Jira accountId>                 optional
#NA|<stage>|<reason of four words or more>  optional, one line for each stage
<Task description lines>
##SUB|<Sub-task summary>|<stage>[,<stage>]
#ASSIGNEE|<Jira accountId>                 optional
<Sub-task description lines>

#TASK|T2|<start>|<due>|<Task summary>
#DEP|T1                                    optional: T2 cannot start until T1 is Done
...
```

| Header | Meaning |
|---|---|
| `#EPIC` | The Epic. Exactly one. |
| `#TASK` | A Task. The id (`T1`, `T2`) is local to the plan. Citation markers use it. |
| `##SUB` | A Sub-task of the Task above it. The third part lists its lifecycle stages: `design`, `build`, `approve`, `operate`, `measure`, `review`. See lifecycle.md. |
| `#DEP` | This Task depends on the Tasks listed. The Links level writes each one as "<dependency> blocks <this Task>". |
| `#ASSIGNEE` | The assignee of this Task or Sub-task. It overrides the default assignee. Resolve it with the user search of the Jira interface. |
| `#NA` | A lifecycle stage that this Task does not need, with the reason. |

- Write `-` for a date that is not set. The write step then leaves that date out.
- Summaries must be unique within their parent. The duplicate check and the read-back match records by parent and summary.
- Summaries start with a verb for a Sub-task ("Build the master vendor list"), and with a
  noun phrase for a Task ("Vendor inventory and inherent risk tiering").

## Citation markers

Markers link a line to its evidence. They stay in the plan file. Remove them
before the text goes to Jira, and the read-back compares the text without them.

| Marker | Points to | Example |
|---|---|---|
| `[R12]` | an entry in `research.md` | `- Third parties were involved in 30% of breaches in the Verizon 2025 DBIR. [R101] [T3]` |
| `[D7]` | an entry in `discovery.json` | `- The vendor list had 200 vendors on 2026-12-17. [D7]` |
| `[T3]` | a Task of the plan | `- Move the vendor risk decision to before contract signature. [T3]` |

Put markers at the end of the sentence or the line. The validation requires:

| Where | Required markers |
|---|---|
| Epic SPECIFIC | each bullet names its Task or Tasks `[Tn]`, and each Task is named in one bullet |
| Epic RELEVANT | each bullet has a source `[Rn]` and the Task that answers it `[Tn]` |
| Epic ACHIEVABLE | each bullet has a discovery read `[Dn]`, or a `[Tn]` for a new decision in scope |
| Epic SOURCES | each bullet has `[Rn]` or `[Dn]` |
| Sub-task ACCELERATORS | each bullet has `[Dn]` |
| any line with an observed figure ("on 2026-12-17", "baseline", "today", "as of") | `[Rn]` or `[Dn]` |
| each Task with its Sub-tasks | at least one `[Rn]` of Kind practice, framework, regulation or metric |

## Rewrite file

The Reshape mode input. One block for each existing issue.

```
@@@ PROJ-120
OBJECTIVE:
...
@@@ PROJ-121
GOAL:
...
```

The first label sets the level of each block: OBJECTIVE for an Epic,
GOAL for a Task, STEPS for a Sub-task. A rewrite file can use `[Rn]` and `[Dn]` markers. The
validation checks the markers that are present. It does not
require them, because a reshape keeps the facts of the old text.
