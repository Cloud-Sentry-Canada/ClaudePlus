---
name: writing-claude-instructions
description: How to write, review, and trim the instructions Claude Code reads in a repo, meaning CLAUDE.md, .claude/rules, skills, subagents, and hooks. Use when creating or editing any of these, when setting up CLAUDE.md for a project, when Claude keeps making the same mistake and you want a lasting fix, or when reviewing instruction files after a model upgrade.
---

# Writing instructions for Claude

Every line Claude loads takes a little attention on every task it loads for. Lines written to correct an older model cost the most, because a newer model follows them literally and applies them where they do not fit. So the default is to write less, explain why, and let the code and a runnable check do most of the work.

This follows Anthropic's [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), the Claude Code [best practices](https://code.claude.com/docs/en/best-practices), and the Claude Code team's account of [cutting about 80% of their own system prompt](https://www.ycombinator.com/library/UN-boris-cherny-we-cut-80-of-claude-code-s-prompt) once newer models stopped needing it.

## Decide whether it needs writing down

Write something down only if Claude could not work it out from the repo. In practice that is one of four things:

- The exact commands that prove a change works: tests, typecheck, lint, and how to run a single test file.
- A place where the code is misleading, such as an old pattern that is everywhere but should not be copied.
- A decision made outside the repo, such as which error helper the team settled on, or what needs a migration review.
- Something you have already had to correct twice.

Leave out architecture tours and file layouts, because Claude reads the repo. Leave out general engineering advice, because it already knows. Leave out anything a linter, formatter, or type checker enforces.

If you are unsure about a line, test it. Remove it, run a real task, and see whether the result changes. If it does not, the line was not earning its place.

## Put it where it loads only when it matters

| What it is | Where it goes | When Claude sees it |
| --- | --- | --- |
| A fact every session needs: commands, conventions, gotchas | `CLAUDE.md`, kept under about 200 lines | Every session |
| A rule for one part of the codebase | `.claude/rules/<name>.md` with a `paths:` filter | When working on matching files |
| A procedure or a body of team knowledge, like release steps or how API docs are written | A skill at `.claude/skills/<name>/SKILL.md` | The description always, the body when the task calls for it |
| Work worth handing off because it is parallel, noisy, or needs fresh eyes or fewer tools | A subagent at `.claude/agents/<name>.md` | In its own context |
| Something that must happen every time, or must never happen | A hook or a permission deny rule in `.claude/settings.json` | Enforced by Claude Code itself, whatever the model decides |
| A personal preference | `CLAUDE.local.md` (gitignored) or `~/.claude/CLAUDE.md` | Only your sessions |

If you catch yourself adding emphasis to a line because Claude keeps missing it, one of two things is going on. Either the file has grown long enough that the line gets lost, in which case shorten the file. Or the line is a rule with no exceptions, in which case make it a hook. The reverse also holds: a hook that enforces a preference should be deleted so Claude can use its judgment.

## Know what a long session keeps

A long conversation gets compacted: Claude Code replaces it with a summary and reloads some files from disk. Where an instruction lives decides whether it comes through.

- The project-root `CLAUDE.md`, rules without a `paths:` filter, and auto memory are read again from disk, so they come through whole.
- Rules with a `paths:` filter and `CLAUDE.md` files in subfolders are summarized away with the conversation. They load again the next time Claude reads or edits a matching file.
- Anything said only in the conversation comes through as whatever the summary kept. Nothing marks what was dropped, so Claude carries on as if it still had the full picture.

So a rule that has to hold for a whole session belongs in the root `CLAUDE.md` or in a rule with no `paths:` filter. When the user states the same constraint a second time in one session, that is the moment to offer to move it into a file. A constraint that belongs to one task and not to the project goes in that task's notes, which is what the `dev-docs` skills are for.

## Word it so Claude can generalize

Say what to do and why. A reason lets Claude handle the cases the rule did not anticipate. A bare command gets applied blindly or dropped.

Use plain wording. Capitals, "CRITICAL", and "you MUST" were workarounds for older models. Current models follow a plain sentence, and emphasis makes them over-apply it.

Describe the behavior you want instead of the one you don't. If an action needs a check and not a ban, say that. "Ask before deleting files" works better than "never delete files", because "never" is taken as absolute even where you would have wanted an exception.

Describe the task, the guardrails, and how to tell when it is done, then let Claude choose the steps. Step-by-step scripts get in a current model's way. Use one only when the order really matters, as in a release.

Skip the persona. One sentence about the job is useful. "You are an elite, world-class architect" adds nothing.

If you include examples, include a few that differ from one another, since Claude copies a single example closely.

Leave out "think hard", "be thorough", "double-check your work", and "keep going until done". Depth is set by the effort level, and on current models these lines cause over-checking and over-work. If you want work verified, give Claude the command that verifies it.

Some illustrations (the paths and commands are made up):

| Instead of | Write |
| --- | --- |
| `NEVER use console.log!!!` | `Log through src/lib/logger.ts so entries carry the request ID and reach the log pipeline.` |
| `CRITICAL: You MUST run ALL tests before EVERY commit.` | `Run one test file with pnpm vitest run <path>. The full suite takes 20 minutes, so run the files near your change and leave the rest to CI.` |
| `You are a senior database expert. ALWAYS be extremely careful with migrations.` | `Migrations run on deploy and cannot be rolled back. Ask before adding one that drops or renames a column.` |
| `If in doubt, ALWAYS use the research agent.` | `Use the research agent when the answer depends on current behavior of an outside tool or API.` |

## CLAUDE.md

To start one, copy [claude-md-template.md](claude-md-template.md) to `CLAUDE.md` at the project root. Fill in the commands by reading the project's manifest, scripts, and CI config, and run each one to confirm it works before writing it down. Leave Conventions and Gotchas empty unless you have real entries from the team or from corrections made in this session. Invented conventions are worse than none, and the file is meant to grow from actual mistakes.

The file should grow from real stumbles. When Claude makes the same mistake a second time, add the line that would have prevented it. One slip is not enough, because every line gets read on every task from then on.

## Skills

A skill's `description` is always in context and is how Claude decides to load the skill, so that is where the effort goes. Say what the skill does and when to use it, in the words someone would actually type, with the main use case first. The body loads only when the skill is used and then stays in context for the rest of the session. Keep it to what Claude could not find on its own, and move long reference material into files next to `SKILL.md` that the body links to. After a compaction a long body is put back cut off from the end, so the instructions that matter most go near the top.

Two frontmatter fields do jobs people often try to do with prose. `paths:` loads the skill when Claude works on matching files. `disable-model-invocation: true` means only a person can start it with `/name`, which is what you want for anything with side effects, such as a deploy or a release.

## Subagents

A subagent earns its cost when the work can run in parallel, when it would flood the main conversation with output, when you want a reviewer who has not seen how the code was written, or when the job should have fewer tools than the main session. It does not produce a better answer to the same question, and each one spends its own tokens.

A subagent starts without the conversation, so its file and the brief it is handed are all it knows. Use the `description` to say when to delegate and what to pass in. Limit it with `tools:` instead of asking it to hold back: a reviewer given only `Read, Grep, Glob` cannot edit anything, whatever it decides. Ask for a short report back.

## Hooks

Hooks are for the few rules with no exceptions. A hook that exits with code 2 blocks the action, and what it wrote to stderr goes back to Claude as the reason. That is how a `Stop` hook can hold a turn open until the typecheck passes. Printing advice does not work the same way. Plain output reaches Claude from only a few events, mainly `UserPromptSubmit` and `SessionStart`, so a reminder printed from a `Stop` or `PostToolUse` hook is read by nobody. Prefer a hook that runs a real check over one that prints a reminder.

Compaction is the one place where printing is the point. A `SessionStart` hook with the `compact` matcher runs right after a compaction and its output is added to the new context, so it can put back what a summary would lose, such as a pointer to the task's notes. Output from a `PreCompact` hook goes to the summarizer as instructions on what to keep.

## Review it when the model changes

Instructions have a shelf life. Something written for one model often does not carry over to the next. The Claude Code team deletes its own prompt with each new model and brings lines back one at a time, and their advice to teams using Claude Code is to delete CLAUDE.md and skills every six months. Do that here when the team's default model changes, and otherwise about twice a year:

1. On a branch, remove CLAUDE.md, the rules, and the skills and agents.
2. Work on real tasks. Do not guess in advance which instructions Claude will need, because the guess is often wrong.
3. Bring a line back only after Claude has stumbled on the same thing more than once.

Lines that state a fact about the project, such as a command or a required environment variable, are the ones most likely to come back, so it is reasonable to keep those and remove everything that tells Claude how to behave. Leave deny rules and hooks that guard safety or permissions in place. Those are enforcement, and their job does not change with the model.

Between reviews, delete cautions whose reason no longer holds, including notes Claude wrote for itself in earlier sessions. `/doctor prompt-audit` flags instructions written for older models, ones that point at files that no longer exist, and ones that contradict each other.

Field names and limits change between Claude Code releases, so check the current docs before relying on a detail: [skills](https://code.claude.com/docs/en/skills), [subagents](https://code.claude.com/docs/en/sub-agents), [hooks](https://code.claude.com/docs/en/hooks), [memory and CLAUDE.md](https://code.claude.com/docs/en/memory), and [what survives compaction](https://code.claude.com/docs/en/context-window#what-survives-compaction).
