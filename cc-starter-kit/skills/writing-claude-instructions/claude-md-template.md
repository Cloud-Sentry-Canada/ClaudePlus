<!--
  CLAUDE.md is loaded into every Claude Code session in this repo, so every
  line costs a little attention on every task. Keep only what Claude could not
  work out by reading the code:

    - the exact commands that prove a change works
    - places where the code is misleading
    - decisions made outside the repo
    - anything you have had to correct twice

  Leave out architecture and file layout (Claude reads the repo), general
  engineering advice, and anything a linter or type checker enforces. Aim for
  well under 200 lines.

  A rule for one folder belongs in .claude/rules/ with a paths: filter.
  A rule that can never be broken belongs in a hook or a deny rule.

  Comments like this one are stripped before Claude sees the file, so they
  cost nothing. Delete them once the file is filled in.
-->

# Commands

- Install:
- Run all tests:
- Run one test file:
- Typecheck:
- Lint:

# Conventions

<!--
  Decisions that are not visible in the code. Give the reason so Claude can
  apply the rule to cases you did not list. For example:
  - Use the error helpers in src/lib/errors.ts so failures reach alerting.
-->

# Gotchas

<!--
  Places where the code is misleading, and things corrected twice. For example:
  - src/legacy/ is still live, but its patterns should not be copied into new code.
  - Integration tests need DATABASE_URL set. See .env.example.
-->
