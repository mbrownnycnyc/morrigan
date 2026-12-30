# Validation

Apply these checks to the plan file before the preview, and again after each change. Read the
file line by line. Do not rely on your memory of what you wrote. A short throwaway script is a
good way to do the mechanical checks. ERROR blocks the write. WARN needs a fix or a reason.

## Structure

| Check | Level |
|---|---|
| `research.md` and `discovery.json` exist next to the plan, and `discovery.json` parses | ERROR |
| exactly one `#EPIC`, and at least one `##SUB` under each `#TASK` | ERROR |
| each level has its required labels, in order, with no text after the colon | ERROR |
| no label other than the labels of that level | ERROR |
| each `#DEP` names a Task of the plan, and the dependencies have no cycle | ERROR |
| each summary is unique within its parent and has at most 255 characters | ERROR |
| each lifecycle stage of each Task has a Sub-task or a `#NA` line with a reason of four words or more | ERROR |
| 8 to 16 Tasks for a major initiative, and 3 to 8 Sub-tasks for each Task | WARN |
| DONE WHEN has 3 to 6 bullets on a Task, and 1 or 2 on a Sub-task. STEPS has 3 to 8 | WARN |

## Dates

| Check | Level |
|---|---|
| each date is a valid YYYY-MM-DD or `-`, and no start is after its due date | ERROR |
| each Task is inside the Epic dates | ERROR |
| the last TIME-BOUND date equals the Epic due date | ERROR |
| a Task does not end before a Task that it depends on | WARN |

## Citations

| Check | Level |
|---|---|
| each `[Rn]`, `[Dn]` and `[Tn]` marker resolves to an entry or a Task | ERROR |
| each required marker is present (description-format.md, "Citation markers") | ERROR |
| each entry in `research.md` has all required keys | ERROR |
| 3 or more sources of Kind `incident` or `breach-data`, for a security or risk topic | ERROR |
| a figure rests only on a secondary source | WARN, and list it in the report |
| an incident or breach-data source is older than three years | WARN |

## Text

| Check | Level |
|---|---|
| no Markdown in the description lines | ERROR |
| no secret, and no personal, customer or financial data | ERROR |
| no local code (`T1`, `D2`) in the text outside a marker | WARN |
| no contraction, semicolon or marketing word | WARN |

## Rewrite file

For Reshape mode, the first label sets the level of each block: OBJECTIVE for an Epic, GOAL for
a Task, STEPS for a Sub-task. Apply the label and text checks. Check the markers that are
present, but do not require them, because a reshape keeps the facts of the old text. Each key of
the exported tree must have exactly one block.
