# ClaudePlus

A small starter kit for [Claude Code](https://code.claude.com/docs): three skills, three subagents, and a standard for writing instructions for Claude. It works in any project, whatever the stack, and it has no hooks, no settings to merge, and nothing to install with npm.

The kit lives in [`cc-starter-kit/`](cc-starter-kit/README.md). Its README covers what is in it, why it is this small, what to do after installing, and how to add it to a project that is already under way.

## Quick install

Copy the kit into a project:

```bash
git clone https://github.com/Cloud-Sentry-Canada/ClaudePlus.git
./ClaudePlus/cc-starter-kit/setup.sh /path/to/your-project
```

Or install it as a plugin, which keeps it up to date. This repository is a Claude Code plugin marketplace named `claudeplus`:

```bash
claude plugin marketplace add Cloud-Sentry-Canada/ClaudePlus --scope project
claude plugin install cc-starter-kit@claudeplus --scope project
```

The [kit README](cc-starter-kit/README.md#install) explains both methods and when to choose each.

## License

Released under the [MIT License](LICENSE). Parts of the kit derive from another MIT project, and its notice is in [THIRD_PARTY_NOTICES.md](cc-starter-kit/THIRD_PARTY_NOTICES.md).
