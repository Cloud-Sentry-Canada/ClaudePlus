---
name: dev-docs
description: Write a persistent plan and progress files for a task under dev/active/<task-name>/, so the work can continue across sessions or be handed to a teammate. Use when the user asks for a written plan, task docs, or dev docs for a piece of work, or wants to continue work already tracked in dev/active/.
argument-hint: "[what to plan, e.g. move auth to short-lived tokens]"
---

Plan the work below and write the plan down so that a later session, or a teammate, can pick it up with nothing but these files and the repo.

Task: $ARGUMENTS

If no task is given above, plan the work under discussion in the conversation. If `dev/active/` already has a directory for this task, read its files and continue from where they leave off instead of starting again.

This is for work that spans several sessions, several days, or more than one person, and for plans the user wants to review before any code is written. A task that will be finished in one sitting usually does not need it, so if the task is that small, say so and offer to just do it. The exception is a sitting long enough to be compacted. Compaction replaces the conversation with a summary, and decisions and constraints that were agreed only in conversation are what a summary tends to drop, so they are worth having in these files.

## Before writing

Read the code the task touches. Plans usually fail on wrong guesses about what already exists, so name real files, functions, and commands, and check them.

## What to write

Create `dev/active/<task-name>/`, using a short kebab-case name, with three files. They are split this way because each one changes at a different pace.

`<task-name>-plan.md` holds the goal and the approach, and changes rarely. State the goal in a sentence or two. Say what done looks like as something that can be checked: the exact commands that must pass, or the behavior someone can observe. Describe the approach and why it was chosen over the obvious alternatives, because the reasoning is the first thing lost between sessions. Note anything risky or hard to undo, and what should make whoever is doing the work stop and ask.

`<task-name>-tasks.md` is the status of record, as a checklist in the order the steps should be done. Make each step small enough to finish and verify on its own, and say how to verify it. Keep it literal: a checked box means done and verified, not started. The list records progress and is not a script, so reorder or replace steps when the work shows a better route, and update the file when you do.

`<task-name>-context.md` holds working notes and changes often. Start it with the files that matter and what each is for, plus decisions and constraints that cannot be seen in the code. As work proceeds it collects short dated entries: what was done, what was learned, what comes next.

Match the length to the task. A two-day change needs about a page. Leave out any section that would only hold filler, and do not restate what the code already makes obvious.

## When the files are written

Stop there. Give the user a summary of the plan in a few lines along with any open questions, so they can correct it before work starts. For a plan with real risk in it, suggest having the `plan-reviewer` subagent look at it first.

## Resuming

When continuing an existing task, read all three files, then check them against the repo and `git log`, since the code is the truth if the notes have fallen behind. Pick up at the first unchecked step. Keep the tasks file current as steps are finished, and run the `dev-docs-update` skill before ending the session.

Finished tasks can move to `dev/archive/` or be deleted once the work has merged.
