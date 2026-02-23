# Claude Code Starter Kit

A reusable, project-agnostic Claude Code infrastructure kit extracted from [diet103/claude-code-infrastructure-showcase](https://github.com/diet103/claude-code-infrastructure-showcase).

## What This Gives You

- **Skill auto-activation** — hooks that pattern-match your prompts and suggest relevant skills automatically
- **File change tracking** — PostToolUse hook that tracks which files/repos you've edited per session
- **Dev docs persistence** — slash commands that create structured task docs surviving context resets
- **Reusable agents** — 7 generic agents for architecture review, refactoring, docs, research, and more
- **Skill development meta-skill** — a skill for creating new skills, following Anthropic best practices

## Quick Start (5 min)

### 1. Copy `.claude/` into your project root

```bash
cp -r cc-starter-kit/.claude /path/to/your-project/
```

### 2. Copy `dev/` directory (optional, for dev docs pattern)

```bash
cp -r cc-starter-kit/dev /path/to/your-project/
```

### 3. Install hook dependencies

```bash
cd /path/to/your-project/.claude/hooks
npm install
chmod +x *.sh
```

### 4. Customize `skill-rules.json`

Edit `.claude/skills/skill-rules.json` — update `pathPatterns` to match your project structure.

### 5. Add your own skills

Create `.claude/skills/your-skill/SKILL.md` following the template in `skill-developer`.

## What's Included

```
.claude/
├── settings.json              # Hook registration (essential + optional)
├── hooks/                     # Automation scripts
│   ├── skill-activation-prompt.sh/.ts   # Skill auto-suggestion (essential)
│   ├── post-tool-use-tracker.sh         # File change tracking (essential)
│   ├── error-handling-reminder.sh/.ts   # Error handling self-check (optional)
│   ├── package.json / tsconfig.json     # Hook dependencies
│   └── CONFIG.md                        # Customization guide
├── skills/
│   ├── skill-rules.json       # Trigger configuration for all skills
│   └── skill-developer/       # Meta-skill for creating skills
├── agents/                    # 7 generic agents
│   ├── code-architecture-reviewer.md
│   ├── code-refactor-master.md
│   ├── documentation-architect.md
│   ├── frontend-error-fixer.md
│   ├── plan-reviewer.md
│   ├── refactor-planner.md
│   └── web-research-specialist.md
└── commands/                  # Slash commands
    ├── dev-docs.md            # Create dev docs for a task
    └── dev-docs-update.md     # Update docs before context reset

dev/
└── README.md                  # Dev docs pattern guide
```

## Key Concepts

### Skill Auto-Activation
The `UserPromptSubmit` hook reads `skill-rules.json`, matches keywords/intent patterns against your prompt, and injects skill suggestions before Claude processes your message. No more forgetting to activate skills.

### 500-Line Rule
Keep each `SKILL.md` under 500 lines. Use `resources/` subdirectories for deep dives. Claude loads the main skill first, then loads resources only when needed (progressive disclosure).

### Dev Docs Pattern
For complex tasks spanning multiple sessions, create persistent task docs:
```
dev/active/[task-name]/
├── [task-name]-plan.md       # Strategic plan
├── [task-name]-context.md    # Decisions, files, current state
└── [task-name]-tasks.md      # Checklist
```

These survive context resets. Use `/dev-docs` to generate them.

## Customization

See [.claude/hooks/CONFIG.md](.claude/hooks/CONFIG.md) for detailed customization options.

## Credits

Based on patterns from 6 months of production Claude Code use. Original showcase by [diet103](https://github.com/diet103/claude-code-infrastructure-showcase). MIT License.
