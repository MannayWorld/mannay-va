import type { ScaffoldOptions, GeneratedFile } from '../presets/types.js';

export function generateScripts(options: ScaffoldOptions): GeneratedFile[] {
  const projectDir = options.targetDir;

  const dailyReview = `#!/bin/bash
# scripts/compound/daily-review.sh
# Runs BEFORE auto-compound.sh to update CLAUDE.md with learnings
# Schedule: Nightly at 10:30 PM via launchd

set -e

PROJECT_DIR="\${PROJECT_DIR:-${projectDir}}"
cd "$PROJECT_DIR"

echo "=== Daily Compound Review ==="
echo "Date: $(date)"
echo ""

# Ensure we're on main and up to date
git checkout main
git pull origin main

# Use Claude to review threads and compound learnings
claude -p "Load the compound-engineering skill. Look through and read each Claude Code thread from the last 24 hours. For any thread where we did NOT use the Compound Engineering skill to compound our learnings at the end, do so now - extract the key learnings from that thread and update the relevant CLAUDE.md files so we can learn from our work and mistakes. Commit your changes and push to main." --dangerously-skip-permissions

echo "=== Daily Compound Review Complete ==="
`;

  const autoCompound = `#!/bin/bash
# scripts/compound/auto-compound.sh
# Full pipeline: report → PRD → tasks → implementation → PR
# Schedule: Nightly at 11:00 PM via launchd (after daily-review)

set -e

PROJECT_DIR="\${PROJECT_DIR:-${projectDir}}"
cd "$PROJECT_DIR"

echo "=== Auto Compound Session ==="
echo "Date: $(date)"

# Infinite loop prevention: skip if last commit was auto-compound
LAST_COMMIT_MSG=$(git log -1 --pretty=%B 2>/dev/null || echo "")
if echo "$LAST_COMMIT_MSG" | grep -q "auto-compound"; then
  echo "Skipping: last commit was auto-compound (infinite loop prevention)"
  exit 0
fi

# Source environment variables
if [ -f "$PROJECT_DIR/.env.local" ]; then
  source "$PROJECT_DIR/.env.local"
fi

# Fetch latest (including tonight's CLAUDE.md updates from daily-review)
git fetch origin main
git reset --hard origin/main

# Find the latest prioritized report
LATEST_REPORT=$(ls -t "$PROJECT_DIR/reports/"*.md 2>/dev/null | head -1)
if [ -z "$LATEST_REPORT" ]; then
  echo "No reports found in reports/. Skipping."
  exit 0
fi

echo "Using report: $LATEST_REPORT"

# Analyze and pick #1 priority
PRIORITY_ITEM=$(claude -p "Read $LATEST_REPORT. Identify the single highest priority unimplemented item. Output ONLY the item title, nothing else." --dangerously-skip-permissions 2>/dev/null || echo "")
if [ -z "$PRIORITY_ITEM" ]; then
  echo "Could not determine priority item. Skipping."
  exit 0
fi

BRANCH_NAME="compound/$(echo "$PRIORITY_ITEM" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd '[:alnum:]-' | head -c 50)"
echo "Priority: $PRIORITY_ITEM"
echo "Branch: $BRANCH_NAME"

# Create feature branch
git checkout -b "$BRANCH_NAME"

# Create PRD
claude -p "Create a PRD for: $PRIORITY_ITEM. Save to tasks/prd-$(echo "$BRANCH_NAME" | sed 's/compound\\///')  .md" --dangerously-skip-permissions

# Convert to tasks
claude -p "Convert the PRD to a tasks JSON file at scripts/compound/prd.json" --dangerously-skip-permissions

# Run the execution loop (max 25 iterations)
if [ -f "$PROJECT_DIR/scripts/compound/loop.sh" ]; then
  "$PROJECT_DIR/scripts/compound/loop.sh" 25
fi

# Create PR
git push -u origin "$BRANCH_NAME"
gh pr create --draft --title "Compound: $PRIORITY_ITEM" --base main

echo "=== Auto Compound Complete ==="
`;

  const postCommit = `#!/bin/bash
# scripts/hooks/post-commit.sh
# Post-commit hook: spawns agent to update docs/memory/diagrams
# Install: cp scripts/hooks/post-commit.sh .git/hooks/post-commit

set -e

PROJECT_DIR="\${PROJECT_DIR:-${projectDir}}"

# Infinite loop prevention: skip if commit message contains auto-doc/auto-compound/skip-hooks
COMMIT_MSG=$(git log -1 --pretty=%B 2>/dev/null || echo "")
if echo "$COMMIT_MSG" | grep -qE "(auto-doc|auto-compound|skip-hooks)"; then
  exit 0
fi

# Get changed files from this commit
CHANGED_FILES=$(git diff-tree --no-commit-id --name-only -r HEAD 2>/dev/null || echo "")

# Skip if only docs/memory files changed (avoid unnecessary updates)
if ! echo "$CHANGED_FILES" | grep -qvE '^(\\.claude/|docs/|README|CHANGELOG)'; then
  exit 0
fi

echo "Post-commit: spawning doc-update agent..."

# Run Claude in background so commit completes immediately
(
  claude -p "
Files changed in last commit:
$CHANGED_FILES

Tasks:
1. Check if any changed files affect existing documentation
2. Update relevant docs (README, API docs, JSDoc)
3. Update .claude/memory/summaries.md with commit summary
4. If auth/routing/data-fetching code changed, update relevant Mermaid diagrams in .claude/memory/diagrams/
5. If significant user-facing change, update CHANGELOG.md
6. Commit updates with message 'docs: auto-update from commit $(git rev-parse --short HEAD)'
" --dangerously-skip-permissions 2>&1 | tee -a "$PROJECT_DIR/.claude/logs/doc-updates.log"
) &

echo "Doc-update agent running in background (see .claude/logs/doc-updates.log)"
`;

  return [
    { path: 'scripts/compound/daily-review.sh', content: dailyReview, executable: true },
    { path: 'scripts/compound/auto-compound.sh', content: autoCompound, executable: true },
    { path: 'scripts/hooks/post-commit.sh', content: postCommit, executable: true },
  ];
}
