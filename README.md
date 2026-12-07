# Flowboard

A full-stack project management application built with Next.js, TypeScript, and
Supabase. Flowboard gives each authenticated user a private workspace to plan
projects, organize tasks, monitor progress, and focus on overdue work.

Requires Node.js 20.9 or newer and npm.

## Live demo

[Open the deployed app](https://project-manager-flax-six.vercel.app/) (sign-in
required; a public demo account is not currently provided). See the
[portfolio demo path](docs/portfolio.md#demo-path) for a short walkthrough using
synthetic data.

## Features

- Email/password authentication with persistent or session-only sign-in.
- Private project and task CRUD with server-side validation.
- Dashboard metrics, progress summaries, recently updated tasks, and task charts.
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
- Base UI primitives (dialogs, popovers)
- dnd-kit (Kanban drag-and-drop with keyboard support)
- Recharts
- Vitest

## Key engineering decisions

- **RLS as the authorization boundary.** Every query runs as the authenticated
  user against Row Level Security policies scoped to `owner_id`; server actions
  add explicit ownership checks, but the database stays the final gate.
- **Matched validation layers.** Server-side Zod schemas mirror database CHECK
  constraints (name/title/description lengths, date ordering), so application
  rules and data integrity cannot drift apart.
- **Truthful activity semantics.** There is no completion timestamp column, so
  the dashboard labels work as Created/Updated only, and the calendar presents
  done tasks by scheduled due date without claiming completion recency.
- **Optimistic Kanban updates.** Status changes render immediately, then roll
  back with an error toast if the server rejects the move.
- **Deterministic AI first.** Workspace insights are computed locally over the
  complete lightweight dataset; when a generative provider is configured it
  receives a separate bounded context slice (capped rows, trimmed descriptions).
  Provider responses are schema-validated and recommendation IDs are normalized
  so links always resolve inside the user's own workspace.
- **Literal-safe search.** User input is escaped into PostgREST literal patterns
  before `imatch` filtering, preventing wildcard/operator injection.
- **One workspace time zone.** Date-only logic ("today", overdue, horizons,
  calendar buckets, AI context) derives dates from a single configured time zone
  shared by server and client; stored PostgreSQL DATE values render their literal
  day without timezone shifting.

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
planning templates using complete lightweight workspace data.

Privacy behavior depends on provider configuration:

- **No provider configured:** analysis happens entirely in Flowboard's own
  deterministic code; nothing leaves your workspace.
- **Ollama configured:** relevant workspace context is sent to your configured
  Ollama endpoint to generate answers.
- **OpenAI-compatible provider configured:** a bounded slice of relevant
  workspace context (capped rows, trimmed descriptions) may be sent externally
  to that provider for generative answers.

In all cases provider output is schema-validated, IDs are normalized against the
authenticated workspace so recommendations link correctly, and provider failures
fall back to built-in insights. Suggested tasks remain drafts until the user
reviews and submits the normal task form. Flowboard makes no claims about
provider-side data retention or deletion policies.

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local `.env` file with the values from your Supabase project, using
   the variable names below. Keep this file private and out of Git.

3. Link the Supabase CLI to the intended project, then apply the checked-in
   migrations:

   ```bash
   npx supabase link --project-ref <project-ref>
   npx supabase db push
   ```

   Review the target project and pending migrations before applying them. The
   migration command changes the linked database.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`.

## Environment variables

| Variable                               | Purpose                                                                                                                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase project URL used by browser and server clients.                                                                                                                   |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable client key.                                                                                                                                           |
| `SITE_URL`                             | Base URL used for auth email redirects (defaults to `http://localhost:3000`).                                                                                              |
| `NEXT_PUBLIC_FLOWBOARD_TIME_ZONE`      | Single workspace time zone for all date-only business logic, used identically on server and client. Defaults to `Asia/Manila`. This is public configuration, not a secret. |
| `AI_PROVIDER`                          | Optional: `openai-compatible` or `ollama`. Leave empty to use built-in workspace insights.                                                                                 |
| `AI_BASE_URL`                          | OpenAI-compatible chat-completions base URL.                                                                                                                               |
| `AI_API_KEY`                           | Server-only key for an OpenAI-compatible provider.                                                                                                                         |
| `AI_MODEL`                             | Model identifier used by the configured provider.                                                                                                                          |
| `OLLAMA_BASE_URL`                      | Optional Ollama server URL when `AI_PROVIDER=ollama`.                                                                                                                      |
| `OLLAMA_MODEL`                         | Optional Ollama model name.                                                                                                                                                |

Do not commit `.env` files. Never expose a Supabase service-role key in a
`NEXT_PUBLIC_` variable or browser code.

## Verification

```bash
npm run lint                       # ESLint
npx tsc --noEmit --incremental false # TypeScript check without writing build info
npm run test                       # Vitest unit tests (pure logic)
npm run build                      # production build + framework type checking
npm audit --omit=dev               # production dependency advisories
```

## Deployment

Flowboard is a Next.js application and can be deployed through Vercel's Next.js
integration or another host that supports the Next.js server runtime. Configure
the required Supabase URL and publishable key on the host, and set `SITE_URL` to
the deployed origin. Apply the migrations to the intended Supabase project and
add the deployed origin to Supabase Auth's site URL and redirect URL settings.
Add AI provider variables only when intentionally enabling an external or local
model. Create safe demo data with a dedicated account; do not use personal or
production customer data. The project owner reports that authentication,
environment configuration, core workflows, persistence, account isolation,
phone responsiveness/accessibility, and migrations have been tested against
the deployed setup. This review checked that the public URL redirects signed-out
visitors to `/login` and that the login page responds successfully; it did not
retest signed-in workflows or cross-account access.
See the [portfolio verification record](docs/portfolio.md#verification-record)
for the distinction between owner-reported live checks and local checks.

## Remaining release work

- Configure and verify distributed rate limiting for authentication and
  high-cost endpoints at the hosting edge or with a shared service. A
  process-local limiter does not reliably protect serverless deployments.
- Add automated browser tests for authenticated workflows and cross-account
  denial.
- Provide reviewers with a dedicated demo account and synthetic data, then add
  genuine screenshots captured from that account.

## Portfolio summary

Ready-to-use resume bullets are in [docs/portfolio.md](docs/portfolio.md).

## Portfolio and learning materials

- [Portfolio walkthrough and manual demo QA checklist](docs/portfolio.md)
- [Developer learning guide and independent exercises](docs/developer-learning-guide.md)
