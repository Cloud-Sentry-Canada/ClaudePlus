---
name: dev-docs-update
description: Bring the task files in dev/active/ up to date with the current session so the work can be resumed later. Use before ending a session, compacting or clearing the conversation, stepping away from a long session, or handing work to someone else, and when asked to prep a handoff or save the session state.
argument-hint: "[optional: task name, or what to focus on]"
---

Update the task files under `dev/active/` so that someone starting cold can continue this work.

Focus: $ARGUMENTS

If no focus is given above, update every task this session worked on.

For each task:

1. In `<task-name>-tasks.md`, check off the steps that are finished and verified, add steps discovered along the way, and note the exact state of the one in progress.
2. In `<task-name>-context.md`, add a dated entry covering what changed and why, the decisions made and the reasons for them, and anything that was tried and did not work, so nobody repeats it. End the entry with the next step, specific enough to start on right away: the file, the function, and the first command to run.
3. If the approach itself changed, edit `<task-name>-plan.md` so it describes the plan as it now stands. A plan with corrections appended at the bottom is hard to trust.

Write down what cannot be recovered from the code and the git history: reasoning, dead ends, half-finished state, commands that need to be run again, and temporary workarounds that still need a proper fix. Skip anything `git log` and the diff already show.

Include the rules and constraints the user set in conversation, such as an interface that must not change or an approach they ruled out. A compaction or a fresh session keeps these files and not the conversation, so anything agreed only in chat is the first thing lost. Record the ones that belong to this task in the context file, close to the user's own words. If one looks like it applies to the whole project from now on, point it out and offer to add it to `CLAUDE.md`, since that file is read in every session and the choice is the user's.

If there are uncommitted changes, say so in the notes and say whether the tree is in a working state. Leave the decision to commit with the user.

If this session's work has no directory under `dev/active/`, tell the user instead of creating one, since they may not want it tracked. They can start one with the `dev-docs` skill.

When the files are current, tell the user which tasks were updated and that the conversation can now be compacted or cleared. A fresh session picks the work up when asked to continue the task.
