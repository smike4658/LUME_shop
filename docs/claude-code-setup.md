# Claude Code Setup for LUME SHOP

## Recommended MCP Servers

### 1. Context7 MCP (Highly Recommended)
Provides up-to-date documentation for libraries directly in Claude Code prompts.

**Installation:**
```bash
claude mcp add context7 -- npx -y @upstash/context7-mcp
```

**Usage:**
Add "use context7" to your prompt:
```
"Create a Medusa workflow for order processing. use context7"
"Add a Next.js Server Action for cart updates. use context7"
```

**Why:** Medusa v2 and Next.js 15 are rapidly evolving. Context7 fetches current, version-specific documentation to prevent outdated API usage.

---

### 2. Next.js DevTools MCP (Recommended)
Official Vercel MCP server for Next.js development.

**Installation:**
```bash
claude mcp add next-devtools -- npx -y next-devtools-mcp@latest
```

**Features:**
- `get_errors` - Build, runtime, and type errors
- `get_logs` - Development log access
- `get_page_metadata` - Query routes and components
- `get_project_metadata` - Project structure and config
- `get_server_action_by_id` - Look up Server Actions

**Why:** Real-time access to your Next.js app's internals during development.

---

### 3. Medusa MCP (Optional but Useful)
Community MCP server for Medusa SDK integration.

**Installation:**
```bash
claude mcp add medusa -- npx -y @sgfgov/medusa-mcp
```

**Alternative - Medusa Docs Server:**
```bash
claude mcp add medusa-docs -- npx -y @alexcs24/medusa-docs-mcp
```

**Why:** Direct access to Medusa documentation and SDK methods.

---

### 4. PostgreSQL MCP (Already Installed ✓)
You already have `postgres-mcp` - useful for database queries.

**Usage:**
Query your Medusa database directly for debugging:
```sql
SELECT * FROM product WHERE handle = 'example'
```

---

## Current MCP Configuration

Your current setup:
- ✅ `filesystem` - File system access
- ✅ `postgres-mcp` - Database queries
- ✅ `canva-dev` - Canva integration (if needed)

Recommended additions:
- ⬜ `context7` - Up-to-date documentation
- ⬜ `next-devtools` - Next.js debugging tools
- ⬜ `medusa` or `medusa-docs` - Medusa-specific tools

---

## Quick Setup Script

Run these commands to add all recommended MCP servers:

```bash
# Context7 - Documentation
claude mcp add context7 -- npx -y @upstash/context7-mcp

# Next.js DevTools
claude mcp add next-devtools -- npx -y next-devtools-mcp@latest

# Optional: Medusa Documentation
claude mcp add medusa-docs -- npx -y @alexcs24/medusa-docs-mcp
```

Verify installation:
```bash
claude mcp list
```

---

## Using MCP Servers Effectively

### Context7 Examples

```
"Create a Medusa v2 workflow for inventory management. use context7"

"Implement a Next.js 15 Server Action for wishlist. use context7"

"Add Stripe payment integration following Medusa patterns. use context7"
```

### Next.js DevTools Examples

When you have errors, the MCP can:
- Show you build errors without checking terminal
- Query which components are server vs client
- Look up Server Action implementations

---

## Alternative: Medusa's Built-in LLM Support

Medusa provides documentation in LLM-friendly format:

- **llms.txt**: https://docs.medusajs.com/llms.txt (short structure)
- **llms-full.txt**: https://docs.medusajs.com/llms-full.txt (full docs)

You can reference these URLs in prompts or download for local reference.

---

## Troubleshooting

### MCP Server Not Responding
```bash
# Check server health
claude mcp list

# Remove and re-add if needed
claude mcp remove [server-name]
claude mcp add [server-name] -- [command]
```

### Context7 Not Finding Library
The library name might need resolution:
```
"What is the Context7 library ID for medusajs?"
```

Then use the resolved ID in subsequent queries.
