<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project Rules (Akshaya Center)

### Terminal / Dev Server
- The Next.js dev server (`npm run dev`) is run by the user in background terminals across sessions. **Never run commands that kill or stop it** (no `pkill next dev`, no `kill` on the Next.js PID, no stopping `npm run dev`). If a restart is needed, ask the user first.

*(Design and other project rules to be added in future chats.)*
