#!/bin/bash
set -e

# Claude Code Starter Kit — Setup Script
# Usage: ./setup.sh /path/to/your-project

TARGET_DIR="${1:-.}"

if [[ "$TARGET_DIR" == "." ]]; then
    echo "Usage: ./setup.sh /path/to/your-project"
    echo ""
    echo "This will copy the .claude/ and dev/ directories into your project."
    echo "Run with '.' to install into the current directory."
    echo ""
    read -p "Install into current directory? [y/N] " confirm
    if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
        echo "Aborted."
        exit 1
    fi
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Installing Claude Code Starter Kit into: $TARGET_DIR"
echo ""

# Copy .claude directory
if [[ -d "$TARGET_DIR/.claude" ]]; then
    echo "WARNING: $TARGET_DIR/.claude already exists."
    read -p "Merge into existing .claude/? [y/N] " merge
    if [[ "$merge" != "y" && "$merge" != "Y" ]]; then
        echo "Aborted. Backup your .claude/ directory first, then retry."
        exit 1
    fi
fi

# Copy directories
cp -r "$SCRIPT_DIR/.claude" "$TARGET_DIR/"
mkdir -p "$TARGET_DIR/dev"
cp "$SCRIPT_DIR/dev/README.md" "$TARGET_DIR/dev/"

# Install hook dependencies
echo "Installing hook dependencies..."
cd "$TARGET_DIR/.claude/hooks"
npm install 2>/dev/null || echo "npm install failed — you may need to run this manually"

# Set permissions
chmod +x "$TARGET_DIR/.claude/hooks/"*.sh

# Add cache directory to .gitignore
if [[ -f "$TARGET_DIR/.gitignore" ]]; then
    if ! grep -q "\.claude/tsc-cache" "$TARGET_DIR/.gitignore" 2>/dev/null; then
        echo "" >> "$TARGET_DIR/.gitignore"
        echo "# Claude Code hook caches" >> "$TARGET_DIR/.gitignore"
        echo ".claude/tsc-cache/" >> "$TARGET_DIR/.gitignore"
        echo ".claude/hooks/node_modules/" >> "$TARGET_DIR/.gitignore"
        echo "Added .claude/tsc-cache/ to .gitignore"
    fi
fi

echo ""
echo "Done! Claude Code Starter Kit installed."
echo ""
echo "Next steps:"
echo "  1. Edit .claude/skills/skill-rules.json — update pathPatterns for your project"
echo "  2. Add your own skills in .claude/skills/your-skill/SKILL.md"
echo "  3. Start Claude Code and test: ask about 'creating a skill'"
echo ""
echo "Optional:"
echo "  - Add error-handling-reminder to settings.json Stop hooks"
echo "  - Copy agents you want from .claude/agents/"
echo "  - Use /dev-docs command for complex tasks"
