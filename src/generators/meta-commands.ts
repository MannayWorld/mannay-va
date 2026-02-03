import type { GeneratedFile } from '../presets/types.js';

export function generateMetaCommands(): GeneratedFile[] {
  const addSkillContent = `# /add-skill — Add New Skills Dynamically

## Arguments

- \`$ARGUMENTS\` — One of:
  - \`{name}\` — Create a new workflow skill from template
  - \`{name} --docs {url-or-folder}\` — Create a knowledge skill from documentation
  - \`{name} --workflow\` — Create a new workflow skill with guided setup

## Instructions

You are the **skill manager**. You add new skills to this project — either knowledge-based (compressed docs) or workflow-based (commands).

**Input:** $ARGUMENTS

### Mode 1: Knowledge Skill (\`/add-skill {name} --docs {source}\`)

Add domain knowledge from documentation.

#### Step 1: Fetch Documentation

If the source is a **URL**:
- Use \`WebFetch\` to download the documentation
- Follow pagination/next links to get comprehensive content
- Handle both single-page and multi-page docs

If the source is a **folder**:
- Read all markdown, text, and code files in the folder
- Concatenate content in logical order

#### Step 2: Compress Documentation

Run the compression pipeline (same as \`/compress-docs\`):

1. Extract key information:
   - API signatures and parameters
   - Configuration options and defaults
   - Common patterns and examples
   - Error codes and troubleshooting
   - Migration guides and breaking changes

2. Compress to pipe-delimited index format (~8KB target):
   \`\`\`
   # {Library Name} Quick Reference

   ## API
   functionName|param1:type,param2:type|returnType|description
   className.method|param:type|returnType|description

   ## Config
   option|type|default|description

   ## Patterns
   pattern_name|code_example|when_to_use

   ## Gotchas
   issue|solution
   \`\`\`

3. Write to \`.claude-docs/{name}.md\`

#### Step 3: Update CLAUDE.md Index

Add the new doc to the \`[Docs Index]\` section in CLAUDE.md:
- Add \`{name}.md\` to the pipe-separated file list

#### Step 4: Confirm

\`\`\`
+--------------------------------------------------+
|  SKILL ADDED — Knowledge                          |
+--------------------------------------------------+
|  Name:    {name}                                  |
|  Source:  {url or folder}                         |
|  Output:  .claude-docs/{name}.md                  |
|  Size:    {size in KB}                            |
|  Index:   CLAUDE.md updated                       |
+--------------------------------------------------+
\`\`\`

### Mode 2: Workflow Skill (\`/add-skill {name}\` or \`/add-skill {name} --workflow\`)

Create a new workflow command.

#### Step 1: Gather Requirements

Use \`AskUserQuestion\` to understand the skill:
- What does this skill do?
- What inputs does it take?
- What outputs does it produce?
- Does it need sub-agents?
- Does it use tools (WebSearch, WebFetch, Task, etc.)?

#### Step 2: Generate Command

Create \`.claude/commands/{name}.md\` from template:

\`\`\`markdown
# /{name} — {Title}

## Arguments

- \\\`$ARGUMENTS\\\` — {description of expected input}

## Instructions

{Detailed step-by-step instructions based on gathered requirements}

### Step 1: {First step}
{Instructions}

### Step 2: {Second step}
{Instructions}

{Continue as needed}
\`\`\`

#### Step 3: Confirm

\`\`\`
+--------------------------------------------------+
|  SKILL ADDED — Workflow                           |
+--------------------------------------------------+
|  Name:    {name}                                  |
|  Command: /{name}                                 |
|  File:    .claude/commands/{name}.md              |
+--------------------------------------------------+
|  Test it: /{name} {example args}                  |
+--------------------------------------------------+
\`\`\`
`;

  const compressDocsContent = `# /compress-docs — Compress Documentation for Agent Consumption

## Arguments

- \`$ARGUMENTS\` — \`{source} {output-name}\`
  - \`source\` — URL or local folder path containing documentation
  - \`output-name\` — Name for the compressed output file (without extension)

## Instructions

You are the **documentation compressor**. You take verbose documentation and compress it into an agent-optimized format (~8KB) that preserves the most useful information for coding agents.

**Input:** $ARGUMENTS

### Step 1: Fetch Source Documentation

#### From URL
Use \`WebFetch\` to download documentation pages:
1. Fetch the main page
2. Identify and fetch linked sub-pages (API reference, guides, examples)
3. Limit to the most relevant 20 pages to avoid excessive fetching

#### From Local Folder
Read all documentation files:
1. Read \`*.md\`, \`*.mdx\`, \`*.txt\`, \`*.rst\` files
2. Read example code files (\`*.ts\`, \`*.js\`, \`*.py\`, etc.)
3. Sort by relevance (README first, then API docs, then guides)

### Step 2: Extract Key Information

From the raw documentation, extract:

1. **API Signatures** — Function names, parameters, return types
2. **Configuration** — Options, defaults, environment variables
3. **Common Patterns** — Idiomatic usage examples
4. **Type Definitions** — Key interfaces and types
5. **Error Handling** — Error codes, error types, troubleshooting
6. **Migration Notes** — Breaking changes between versions
7. **Best Practices** — Recommended patterns from the docs
8. **Gotchas** — Common mistakes and how to avoid them

### Step 3: Compress to Index Format

Target size: ~8KB (roughly 200-250 lines of compressed content).

Format using pipe-delimited notation for maximum information density:

\`\`\`markdown
# {Library/Framework Name} — Compressed Reference

> Source: {url or folder path}
> Version: {detected version}
> Compressed: {ISO date}

## Core API
functionName|param1:type,param2:type|returnType|Short description
functionName|param:type=default|returnType|Short description with default noted

## Types
TypeName|{key:type,key:type}|Description of when to use
InterfaceName|extends OtherType|{additional fields}

## Config
option_name|type|default_value|What it controls
ENV_VAR|string|required|What it configures

## Patterns
### Pattern: {name}
\\\`\\\`\\\`{lang}
// Minimal but complete code example
\\\`\\\`\\\`
> When: {when to use this pattern}

## Gotchas
- {Issue}: {Solution in one line}
- {Issue}: {Solution in one line}

## Errors
ErrorType|cause|fix
ErrorType|cause|fix
\`\`\`

### Step 4: Write Output

1. Write compressed docs to \`.claude-docs/{output-name}.md\`
2. Update CLAUDE.md \`[Docs Index]\` section to include the new file

### Step 5: Report

\`\`\`
+--------------------------------------------------+
|  DOCUMENTATION COMPRESSED                         |
+--------------------------------------------------+
|  Source:     {url or path}                        |
|  Raw size:   {size}                               |
|  Compressed: {size} ({ratio}% reduction)          |
|  Output:     .claude-docs/{name}.md               |
|  CLAUDE.md:  Index updated                        |
+--------------------------------------------------+
\`\`\`
`;

  return [
    { path: '.claude/commands/add-skill.md', content: addSkillContent },
    { path: '.claude/commands/compress-docs.md', content: compressDocsContent },
  ];
}
