# Flowboard

A full-stack project management application built with Next.js, TypeScript, and
Supabase. Flowboard gives each authenticated user a private workspace to plan
projects, organize tasks, monitor progress, and focus on overdue work.

## Live demo

Deployment URL to be added after production deployment.

## Features

- Email/password authentication with persistent or session-only sign-in.
- Private project and task CRUD with server-side validation.
- Dashboard metrics, progress summaries, recent activity, and task charts.
- Project and task search, filtering, sorting, and server-side pagination.
- Quick task status and priority updates with optimistic feedback.
- Drag-and-drop project board with accessible status updates.
- Deadline calendar with overdue, today, upcoming, and completed groups.
- Project assistant with built-in workspace insights and optional model providers.
- Profile settings and deadline notifications.
- Responsive desktop sidebar and mobile navigation drawer.
- Loading, empty, error, confirmation-dialog, and toast states.
- Row Level Security for tenant isolation.

## Tech stack

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS
- Supabase Auth, PostgreSQL, and Row Level Security
- Zod validation
- Recharts

## Architecture

```text
                       User
                        |
                        v
             Next.js App Router UI
              /                 \
             v                   v
    Client components       Server Components
    interactive UI          and Server Actions
             \                 /
              v               v
          Supabase Auth + PostgreSQL
                        |
                        v
              RLS policies and indexes
```

The browser uses the Supabase publishable key only. Server Components and Server
Actions verify the authenticated user for every protected operation. PostgreSQL
RLS remains the database-level authorization boundary.

## Security

- Projects are restricted to their `owner_id` through RLS.
- Tasks require ownership of both the task and its parent project. This blocks a
  user from attaching a task to another user's project.
- Browser clients have no `anon` access to the projects or tasks tables.
- Input is validated on the server with Zod; React renders user content normally
  rather than as injected HTML.
- Content Security Policy, frame, MIME-type, referrer, and permissions headers
  are configured in `next.config.ts`.

See [security notes](docs/security.md) for the two-account regression check and
rate-limit follow-up.

## Project assistant

Flowboard works without an AI model. Built-in workspace insights deterministically
rank open tasks, summarize progress, identify overdue work, and generate reviewable
planning templates. An optional Ollama or OpenAI-compatible provider can add more
flexible answers. Provider output is schema-validated, IDs are checked against the
authenticated workspace, and failures fall back to built-in insights. Suggested
tasks remain drafts until the user reviews and submits the normal task form.

## Screenshots

Capture and add the following after deploying with representative demo data:

1. Dashboard: metrics, progress, charts, and recent activity.
2. Projects: search, status filtering, project cards, and pagination.
3. Project detail: project metadata, task filters, and task list.
4. Task form or detail: status, priority, and due-date workflow.
5. Mobile navigation at a 390px viewport.

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and add the values from your Supabase project.

3. Apply database migrations to the linked Supabase project:

   ```bash
   npx supabase db push
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL used by browser and server clients. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable client key. |
| `AI_PROVIDER` | Optional: `openai-compatible` or `ollama`. Leave empty to use built-in workspace insights. |
| `AI_BASE_URL` | OpenAI-compatible chat-completions base URL. |
| `AI_API_KEY` | Server-only key for an OpenAI-compatible provider. |
| `AI_MODEL` | Model identifier used by the configured provider. |
| `OLLAMA_BASE_URL` | Optional Ollama server URL when `AI_PROVIDER=ollama`. |
| `OLLAMA_MODEL` | Optional Ollama model name. |

Do not commit `.env` files. Never expose a Supabase service-role key in a
`NEXT_PUBLIC_` variable or browser code.

## Verification

```bash
npm run lint
npm run test
npm run build
npm audit --omit=dev
```

## Future improvements

- Add production rate limiting for authentication and mutation endpoints.
- Add automated browser tests for authenticated and two-user RLS flows.
- Add team collaboration when the product requirements call for it.

## Portfolio summary

Ready-to-use resume bullets are in [docs/portfolio.md](docs/portfolio.md).
