# Dev Docs Pattern

A methodology for maintaining project context across Claude Code sessions and context resets.

## The Problem

Context resets lose everything:
- Implementation decisions
- Key files and their purposes
- Task progress
- Why certain approaches were chosen

After a reset, Claude has to rediscover everything.

## The Solution: Persistent Dev Docs

A three-file structure that captures everything needed to resume work:

```
dev/active/[task-name]/
├── [task-name]-plan.md       # Strategic plan
├── [task-name]-context.md    # Key decisions & files & current state
└── [task-name]-tasks.md      # Checklist format
```

These files survive context resets. Claude reads them to get back up to speed.

## Three-File Structure

### 1. [task-name]-plan.md
**Purpose:** Strategic plan

Contains: Executive summary, current state, future state, phases, tasks with acceptance criteria, risks, success metrics.

### 2. [task-name]-context.md
**Purpose:** Key information for resuming work

Contains: SESSION PROGRESS section (updated frequently!), completed vs in-progress items, key files, decisions made, constraints, quick resume instructions.

**CRITICAL:** Update the SESSION PROGRESS section every time significant work is done!

### 3. [task-name]-tasks.md
**Purpose:** Checklist for tracking progress

Contains: Phases with checkboxes, status indicators, acceptance criteria, quick resume section.

## When to Use

**Use for:**
- Complex multi-session tasks
- Features with many moving parts
- Work likely to span multiple sessions
- Careful planning needed

**Skip for:**
- Simple bug fixes
- Single-file changes
- Trivial modifications

**Rule of thumb:** If it takes more than 2 hours or spans multiple sessions, use dev docs.

## Workflow

### Starting a New Task
Use `/dev-docs [task description]` to auto-generate all three files.

### During Implementation
- Refer to plan for strategy
- Update context.md frequently
- Check off tasks in tasks.md

### After Context Reset
Claude reads all three files and resumes exactly where you left off.

## File Organization

```
dev/
├── README.md          # This file
├── active/            # Current work
│   ├── task-1/
│   └── task-2/
└── archive/           # Completed work (optional)
```

## Best Practices

1. **Update context frequently** — after each major milestone, not just end of session
2. **Make tasks actionable** — include file names, acceptance criteria, dependencies
3. **Keep plan current** — update when scope changes, note why
4. **SESSION PROGRESS** should always reflect reality
