#!/usr/bin/env bash
# Copies the starter kit's skills and subagents into a project's .claude/ directory.
#
#   ./setup.sh <project-dir>           add what is missing, leave everything else alone
#   ./setup.sh <project-dir> --force   also replace kit files that differ from this version
#
# It only writes under <project-dir>/.claude/skills and <project-dir>/.claude/agents.
# It never touches settings.json, CLAUDE.md, or files the kit does not own.
set -euo pipefail

usage() {
    echo "Usage: $(basename "$0") <project-dir> [--force]"
    echo ""
    echo "  <project-dir>  the root of the project to install into"
    echo "  --force        replace kit files in the project that differ from this version"
}

force=0
target=""
for arg in "$@"; do
    case "$arg" in
        --force) force=1 ;;
        -h|--help) usage; exit 0 ;;
        -*) echo "Unknown option: $arg" >&2; usage >&2; exit 2 ;;
        *)
            if [[ -n "$target" ]]; then
                echo "Give one project directory at a time." >&2
                exit 2
            fi
            target="$arg"
            ;;
    esac
done

if [[ -z "$target" ]]; then
    usage >&2
    exit 2
fi
if [[ ! -d "$target" ]]; then
    echo "Not a directory: $target" >&2
    exit 1
fi

# Resolve both paths up front so nothing below depends on the current directory.
kit_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
target="$(cd "$target" && pwd)"

if [[ "$target" == "$kit_dir" ]]; then
    echo "That is the kit itself. Point this at the project you want to install into." >&2
    exit 1
fi

added=0
updated=0
same=0
differing=""

install_tree() {
    local src="$1" dest="$2" file rel out
    while IFS= read -r file; do
        rel="${file#"$src"/}"
        out="$dest/$rel"
        if [[ ! -e "$out" ]]; then
            mkdir -p "$(dirname "$out")"
            cp "$file" "$out"
            added=$((added + 1))
            echo "  added    ${out#"$target"/}"
        elif cmp -s "$file" "$out"; then
            same=$((same + 1))
        elif [[ $force -eq 1 ]]; then
            cp "$file" "$out"
            updated=$((updated + 1))
            echo "  updated  ${out#"$target"/}"
        else
            differing="${differing}  ${out#"$target"/}"$'\n'
        fi
    done < <(find "$src" -type f | sort)
}

echo "Installing into $target"
install_tree "$kit_dir/skills" "$target/.claude/skills"
install_tree "$kit_dir/agents" "$target/.claude/agents"
echo ""
echo "$added added, $updated updated, $same already up to date."

if [[ -n "$differing" ]]; then
    echo ""
    echo "These files exist in the project and differ from the kit, so they were left alone:"
    printf '%s' "$differing"
    echo "Run again with --force to replace them with the kit's version."
fi

# The first version of this kit shipped hooks that this version retires.
if [[ -e "$target/.claude/hooks/skill-activation-prompt.sh" || -e "$target/.claude/skills/skill-rules.json" ]]; then
    echo ""
    echo "This project still has files from the first version of the kit (hooks and"
    echo "skill-rules.json). They are no longer used. The kit README explains how to"
    echo "remove them under \"Upgrading from the first version\"."
fi

if [[ ! -e "$target/CLAUDE.md" && ! -e "$target/.claude/CLAUDE.md" && ! -e "$target/AGENTS.md" ]]; then
    echo ""
    echo "This project has no CLAUDE.md yet. Start Claude Code in it and ask:"
    echo "  set up CLAUDE.md for this repo"
fi
