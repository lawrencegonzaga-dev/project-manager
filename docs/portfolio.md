
# Portfolio walkthrough

## Project description

Flowboard is a full-stack project and task manager built with Next.js App Router, TypeScript, Supabase Auth, and PostgreSQL. It supports private project and task workflows, searchable and filterable lists, a keyboard-aware Kanban board, date-focused calendar views, and deterministic workspace insights with optional model providers.

## Resume bullets

- Built a full-stack project management app with Next.js, React, TypeScript, Supabase Auth, and PostgreSQL, including project/task CRUD, search, filtering, pagination, calendar, and dashboard views.
- Enforced per-user data access through server-side identity checks and PostgreSQL Row Level Security, including ownership checks for tasks and their parent projects.
- Added server-side Zod validation, database constraints and indexes, accessible form feedback, recoverable optimistic Kanban updates, and automated unit tests.

## 60-second explanation

“I built Flowboard to demonstrate a complete project and task workflow with Next.js and Supabase. The UI uses App Router pages and interactive client components, while mutations go through server actions that validate form data with Zod and get the signed-in user from the server session. Queries include explicit ownership filters, and PostgreSQL Row Level Security is the final data boundary. The app includes searchable project and task lists, a Kanban board with optimistic updates and rollback on failure, and calendar and dashboard views. I also added focused unit tests for date-only handling, safe PostgREST search, and deterministic assistant behavior. The main thing I would improve before a public launch is live two-account verification against a reachable Supabase project and automated browser coverage.”

## Three-minute technical walkthrough

1. **Start with the user flow.** Show login, dashboard, project creation, project detail, task creation, and a task status change. Use a dedicated demo account with synthetic data when the remote service is available.
2. **Explain the request boundary.** Open `src/components/project-form.tsx` or `src/components/task-form.tsx`, then follow its server action in `src/app/actions/projects.ts` or `src/app/actions/tasks.ts`. The action parses `FormData` with Zod, obtains the authenticated user using `createClient()` and `auth.getUser()`, scopes database operations by owner/project/task IDs, and revalidates affected paths.
3. **Explain defense in depth.** Show `src/lib/supabase/server.ts`, then the project and task SQL migrations under `supabase/migrations/`. The browser uses the publishable key. Authenticated queries are scoped in application code and RLS policies enforce tenant isolation in PostgreSQL, including task-parent ownership.
4. **Show the interactive workflow.** In `src/components/kanban-board.tsx`, explain drag and keyboard sensors, local optimistic status change, the server mutation, and rollback plus toast when the mutation fails.
5. **Show reliability details.** Point out accessible validation feedback, loading and error states, date-only helpers, literal-safe PostgREST search, and the tests in `src/lib/*.test.ts` and `src/lib/ai/*.test.ts`.
6. **State current limits accurately.** Unit tests and production build can be run locally. The configured Supabase host currently fails DNS in this environment, so remote authentication, persistence, and cross-account RLS are not claimed as verified. No live deployment is advertised.

## Five features to showcase

1. Authenticated project and task CRUD with server-side validation.
2. Hierarchical project/task ownership checks backed by PostgreSQL RLS.
3. Search, filtering, sorting, and pagination for project and task lists.
4. Kanban drag-and-drop and keyboard operation with optimistic rollback on failure.
5. Date-aware calendar/dashboard and deterministic workspace insights, with optional model-backed responses.

## Five code-based interview questions

1. How does Flowboard establish the authenticated user in a server action, and why does it call `auth.getUser()` instead of trusting client state?
2. How do the project and task RLS policies prevent a user from attaching a task to another user’s project? What test would prove that behavior against a live database?
3. What happens in `KanbanBoard` between dropping a task and receiving the mutation result? How does rollback behave if multiple updates overlap?
4. Why does the app use a date-only helper for PostgreSQL `DATE` values, and what timezone bug would a direct `Date` conversion risk?
5. How does the search helper escape user input for PostgREST filters? What additional constraints would you apply to query length, rate, and database load before public deployment?

## Local demo workflow

1. Configure a dedicated Supabase project and a non-personal demo account.
2. Apply the checked-in migrations only after reviewing the linked project and pending SQL.
3. Start the app with `npm run dev`, register or sign in, and create synthetic projects and tasks.
4. Demonstrate project CRUD, task filters, board status changes, calendar dates, and built-in assistant insights.
5. Do not advertise a public demo URL until login, refresh persistence, failure handling, and two-account isolation have been exercised against the intended deployed configuration.

## Manual release QA checklist

Use a dedicated test project and two test accounts. Record pass/fail plus the environment tested; these checks are not represented as passed until executed.

- [ ] Register, confirm email if required, sign in, sign out, and reopen a protected route while logged out.
- [ ] Check invalid credentials, invalid form values, expired/revoked session behavior, and a failed network/database request.
- [ ] Create, view, edit, delete, and refresh a project; verify values persist and the empty state is usable.
- [ ] Create, edit, delete, filter, sort, search, paginate, and refresh tasks; try missing due dates and invalid date ordering.
- [ ] Move a task with pointer and keyboard on the board. Simulate a failed update and verify rollback and feedback.
- [ ] Check calendar navigation and date buckets around local midnight; confirm tasks without due dates are handled predictably.
- [ ] Save profile/settings and reload to confirm persistence and success/error feedback.
- [ ] Verify built-in assistant works without a provider, external-provider failure falls back safely, and no API key appears in browser requests or output.
- [ ] With User B, attempt read/update/delete of User A's project and task and create a task for User A's project. Each must be rejected by RLS.
- [ ] At 375px, 768px, 1024px, and 1440px widths, inspect navigation, dashboard, project/task forms, list views, board, calendar, dialogs, and settings. Confirm no accidental horizontal overflow; intentional board scrolling should remain contained.
- [ ] Use keyboard only through navigation, dialogs, forms, filters, and board actions. Check visible focus, labels, error associations, contrast, and screen-reader names.
