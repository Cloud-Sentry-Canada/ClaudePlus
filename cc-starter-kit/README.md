# Claude Code Starter Kit

A small set of Claude Code skills and subagents that works in any project, whatever the stack, plus a standard for writing instructions for Claude.

It has no hooks, no settings to merge, and nothing to `npm install`.

## What's in it

| Piece | Type | What it does |
| --- | --- | --- |
| `dev-docs` | skill | Writes a plan, a checklist, and working notes for a task under `dev/active/<task>/`, so work can continue across sessions or be handed to a teammate. |
| `dev-docs-update` | skill | Brings those files up to date before you end a session, compact, or hand off. |
| `writing-claude-instructions` | skill | A standard for CLAUDE.md, rules, skills, subagents, and hooks. Claude uses it when you ask it to write or trim any of them, and it carries the CLAUDE.md template. |
| `code-architecture-reviewer` | subagent | Reviews a change for how well it fits the existing codebase. Read-only. |
| `plan-reviewer` | subagent | Reviews a plan before any code is written. Read-only. |
| `web-research-specialist` | subagent | Researches a technical question and returns a short, sourced answer, keeping the search noise out of your session. Runs on Sonnet to keep cost down. |

The two reviewers run on whatever model your session uses. To change any of these, edit the `model:` line in the agent's file.

## Why it's this small

Two sources shaped this version: Anthropic's [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) and Boris Cherny's talk on how the Claude Code team [cut about 80% of its own system prompt](https://www.ycombinator.com/library/UN-boris-cherny-we-cut-80-of-claude-code-s-prompt). The Claude Code [best practices](https://code.claude.com/docs/en/best-practices) page says the same things from the product side. The short version:

- Most instructions written for older models are now unnecessary, and some do harm. A model that follows instructions closely will over-apply a line that was written to push a weaker model.
- Write down only what Claude cannot work out from the code, and say why, so it can handle the cases you did not list.
- Plain wording works. Capitals and "CRITICAL" make Claude apply a rule where it does not fit.
- Step-by-step instructions get in a current model's way. Describe the task, the guardrails, and how to tell when it is done, then let it work.
- Time is better spent giving Claude a way to check its own work than writing longer prompts.
- A rule that can never be broken belongs in a hook or a deny rule, where Claude Code enforces it. Everything else is a guideline and should read like one.

Everything in the kit was held to that. Each subagent is here for one of the reasons a subagent is actually worth its cost: independent review, or keeping noisy output out of the main session.

## Install

### As a plugin

This is the better choice when you use the kit in many repos, because updates reach every project without copying files again.

In a project, run this once from your shell and commit the `.claude/settings.json` change it makes, so teammates get the marketplace registered when they trust the folder:

```bash
claude plugin marketplace add Cloud-Sentry-Canada/ClaudePlus --scope project
```

Then each person installs the plugin, once per clone:

```bash
claude plugin install cc-starter-kit@claudeplus --scope project
```

Installed this way, the skills are namespaced, so you type `/cc-starter-kit:dev-docs`.

The repository is public, so no credentials are needed. If you want to change the kit for your own team, fork it and use your fork's path in the first command.

This route has not been tested in Claude Code cloud sessions, which start from a fresh clone each time. If you work that way, use the copy method.

### By copying files

This puts the skills and subagents straight into a project's `.claude/` directory. They are committed with the project, so they work everywhere Claude Code runs, including cloud sessions. Nothing is namespaced, so you type `/dev-docs`.

```bash
git clone https://github.com/Cloud-Sentry-Canada/ClaudePlus.git
./ClaudePlus/cc-starter-kit/setup.sh /path/to/your-project
```

The script only adds files under `.claude/skills` and `.claude/agents`. It leaves your `settings.json`, your `CLAUDE.md`, and any file that already exists alone. To pick up a newer version of the kit later, run it again with `--force`, which replaces the kit's own files and nothing else.

## After installing

### 1. Write a short CLAUDE.md

Start Claude Code in the project and ask it to "set up CLAUDE.md for this repo". It will use the template in the `writing-claude-instructions` skill, fill in the commands it can confirm, and leave the rest for you.

Keep the file to what Claude cannot learn from the code: the commands that prove a change works, places where the code is misleading, decisions made outside the repo, and anything you have had to correct twice. Let it grow from real stumbles: when Claude makes the same mistake a second time, add the line that would have prevented it.

### 2. Give Claude a check to run

This matters more than anything else on this page. If Claude can run something that comes back pass or fail, it can find and fix its own mistakes without you watching.

At a minimum, put the test, typecheck, and lint commands in `CLAUDE.md`. If a check has to pass before Claude is allowed to finish, enforce it with a `Stop` hook in `.claude/settings.json`. Swap in your own fastest reliable check:

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "pnpm tsc --noEmit 1>&2 || exit 2" }
        ]
      }
    ]
  }
}
```

Exit code 2 is what sends Claude back to work, and whatever the command writes to stderr is what Claude reads as the reason.

### 3. Plan for long sessions

A long conversation gets compacted into a summary, either when it nears the auto-compact size or after it has sat idle for about an hour. Afterwards Claude Code reads the root `CLAUDE.md`, rules without a `paths:` filter, and auto memory again from disk, so those come through whole. What you agreed only in conversation comes through as whatever the summary kept, and nothing tells you or Claude what was dropped. The docs list [what survives compaction](https://code.claude.com/docs/en/context-window#what-survives-compaction).

Two habits cover this, and neither needs a setting:

- Put a rule in `CLAUDE.md` once you have had to say it twice. Rules with a `paths:` filter and `CLAUDE.md` files in subfolders only come back when Claude next touches a matching file, so a rule that must always hold belongs in the root file.
- Run `/dev-docs-update` before you compact, clear, or step away from a long session. Then start a fresh session and ask it to continue the task. A fresh session that reads three short files loses less than a compacted one, and it uses less of your limit than carrying a long conversation forward.

If you want to choose when compaction happens, `/autocompact 300k` sets the size it triggers at, and `"idleCompaction": false` in `.claude/settings.json` turns off the idle pass. With the idle pass off, your first message after a long break sends the whole conversation again with nothing cached, which costs far more than sending the summary would.

To point Claude back at the task files after a compaction, add this to `.claude/settings.json`:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "compact",
        "hooks": [
          {
            "type": "command",
            "command": "[ -d \"$CLAUDE_PROJECT_DIR/dev/active\" ] && echo 'This conversation was just compacted. Plans, checklists, and notes for tasks in progress are under dev/active/. Read the ones for the current task before continuing, since they hold decisions and constraints a summary can drop.' || true"
          }
        ]
      }
    ]
  }
}
```

