# Deliverable lifecycle

Each Task produces one deliverable: a standard, a process, an inventory, a gate, a feed, a
report. A deliverable that is written but never approved, operated, measured or reviewed does
not change the risk. So the Sub-tasks of each Task must cover six stages. The
validation refuses a Task in which a stage has no Sub-task and no `#NA` line.

Tag each Sub-task with the stages it covers, in its header:

```
##SUB|Decide one inherent risk tier model|design
##SUB|Get the TPRM standard approved and set the annual review|approve,review
```

## The six stages

| Stage | The question it answers | Typical Sub-tasks | Typical DONE WHEN |
|---|---|---|---|
| `design` | What exactly do we build, and which options did we reject? | Baseline or gap assessment, requirements, option comparison, decision record | The decision is recorded with its approver, or the requirements list is published |
| `build` | Does the deliverable exist? | Write the standard or the process, configure the tool, build the query, load the data | The page exists as a draft, the configuration is in place, the list has one row for each item |
| `approve` | Did the accountable role accept it? | Peer review package, comment processing, sign-off, change control, risk acceptance | The page is marked approved, the approval is recorded, the change is closed |
| `operate` | Is it in daily use by named people? | Assign owners, train the teams, add it to the intake or the workflow, write the runbook, set the schedule | The first real cases ran through it, the owners are in the RACI, the schedule runs |
| `measure` | How do we know that it works? | Define the KRI, automate the data source, run a test or a tabletop, check coverage | The metric has a value for the first period, the test passed, coverage is at the target |
| `review` | How does it stay correct? | Set the annual review date, a review after each incident, a retest, lessons learned that feed back into design | The review date is in the system of record, the first review is on the calendar |

One Sub-task can cover two stages when the work is small, for example `approve,review` for a
sign-off that also sets the annual review date.

## When a stage does not apply

Write a `#NA` line under the `#TASK` header, with a reason of at least four words:

```
#TASK|T5|2027-04-01|2027-06-30|Contract security clause library
#NA|operate|Procurement uses the clauses in each contract under the T1 standard
```

A reason is valid when another Task covers the stage (name it), or when the deliverable is a
one-time output. "Not needed" is not a reason.

## Metrics Tasks

A metrics Task has one Sub-task for the framework (`design,build,approve`), one Sub-task for
each metric (`build,measure`), one Sub-task for the reporting (`operate`), and one for the
review of the targets (`review`).
