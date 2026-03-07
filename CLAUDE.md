# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup          # First-time setup: install deps, generate Prisma client, run migrations
npm run dev            # Start dev server (Turbopack) at localhost:3000
npm run build          # Production build
npm run lint           # ESLint
npm test               # Run all tests (Vitest)
npx vitest run src/path/to/file.test.tsx  # Run a single test file
npm run db:reset       # Reset and re-run all migrations (destructive)
```

All `next` commands require `NODE_OPTIONS='--require ./node-compat.cjs'` — the npm scripts handle this automatically.

## Architecture

This is an AI-powered React component generator. Users chat with Claude, which generates/edits files in a virtual file system. The right panel shows a live preview (iframe) or code editor.

### Request flow

1. User submits a message in `ChatInterface` → `ChatProvider` (wraps Vercel AI SDK's `useChat`) sends it to `POST /api/chat`
2. The API route serializes the current `VirtualFileSystem` and passes it to Claude with two tools:
   - `str_replace_editor` — create/str_replace/insert operations on files
   - `file_manager` — rename/delete operations
3. Tool calls stream back to the client; `FileSystemContext.handleToolCall` applies them to the in-memory `VirtualFileSystem`
4. `PreviewFrame` watches `refreshTrigger` from `FileSystemContext`, transforms all JSX/TSX files with `@babel/standalone`, creates blob URLs, generates an importmap, and injects it into a sandboxed iframe with Tailwind CDN

### Key files

- [src/app/api/chat/route.ts](src/app/api/chat/route.ts) — AI endpoint; reconstructs VFS from serialized data, streams with tools
- [src/lib/provider.ts](src/lib/provider.ts) — returns real `claude-haiku-4-5` model or `MockLanguageModel` when `ANTHROPIC_API_KEY` is absent
- [src/lib/file-system.ts](src/lib/file-system.ts) — `VirtualFileSystem` class; in-memory tree with serialize/deserialize
- [src/lib/transform/jsx-transformer.ts](src/lib/transform/jsx-transformer.ts) — Babel transforms, import map creation, preview HTML generation; third-party npm imports are auto-resolved via `esm.sh`
- [src/lib/contexts/file-system-context.tsx](src/lib/contexts/file-system-context.tsx) — React context wrapping VFS; `handleToolCall` bridges AI tool calls to file mutations
- [src/lib/contexts/chat-context.tsx](src/lib/contexts/chat-context.tsx) — wraps Vercel AI SDK `useChat`; passes serialized VFS in every request body
- [src/app/main-content.tsx](src/app/main-content.tsx) — root layout: resizable chat | preview/code panels; wraps both providers
- [src/lib/auth.ts](src/lib/auth.ts) — JWT sessions via `jose`, stored in httpOnly cookies; `JWT_SECRET` env var (defaults to dev key)
- [src/lib/anon-work-tracker.ts](src/lib/anon-work-tracker.ts) — sessionStorage tracks anonymous work so it can be claimed on sign-up
- [src/lib/tools/str-replace.ts](src/lib/tools/str-replace.ts) — builds the `str_replace_editor` tool (view/create/str_replace/insert) bound to a VFS instance
- [src/lib/tools/file-manager.ts](src/lib/tools/file-manager.ts) — builds the `file_manager` tool (rename/delete) bound to a VFS instance
- [src/lib/prompts/generation.tsx](src/lib/prompts/generation.tsx) — system prompt sent to Claude; defines VFS conventions for generated code

### VFS conventions for generated components

These rules are enforced via the system prompt and matter when modifying the AI prompt or the preview pipeline:

- Every project must have a `/App.jsx` root file with a default export — this is the iframe entry point
- Non-library imports use the `@/` alias (e.g. `@/components/Button`); React and npm packages use bare specifiers
- Styling must use Tailwind CSS classes; no inline styles or CSS files
- No HTML files — the VFS only processes JSX/TSX

### Data persistence

Prisma + SQLite (`prisma/dev.db`). Only authenticated users' projects are saved. The `Project` model stores `messages` (JSON string) and `data` (serialized VFS JSON). Anonymous sessions use only in-memory state + sessionStorage.

### Routing

- `/` — home page; loads existing project or creates anonymous session
- `/[projectId]` — loads a specific project for authenticated users

### Provider context tree

```
FileSystemProvider
  └─ ChatProvider
       └─ MainContent (UI panels)
```

`ChatProvider` reads `fileSystem` from `FileSystemContext` to include it in every chat request body.
