---
name: skill-developer
description: Create and manage Claude Code skills following Anthropic best practices. Use when creating new skills, modifying skill-rules.json, understanding trigger patterns, debugging skill activation, or implementing progressive disclosure. Covers skill structure, YAML frontmatter, trigger types, enforcement levels, hook mechanisms, and the 500-line rule.
---

# Skill Developer Guide

## Purpose

Guide for creating and managing skills in Claude Code with auto-activation, following Anthropic's best practices including the 500-line rule and progressive disclosure.

## When to Use This Skill

Activates when you mention:
- Creating or adding skills
- Modifying skill triggers or rules
- How skill activation works
- Debugging skill activation
- Working with skill-rules.json
- Progressive disclosure / 500-line rule

---

## System Overview

### Two-Hook Architecture

**1. UserPromptSubmit Hook** (Proactive Suggestions)
- **File**: `.claude/hooks/skill-activation-prompt.ts`
- **Trigger**: BEFORE Claude sees user's prompt
- **Purpose**: Suggest relevant skills based on keywords + intent patterns
- **Method**: Injects formatted reminder as context (stdout -> Claude's input)

**2. PostToolUse Hook** (File Tracking)
- **File**: `.claude/hooks/post-tool-use-tracker.sh`
- **Trigger**: AFTER Edit/Write/MultiEdit completes
- **Purpose**: Track which files/modules are being edited per session

### Configuration File

**Location**: `.claude/skills/skill-rules.json`

Defines:
- All skills and their trigger conditions
- Enforcement levels (block, suggest, warn)
- File path patterns (glob)
- Content detection patterns (regex)
- Skip conditions

---

## Skill Types

### 1. Guardrail Skills
- Type: `"guardrail"`, Enforcement: `"block"`, Priority: `"critical"` or `"high"`
- Block file edits until skill is used
- Prevent common mistakes
- **Use for**: Mistakes causing runtime errors, data integrity, critical compatibility

### 2. Domain Skills
- Type: `"domain"`, Enforcement: `"suggest"`, Priority: `"high"` or `"medium"`
- Advisory, not mandatory
- **Use for**: Best practices, architectural patterns, how-to guides

---

## Quick Start: Creating a New Skill

### Step 1: Create Skill File

**Location:** `.claude/skills/{skill-name}/SKILL.md`

```markdown
---
name: my-new-skill
description: Brief description with trigger keywords. Mention topics, file types, use cases.
---

# My New Skill

## Purpose
What this skill helps with

## When to Use
Specific scenarios and conditions

## Key Information
Guidance, documentation, patterns, examples
```

**Best Practices:**
- Name: lowercase, hyphens, gerund form preferred (verb + -ing)
- Description: include ALL trigger keywords (max 1024 chars)
- Content: under 500 lines — use resource files for details
- Examples: real code examples
- Structure: clear headings, lists, code blocks

### Step 2: Add to skill-rules.json

```json
{
  "my-new-skill": {
    "type": "domain",
    "enforcement": "suggest",
    "priority": "medium",
    "promptTriggers": {
      "keywords": ["keyword1", "keyword2"],
      "intentPatterns": ["(create|add).*?something"]
    },
    "fileTriggers": {
      "pathPatterns": ["src/relevant/**/*.ts"],
      "pathExclusions": ["**/*.test.ts"],
      "contentPatterns": ["import.*SomeLibrary"]
    }
  }
}
```

### Step 3: Test Triggers

```bash
echo '{"session_id":"test","prompt":"your test prompt"}' | \
  npx tsx .claude/hooks/skill-activation-prompt.ts
```

### Step 4: Refine Patterns

Based on testing:
- Add missing keywords
- Refine intent patterns to reduce false positives
- Adjust file path patterns
- Test content patterns against actual files

---

## Trigger Types Reference

### Keywords
Exact substring match (case-insensitive). Use for explicit topic mentions.
```json
"keywords": ["backend", "API", "endpoint", "controller"]
```

### Intent Patterns
Regex patterns for flexible matching. Use for implicit action detection.
```json
"intentPatterns": [
  "(create|add|implement).*?(route|endpoint|API)",
  "(how to|best practice).*?(backend|service)"
]
```

### File Path Triggers
Glob patterns matching files being edited.
```json
"fileTriggers": {
  "pathPatterns": ["src/api/**/*.ts", "backend/**/*.ts"],
  "pathExclusions": ["**/*.test.ts", "**/*.spec.ts"]
}
```

### Content Patterns
Regex matching file contents.
```json
"contentPatterns": ["router\\.", "app\\.(get|post|put|delete)"]
```

---

## Enforcement Levels

| Level | Behavior | Use For |
|-------|----------|---------|
| **block** | Prevents tool execution until skill used | Critical mistakes, data integrity |
| **suggest** | Advisory reminder, not enforced | Domain guidance, best practices |
| **warn** | Low priority advisory | Nice-to-have suggestions |

---

## Anthropic Best Practices

- **500-line rule**: Keep SKILL.md under 500 lines
- **Progressive disclosure**: Use `resources/` subdirectory for deep dives
- **Table of contents**: Add to resource files > 100 lines
- **One level deep**: Don't nest references beyond one level
- **Rich descriptions**: Include all trigger keywords (max 1024 chars)
- **Test first**: Build 3+ test scenarios before extensive documentation
- **Gerund naming**: Prefer verb + -ing (e.g., "processing-pdfs")

---

## Modular Skill Structure

```
skill-name/
  SKILL.md                  # <500 lines, high-level guide
  resources/
    topic-1.md              # <500 lines each
    topic-2.md
    topic-3.md
```

Claude loads main skill first, then loads resources only when needed.

---

## Testing Checklist

- [ ] Skill file in `.claude/skills/{name}/SKILL.md` with proper frontmatter
- [ ] Entry in `skill-rules.json`
- [ ] Keywords tested with real prompts
- [ ] Intent patterns tested with variations
- [ ] SKILL.md under 500 lines
- [ ] Reference files created if needed
- [ ] JSON syntax validated: `jq . skill-rules.json`