What a `SessionStart` hook prints is added to Claude's context, and the `compact` matcher limits it to the moment right after a compaction. The hook prints nothing in a project with no `dev/active/` folder.

### 4. Add your own skills and rules

The kit covers what is common to every project. Each project's own procedures, such as how you release or how you write API docs, belong in that project's skills. Ask Claude to write one and it will follow the standard in `writing-claude-instructions`.

## Adding it to a project already under way

Nothing needs backfilling. Install the kit with either method above, then do one thing while the context still exists, which is to write down the work in progress.

- If a long session is open on the current task, run `/dev-docs` in it before it compacts or you clear it. With no argument it plans the work under discussion, so the decisions and constraints agreed in that conversation land in `dev/active/<task>/`.
- If no such session exists, start a fresh one, describe where the work stands, and run `/dev-docs` with that description. Claude reads the code the task touches before it writes the plan.

Leave an existing `CLAUDE.md` mostly as it is. Add a line only for a rule you have had to repeat. If a rule that must always hold lives in a rule file with a `paths:` filter or in a subfolder's `CLAUDE.md`, move it to the root file. From there the routine is the one in [Plan for long sessions](#3-plan-for-long-sessions).

Only work that spans sessions needs task files. A task you will finish in one short sitting does not.

## Keeping it lean

Instructions go stale. What you wrote for one model often does not carry over to the next. The advice from the talk is blunt: every six months, delete your CLAUDE.md and your skills, then earn them back.

1. On a branch, remove the project's CLAUDE.md, rules, skills, and agents.
2. Work on real tasks. Do not guess in advance what Claude will need.
3. Bring a line back only after Claude has stumbled on the same thing more than once.

Facts about the project, such as commands and required environment variables, usually come back, so it is fine to keep those. Leave deny rules and hooks that guard safety or permissions in place. Between reviews, running `/doctor prompt-audit` in a session flags instructions written for older models.

The same goes for this kit. If a piece of it stops earning its place, delete it here. `dev-docs` is the one to watch. Current models hold long tasks together far better than the ones it was designed around, and what keeps it useful for now is that compaction still drops decisions made only in conversation.

## Upgrading from the first version

The first version shipped three hooks, a `skill-rules.json` trigger file, seven agents, and two slash commands. This version retires the hooks and trigger file, keeps three of the agents, and turns the commands into skills. In a project that has the old kit:

1. In `.claude/settings.json`, remove the `UserPromptSubmit` entry that runs `skill-activation-prompt.sh`, the `PostToolUse` entry that runs `post-tool-use-tracker.sh`, and the `Stop` entry for `error-handling-reminder.sh` if you added it. Do this first, or every prompt will report a missing hook.
2. Delete `.claude/hooks/`, `.claude/skills/skill-rules.json`, `.claude/skills/skill-developer/`, `.claude/tsc-cache/`, `.claude/commands/dev-docs.md`, `.claude/commands/dev-docs-update.md`, and `dev/README.md`. Keep anything in those folders that your team added itself.
3. Delete the retired agents from `.claude/agents/`: `code-refactor-master`, `refactor-planner`, `documentation-architect`, and `frontend-error-fixer`.
4. Install this version using either method above. With the copy method, add `--force` so the three remaining agents are replaced with their new versions.

Existing task folders under `dev/active/` keep working as they are.

What happened to each retired piece:

- **Skill activation hook and `skill-rules.json`.** Claude Code loads skills from their `description`, so a second trigger system was duplicate work. It also ran on every prompt and told Claude to load a skill whenever a keyword matched, including in prompts that had nothing to do with the skill. If a skill is not loading when it should, improve its description. To load a skill for certain files, use `paths:` in its frontmatter.
- **File tracker hook.** It recorded edits to a cache that nothing else in the kit read.
- **Error handling reminder hook.** Output printed from a `Stop` hook never reaches Claude, so the reminder had no effect. A `Stop` hook that runs a real check, as shown above, does the job it was meant to do.
- **Refactor, documentation, and frontend fixer agents.** Handing the main task to a subagent does not produce a better result and loses the context of your conversation. Ask Claude directly. If your team has a house style for docs or a size limit for components, put it in that project's CLAUDE.md or a skill.

## License and credits

Released under the [MIT License](../LICENSE).

Parts of this kit derive from [diet103/claude-code-infrastructure-showcase](https://github.com/diet103/claude-code-infrastructure-showcase), also under the MIT License. Its notice is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
