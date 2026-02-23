# Hooks Configuration Guide

## Quick Start

### 1. Register hooks in `.claude/settings.json`

The included `settings.json` has the two essential hooks pre-configured:
- **skill-activation-prompt** (UserPromptSubmit) — suggests skills based on prompt keywords
- **post-tool-use-tracker** (PostToolUse) — tracks edited files per session

### 2. Install dependencies

```bash
cd .claude/hooks
npm install
```

### 3. Set execute permissions

```bash
chmod +x .claude/hooks/*.sh
```

## Optional: Error Handling Reminder

To add the gentle post-response error handling reminder, add this to `settings.json`:

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/error-handling-reminder.sh"
          }
        ]
      }
    ]
  }
}
```

## Customization

### Project Structure Detection

The `post-tool-use-tracker.sh` auto-detects these directory patterns:

- **Frontend:** `frontend/`, `client/`, `web/`, `app/`, `ui/`
- **Backend:** `backend/`, `server/`, `api/`, `src/`, `services/`
- **Database:** `database/`, `prisma/`, `migrations/`, `db/`
- **Infrastructure:** `infra/`, `infrastructure/`, `deploy/`, `docker/`
- **Libraries:** `lib/`, `libs/`, `shared/`, `common/`, `utils/`, `core/`
- **Monorepo:** `packages/*`, `apps/*`, `modules/*`

To add custom directories, edit `detect_repo()` in `post-tool-use-tracker.sh`.

### Build Command Detection

Hooks auto-detect build commands based on:
1. `package.json` with "build" script
2. Package manager priority: pnpm > bun > npm > yarn
3. TypeScript config (`tsconfig.json` / `tsconfig.app.json`)

### Environment Variables

```bash
# Disable error handling reminders
export SKIP_ERROR_REMINDER=1

# Custom project directory (usually auto-detected)
export CLAUDE_PROJECT_DIR=/path/to/your/project
```

## Debugging

Test hooks manually:

```bash
# Test skill activation
echo '{"session_id":"test","prompt":"your test prompt here"}' | \
  npx tsx .claude/hooks/skill-activation-prompt.ts

# Verify hooks are executable
ls -la .claude/hooks/*.sh
```

## Cache Management

Session caches live in `.claude/tsc-cache/[session_id]/`. Clean up with:

```bash
rm -rf .claude/tsc-cache/*
```

Add `.claude/tsc-cache/` to your `.gitignore`.
