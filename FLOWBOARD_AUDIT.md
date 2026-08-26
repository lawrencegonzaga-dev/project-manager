# Flowboard Audit

> Phase 1 — baseline. NO FIXES applied. Logged 2026-08-26 on `audit/flowboard-polish`.
> Source of truth: `npm install`, `npm run lint`, `npm run test`, `npm run build`,
> dev-server boot probes, and direct Supabase REST/RLS probes.

## Baseline status

| Command | Result | Notes |
| --- | --- | --- |
| `npm install` | ✅ 0 vulnerabilities | added 105 packages, audited 806 |
| `npm run lint` | ✅ exit 0 | no warnings/errors |
| `npm run test` | ✅ 4/4 pass | `src/lib/ai/workspace-insights.test.ts` |
| `npm run build` | ✅ success, 0 warnings | Next 16.3.1 Turbopack, TS pass, 14 routes |
| `npm run dev` | ✅ boots in ~0.6s | all probed routes resolve |

- Working tree started with one pre-existing uncommitted change on `main`: `D index.html`.
  It is preserved in a stash (`pre-audit: index.html`), not committed.
- `.env` populated (URL + publishable key). No service-role key exposed in `NEXT_PUBLIC_`.

### Live route/guard probes (logged out, dev server)

| Route | Result |
| --- | --- |
| `/` | 307 → `/dashboard` → 307 → `/login` |
| `/login`, `/register` | 200 |
| `/dashboard`, `/projects`, `/projects/123` | 307 → `/login` (protected, server-rendered guard) |

No console/SSR errors appeared in the dev log for any probe.

---

## ✅ VERIFIED (baseline)

- `npm run lint` passes with no warnings.
- `npm run test` passes 4/4 (AI workspace-insights lib).
- `npm run build` passes with 0 warnings (Next 16.3.1, TS, 14 routes).
- Protected routes redirect logged-out users to `/login` (server-rendered guard).
- `anon` DB access denied at the database: `42501 permission denied` on `projects` and `tasks`.
- `projects` RLS ownership policies exist (`owner_id = auth.uid()`).
- `tasks` RLS ownership + parent-project ownership exist (migration `202608140004`).
- Server actions scope every query to the authenticated owner (`.eq("owner_id", user.id)`)
  and redirect missing sessions to `/login`.

## ⚠️ QA BLOCKERS

- **Full two-account browser isolation test still pending** — needs two confirmable
  accounts and a browser.
- **Signup testing temporarily blocked** by Supabase email confirmation and the hourly
  send-rate limit (`over_email_send_rate_limit`, HTTP 429); the provider also rejects
  `@example.com` test addresses (`email_address_invalid`).

## 🔴 Critical

No confirmed items at baseline. Verified behavior lives in ✅ VERIFIED; the remaining
gaps are QA blockers, not confirmed code defects. This section stays reserved for real
findings as audits proceed.

---

## 🟡 Professional Polish

Issues involving: architecture, TypeScript, validation, loading states, error states,
accessibility, responsiveness, testing, maintainability.

- **No rate limiting** on auth, project/task mutations, search, or the AI endpoint —
  deliberately deferred (README/docs). Needs production scrutiny before public launch.
- **Double-submit protection not visible at the action layer**: `createProject`,
  `updateProject`, `createTask`, `updateTask` do not guard against rapid double
  invocation. `destructive-submit-button` exists for destructive actions — verify the
  regular submit buttons in the browser (rapid-click test) and the delete dialogs.
- **Unhandled-error display for mutations**: server actions return `{ error }` objects;
  verify every form renders them (and that `updateTaskField` optimistic paths roll back
  on failure — browser check).
- **Task `due_date` accepts any past date** by design (overdue tasks are a feature),
  but there is no start/range check on the task form — only `projects` enforces
  `start <= due`. Confirm the task UX communicates overdue clearly.
- **Test coverage is thin on the auth/CRUD/RLS paths**: only 4 unit tests, all for the
  AI workspace-insights lib. No tests cover actions, validation behavior, or the
  two-account RLS regression (flags itself in README "Future improvements").
- **Example.com is rejected by the provider** — doc/test emails in `docs/security.md`
  and this README should use a confirmable domain for the manual regression.
- **Mobile/responsive QA pending** (320 / 375 / 768 / 1024 / desktop): sidebar, tables,
  dialogs, forms, dashboard cards, charts, board, calendar — requires a browser sweep.
- **Console/network QA pending** (F12): React warnings, hydration errors, uncaught
  exceptions, failed fetch/XHR, key warnings, a11y warnings, stray `console.log`.

---

## 🟢 Optional

Improvements that would be nice but aren't necessary for job readiness.

- Dashboard animation / chart polish.
- Extra empty-state illustrations and microcopy polish.
- Optional decorative transitions and skeleton refinements.

---

## Manual QA script (still to run in a browser)

High-value items that cannot be automated from the shell today:

1. Register → logout → login → wrong password → invalid email → refresh → protected
   route while logged out. Capture DevTools console + Network/XHR.
2. Projects: create / view / edit / delete / search / filter / sort / pagination; edge
   cases (empty/very long/spaces-only title, invalid dates, double-submit, double-delete,
   refresh mid-operation).
3. Tasks: full CRUD + status/priority/due-date + drag + filter + search + calendar;
   edge cases (0/1/50+ tasks, no/overdue date, long description).
4. **Isolation (the critical one):** Account A creates project/task; Account B visits
   `/projects/<PROJECT_ID>` directly and attempts read/update/delete/insert. Expected:
   DB-level deny (404/empty/`42501`/0 rows) — not UI hiding.
5. Two-account isolation across profiles/private data + search endpoints.

After the browser sweeps, file results under the matching section above and re-order by
security → correctness → plating.

---

## Audit #1 — Create Project Flow

Status: static trace complete · **no fixes applied** · runtime tests pending (browser).

### Entry point
- **Route:** `/projects/new` → `src/app/(app)/projects/new/page.tsx`
  (server component; renders `<ProjectForm />` inside a card, "Create a project").
- **Launcher button:** `src/app/(app)/projects/page.tsx` → "New project" `<Link href="/projects/new">`.

### Form
- **File:** `src/components/project-form.tsx` (`"use client"`).
- **Fields:** `name` (input, `required`), `description` (textarea), `status`
  (select: planning | active | on_hold | completed), `startDate` (type=date),
  `dueDate` (type=date).
- **State handling:** `useActionState(action, {})`; `action` = `createProject` (create
  mode) or `updateProject.bind(null, project.id)` (edit mode) — one component serves both.
- **Submit button:** `disabled={pending}`, label flips to "Creating…" while pending.

### Validation
- **File:** schema is inline in the action — no separate `src/lib/schemas` module exists.
- **Schema (`projectSchema`, Zod):**
  - `name`: `trim().min(1)` ("A project name is required.") `.max(120)`
  - `description`: `trim().max(2000)`
  - `status`: `z.enum(["planning","active","on_hold","completed"])`
  - `startDate` / `dueDate`: regex `^\d{4}-\d{2}-\d{2}$` or empty string
  - `.refine(start <= due when both set)` → "Due date must be after the start date." (on `dueDate`)
- **Browser vs server:** browser enforces only `required` on name + `type="date"` format.
  All real validation is server-side via Zod in the action.

### Server Action
- **File / function:** `src/app/actions/projects.ts` → `createProject(_state, formData)`.
- **Chain:** form POST → `useActionState` → `parseProject(formData)` (`safeParse`) →
  `currentUser()` → Supabase INSERT → `revalidatePath` → `redirect`.

### Authentication
- **Method:** `currentUser()` → `createClient()` (`src/lib/supabase/server.ts`,
  `@supabase/ssr`) → `supabase.auth.getUser()`.
- **If user is missing:** `redirect("/login")` — no insert is reached.
- **Session retention:** cookie-based via server client; `src/proxy.ts` middleware
  refreshes tokens and calls `getClaims()`.

### Database Operation
- **Table:** `public.projects`.
- **Insert fields:** `owner_id: user.id` (**server-derived; the client never sends it**),
  `name`, `description`, `status`, `start_date`/`due_date` (empty string → `null`).

### Authorization / RLS
- **Migration:** `supabase/migrations/202608140001_create_projects.sql`.
- **Policy:** `"Users can create their own projects"` →
  `for insert to authenticated with check ((select auth.uid()) = owner_id)`.
- **Connection to the action:** the action writes `owner_id = user.id` where `user` comes
  from `auth.getUser()`; RLS re-verifies `auth.uid() = owner_id` at the database.
  A forged request cannot set a different owner — `with check` rejects it.
- `anon` is revoked on the table (migration `202608140004`), so only authenticated
  tokens can reach the INSERT.

### Success Path
INSERT succeeds → `revalidatePath("/projects")` → `redirect("/projects/{id}")` →
detail page (`src/app/(app)/projects/[id]/page.tsx`). Unknown id → `notFound()`.

### Failure Path
- Zod field errors → `useActionState` state → rendered under the inputs
  (`aria-invalid`, `role="alert"` for form-level errors).
- Supabase error → `{ error: "Unable to create the project. Please try again." }`
  shown in a rose alert box.
- Unauthenticated → `redirect("/login")`.

### Findings (backlog candidates — NOT fixed)
- 🟡 **Double-submit:** button is `disabled={pending}` and there is no idempotency key
  at the action level. Rapid clicks in the same render frame could theoretically create
  duplicate projects. **Needs browser proof before it becomes a confirmed issue.**
- 🟡 **Browser-side validation is minimal** (`required` only); empty-title UX uses the
  native tooltip, not the styled field error. Acceptable — the server is authoritative.
- 🟡 **No rate limiting / no extra CSRF hardening** on the mutation action beyond Next's
  built-in protections (deferred per docs).

### Runtime test matrix (browser, pending — cannot run from CLI)

| Case | Expected | Actual | Console | Network | UI | PASS/FAIL |
| --- | --- | --- | --- | --- | --- | --- |
| Normal project | 1 row, redirect to detail | | | | | |
| Empty title | Zod field error under name | | | | | |
| Spaces-only title | Zod field error (trim) | | | | | |
| 121+ char title | Zod field error (max 120) | | | | | |
| Start date > due date | Zod refine error on due date | | | | | |
| No optional fields | created with nulls / empty description | | | | | |
| Rapid double-click submit | 1 row (PASS) or 2–3 (🟡 confirmed) | | | | | |
| DB/server failure | rose alert "Unable to create the project…" | | | | | |

### Verdict (Audit #1)
- ✅ **Structurally PASS — no refactor justified.** Layered defense in depth:
  protected route → server action auth → server-derived `owner_id` → authenticated
  role → RLS. Client never controls `owner_id`; `with check` rejects forgeries.
- ✅ Validation order: browser convenience → action → Zod runtime → DB.
- ✅ Failure paths: field errors (`aria-invalid`), server/db alert, unauth redirect, `notFound()`.
- 🔴 **None confirmed.**
- 🟡 **P1 — runtime coverage missing** for valid/invalid/status/date/unauthenticated/db-failure
  branches (potential test target).
- 🟡 **P2 — double-submit race unverified.** `disabled={pending}` is normal UI protection.
  Wording: "Rapid pre-pending double-submit race requires runtime verification."
  If browser test reproduces 1 row → **close the item; do NOT add idempotency without evidence**.
- 🟡 **P3 — database errors may expose implementation details** (e.g. RLS policy text).
  Verify user-facing copy; candidate only until runtime-tested.
- 🟢 **Schema separation deferred** until a real reuse case appears (API route, client import,
  tests, second feature). One action file today does not justify a `schemas/` dir.
---

## Audit #2 — Update Project Flow

Status: static trace complete · **no fixes applied** · runtime tests pending (browser).

### Entry point
- Project detail page (`src/app/(app)/projects/[id]/page.tsx`) → "Edit" `<Link href="/projects/{id}/edit">`.
- Route `/projects/{id}/edit` → `src/app/(app)/projects/[id]/edit/page.tsx` (server component).

### Load existing project
- The edit page calls `supabase.from("projects").select("id, name, description, status, start_date, due_date").eq("id", id).maybeSingle()`.
- **It relies on RLS for ownership** (no explicit `owner_id` filter): a user who doesn't own
  the project gets zero rows → `notFound()` → 404. Correct use of RLS as the filter.
- Initial values flow into `<ProjectForm project={project} />`.

### Form & ID source
- Same `ProjectForm` as create; `action = project ? updateProject.bind(null, project.id) : createProject`.
- **Project ID comes from the URL param** inside the server component → bound into the action
  server-side. The browser cannot change `owner_id` (no such field) and can only alter the
  URL-derived `id`, not manufacture a different bound value.

### updateProject action
- **Function:** `src/app/actions/projects.ts` → `updateProject(id, _state, formData)`.
- Chain: form POST → `useActionState` → `parseProject(formData)` (same Zod `projectSchema`) →
  `currentUser()` → `.update(...)` → `revalidatePath` → `redirect`.
- **Ownership verification:** update query is scoped with **both** `.eq("id", id)` **and**
  `.eq("owner_id", user.id)`; `user` is the authenticated `getUser()` result.

### Database Operation
- `public.projects` UPDATE: `name, description, status, start_date|due_date, updated_at`.
- **`owner_id` is NOT in the update payload — ownership is immutable on update.**
- **RLS on UPDATE:** `"Users can update their own projects"` →
  `using (auth.uid() = owner_id) with check (auth.uid() = owner_id)` (migration `202608140001`).

### Cross-account test (Account B submits Account A's project id)
- B's `getUser()` returns B's id; `.eq("owner_id", B.id)` matches nothing →
  UPDATE affects 0 rows → no error, no change to A's row.
- Even if a crafted payload bypassed the action, RLS `using` rejects the row → 0 rows.
- Result: **DB deny, not UI hiding** — both layers independently enforce.

### Authentication & failure paths
- `currentUser()` → `redirect("/login")` if no session (same as create).
- `projectSchema` re-validates all fields; field errors still render; generic DB error →
  `{ error: "Unable to update the project. Please try again." }`.
- Project doesn't exist? Edit page → `notFound()` (404); a stale tab submitting an already
  deleted project → 0 rows updated, generic error, redirect to detail.

### Success path
- UPDATE → `revalidatePath("/projects")` + `revalidatePath("/projects/{id}")` → `redirect("/projects/{id}")`.

### Answers to your 10 questions
1. ID source: URL param → server-managed bind into the action.
2. Browser alter ID? Can alter the URL param, but the server re-scopes `.eq("owner_id", user.id)`
   and RLS re-checks; no way to reach another owner's row.
3. `updateProject` verifies ownership: yes — `.eq("id", id)` + `.eq("owner_id", user.id)` + RLS.
4. Scoped with both id and owner_id: yes (both clauses present).
5. RLS on UPDATE: `using (auth.uid() = owner_id)` + `with check (auth.uid() = owner_id)`.
6. B submits A's id: 0 rows updated, no data touched.
7. Project doesn't exist: `notFound()` 404 on load; stale submit → 0 rows + generic message.
8. owner_id preserved on update: yes — not in the payload, and `with check` blocks reassignment.
9. Validation failure: field errors, no DB call.
10. After success: `revalidatePath` both routes + redirect to detail.

### Findings (backlog candidates)
- ✅ **No critical / structural issue found.** Update mirrors create's defense-in-depth
  (scoped update query + RLS + immutable ownership).
- 🟡 Reuses P1 (runtime tests) and P2 (double-submit) from Audit #1 — same parse path.
- 🟡 Edit page ownership is RLS-only (no explicit owner filter); acceptable and idiomatic,
  but the 404 relies entirely on the select policy existing.
- 🟡 No optimistic concurrency / version column; two simultaneous edits are last-write-wins.
  Candidate only if a real lost-update scenario is observed.

### Runtime test matrix (browser, pending)
| Case | Expected | Actual | Console | Network | UI | PASS/FAIL |
| --- | --- | --- | --- | --- | --- | --- |
| Edit name/status/dates | row updates, redirect to detail | | | | | |
| Empty title | field error, no DB write | | | | | |
| Start > due | field error on due date | | | | | |
| B submits A's project id | 0 rows updated, generic error | | | | |
| Rapid double-click save | 1 row changed (PASS) | | | | |
### Verdict (Audit #2)
- ✅ **Structurally PASS — no refactor justified.**
  Create establishes trusted ownership; update preserves and re-verifies it.
- 🔴 **No confirmed critical issues.**
- 🟡 **P1 — automated mutation/validation coverage missing.** (same as Audit #1)
- 🟡 **P2 — rapid-submit behavior still requires runtime verification.**
- 🟡 **P3 — mutation/database errors need UX review.**
- 🟡 **P4 — last-write-wins concurrency is documented; no action unless a real
  collaboration/lost-update requirement emerges.** No versioning/ETag work now.
- 🟢 **Architectural observation — edit-page authorization relies on RLS for row
  visibility.** Valid; not a defect. RLS is the DB authorization boundary; an extra
  `owner_id = user.id` on reads is optional clarity, not required.
---

## Audit #3 — Delete Project Flow

Status: static trace complete · **no fixes applied** · runtime tests pending (browser).

### Entry point
- **UI:** `DeleteProjectDialog` rendered on the project detail page
  (`src/app/(app)/projects/[id]/page.tsx`) — "Delete" button beside Edit / Board.
- **Component:** `src/components/delete-project-dialog.tsx` (`"use client"`, Base UI `AlertDialog`).

### Confirmation step
- Yes — a modal `AlertDialog`: Title "Delete {projectName}?", Description warns
  "This action cannot be undone. All tasks in this project will also be deleted.",
  with Cancel + "Delete project". Destructive = double-step (trigger → confirm).

### Pending disable (double-execution guard)
- Confirm button is `DestructiveSubmitButton` (`src/components/destructive-submit-button.tsx`)
  → `useFormStatus().pending` → `disabled={pending}` + "Deleting…" label.
- Two-step dialog + disabled-while-pending = strong accidental-duplicate protection at the UI.

### Project ID source & forgery
- `projectId` is a prop from the detail page, derived from the URL param.
- Form posts `form action={deleteProject.bind(null, projectId)}`.
- A forged ID can be submitted, but the action re-scopes by owner (below) + RLS backs it.

### deleteProject action
- **Function:** `src/app/actions/projects.ts` → `deleteProject(id)`.
- **Auth:** calls `currentUser()` → `supabase.auth.getUser()`; missing session →
  `redirect("/login")` (no DELETE issued).
- **Query:** `supabase.from("projects").delete().eq("id", id).eq("owner_id", user.id)`
  → follows the **same `.eq("id", id)` + `.eq("owner_id", user.id)` convention as update.**
- **RLS on DELETE:** `"Users can delete their own projects"` →
  `using ((select auth.uid()) = owner_id)` (migration `202608140001`).

### Cross-account (Account B sends Account A's project id)
- B's `.eq("owner_id", B.id)` matches nothing → **0 rows, no deletion**, no effect on A's row.
- Even a crafted payload bypassing the action → RLS `using` rejects → 0 rows.
- Result: **DB deny, not UI hiding.**

### Project doesn't exist / already deleted
- DELETE with non-matching id/owner → 0 rows, **no error** → `redirect("/projects")`.
- Idempotent: no exception, clean redirect. Stale-tab deletes are harmless.
### Child-tasks question (the key one)
- **FK:** `tasks.project_id uuid not null references public.projects(id) on delete cascade`
  (migration `202608140002_create_tasks.sql`).
- Delete a project with 30 tasks → **PostgreSQL deletes the tasks automatically in the same
  transaction.** The app never loops over tasks; no orphaned tasks.
- Why DB-enforced > JS loop: the DB owns referential integrity; cascade is atomic and prevents
  orphans even when rows are removed outside the UI. (interview-worthy answer)

### Other child records
- **None.** Schema has only `projects` and `tasks` — no activity/history/attachments/log tables
  reference projects. (Confirmed across all 4 migrations).

### Success path
- DELETE ok → `revalidatePath("/projects")` → `redirect("/projects")`.

### Failure path (🟡 finding)
- `if (error) redirect(\`/projects/${id}?error=delete\`)` → back to detail with `?error=delete`.
- **But the detail page's `searchParams` (q/status/priority/due/sort/page) never reads an
  `error` param and never renders it → the failure is SILENT.** User returns with no feedback.
  This is a P3 error-UX gap, not a security/correctness defect.

### Double execution
- Two-step dialog + `disabled={pending}` guard; even a duplicate call is a no-op (0 rows =
  naturally idempotent destructive delete). No idempotency key needed.

### Answers to your 15 questions
1. Initiated: "Delete" button on project detail → `DeleteProjectDialog`.
2. Confirmation: yes — modal AlertDialog with explicit irreversible-cascade warning.
3. Disable while pending: yes (`useFormStatus` → `disabled`, "Deleting…").
4. Project ID: URL param → detail page → dialog prop → `deleteProject.bind(null, id)`.
5. Forged ID: possible to submit; defended by owner scoping + DELETE RLS.
6. Auth: yes — `currentUser()` → `getUser()` → `redirect("/login")` if none.
7. Both id + owner_id: yes (`.eq("id", id).eq("owner_id", user.id)`).
8. DELETE RLS: `using (auth.uid() = owner_id)`.
9. B sends A's id: 0 rows, no deletion.
10. Project missing: 0 rows, no error, redirect to list.
11. Tasks: DB `on delete cascade`, atomic, no orphans.
12. Other children: none in schema.
13. Success: `revalidatePath("/projects")` → redirect `/projects`.
14. Delete fails: back to detail with `?error=delete` — **but the detail page never renders
    that error (silent)** → P3.
15. Double execution: dialog + pending-disable + 0-row idempotency → safe.

### Findings (backlog candidates)
- ✅ **Structurally PASS.** Consistent defense in depth: auth → owner-scoped delete →
  RLS `using`. Natural idempotency + atomic DB cascade.
- 🟡 **Delete-failure UX is silent** (`?error=delete` never rendered on the detail page).
  Candidate for P3 error-UX review (e.g. a "couldn't delete" notice). No refactor yet.
- 🟡 P1/P2 (test coverage + rapid-submit) carry over.

### Runtime test matrix (browser, pending)
| Case | Expected | Actual | Console | Network | UI | PASS/FAIL |
| --- | --- | --- | --- | --- | --- | --- |
| Delete project with tasks | project + tasks gone (cascade) | | | | | |
| Cancel in dialog | nothing deleted | | | | | |
| Rapid double-click confirm | 1 deletion (PASS) | | | | | |
| B deletes A's project id | 0 rows, A's data intact | | | | | |
| Stale-tab delete (already gone) | 0 rows, redirect to list | | | | |
---

## Audit #4 — Project Read / Ownership

Status: static trace complete · **no fixes applied** · runtime tests pending (browser).
Two read paths audited separately: A. Projects list, B. Project detail.

## A. Projects list (`/projects`)

### Query & filtering
- **File:** `src/app/(app)/projects/page.tsx` (server component).
- **Query:** `supabase.from("projects").select("id, name, description, status, due_date", { count: "exact" })`.
- **Ownership:** the list query does **not** add `.eq("owner_id", user.id)` — it relies entirely
  on `projects` RLS (select policy `auth.uid() = owner_id`). Valid: the server component is
  authenticated and RLS is the row-visibility boundary.
- **Search:** `query.or(\`name.ilike.%${q}%, description.ilike.%${q}%\`)` — DB-side ILIKE.
- **Status filter:** value whitelisted against `["planning","active","on_hold","completed"]` —
  an invalid status is silently dropped (→ `""`, no filter). Not trusted directly.
- **Sort:** fixed server-side `ORDER BY created_at DESC` (no user-controlled sort on the
  projects list; the task list has sort options).
- **Pagination:** DB-side via `.range((page-1)*pageSize, page*pageSize-1)` with `pageSize = 20`
  + `count: "exact"`. Not fetch-all-then-slice-in-JS. ✅
- **Total count:** from the same `count: "exact"` query — **filters and count match** (same
  query), no filtered-rows/total-rows mismatch. ✅

### Query-param validation & safety
- `q`: trimmed, empty dropped; used in ILIKE.
- `status`: whitelist; `page`: `Math.max(1, Number(search.page) || 1)`.
- Malformed `page` ("abc") → 1; `page=0` / `-5` → 1. No crash.
- Requested page beyond last: `page = Math.min(requestedPage, ceil(total/pageSize))` clamps.
  No 404, no blank page.
- **`%`/`_` in search:** passed raw into ILIKE → act as wildcards (`q="%"` matches every
  project). Not SQL-injection (Supabase parameterizes), but **wildcard semantics leak**. 🟡 minor.
- **Error vs empty:** query error → rose alert "We couldn't load your projects." with retry link
  (NOT silently empty) ✅; zero rows → no-styled empty branch.
### Empty state
- 0 projects → `projects?.length ? <section>...` falls through with no styled empty/CTA card
  (just page header + filters). Contrast: `ProjectTasks` has a rich empty state.
  🟢/🟡 minor polish, not a defect.

### N+1 / data exposure
- List renders `id, name, description, status, due_date` only; no nested task counts → no N+1.
- All rendering is server-side; no sensitive data leaks to client.

## B. Project detail read (`/projects/{id}`)

1. **ID origin:** URL path param `[id]` (Next dynamic segment).
2. **ID validated?:** no UUID format check before querying — a malformed/non-UUID string is
   passed to `.eq("id", ...)`; Supabase returns no row/errors (idempotent 404), but no local
   pre-validation. 🟡 minor (no crash).
3. **Query owner column:** `supabase.from("projects").select(...).eq("id", id).maybeSingle()` —
   **`.eq("id", id)` only**, ownership enforced by **RLS** (same convention as edit page).
   Documented observation (Audit #2 🟢).
4. **RLS on SELECT:** policy `auth.uid() = owner_id` (migration 0001).
5. **B requests A's id:** select returns 0 rows under RLS → `maybeSingle()` null → `notFound()`
   → **404**. DB-deny, not UI hiding.
6. **Nonexistent id:** same 0-row path → 404.
7. **Not-found vs DB failure:** `notFound()` (404) covers "no row". A fetch *error* would also
   land on `maybeSingle()` null → 404 (distinct DB-error state not surfaced on this page; relies
   on app-level `error.tsx`). The list page distinguishes error vs empty; the detail page does
   not surface a separate DB-error state. 🟡 note.
8. **Project's tasks:** `ProjectTasks` component (`src/components/project-tasks.tsx`, server
   component) inside the detail page; queries `tasks` with `select(...).eq("project_id", projectId)`
   + its own filter/sort/pagination (pageSize 25) + `count: "exact"`.
9. **Task RLS:** tasks hardened (migration 0004): `owner_id = auth.uid() AND parent project owned
   by auth.uid()` — independently protects task reads regardless of query shape.
10. **Cross-project/user tasks:** the query filters `project_id` only; RLS enforces ownership.
    Because RLS requires the parent project be owned by the caller, foreign-project tasks cannot
    be read. ✅
11. **N+1?:** tasks fetched in one query with count (no per-task queries). No N+1.
12. **Sequential vs parallel:** project SELECT and task SELECT are two separate awaited queries
    in sequence — could `Promise.all` for a small page-latency win. 🟢 perf-only.
13. **Sensitive data to client:** server components only; task quick-fields/dialogs are separate
    client components receiving only IDs/values they need. No broad leak.
14. **Loading/empty/error:** `loading.tsx` skeletons exist (detail + list); `ProjectTasks` has
    error/empty states; detail-page DB-error distinct gap is #7.
15. **Refresh/direct nav:** server components re-run the query server-side; RLS re-applied;
    proxy refreshes session. No hydration gap.
### Findings (backlog candidates)
- ✅ **Structurally healthy.** DB-side filtering & pagination; count matches filters; RLS
  guards the entire boundary; consistent 404 on unauthorized reads; no N+1; good empty/error
  states on tasks.
- 🟡 **Search wildcards:** `%`/`_` in ILIKE are taken literally as wildcards (a `%` matches all).
  No SQL injection (parameterized), but a correctness/UX edge. Options: escape or validate.
- 🟡 **Detail-page DB-error vs 404 is conflated:** DB failure on detail read surfaces as 404
  (relies on app `error.tsx`), while the list distinguishes an explicit error. A clearer
  "couldn't load project" state is a UX-polish candidate (P3).
- 🟡 **No pre-query UUID validation** on the id: reliable 404 but a malformed id hits the DB.
- 🟢 Minor: project detail project+task reads are sequential (could `Promise.all`); list page
  has no dedicated empty-state card.

### Verdict (Audit #4)
- ✅ **Structurally PASS — no refactor justified.** Reads use DB-side filter/sort/pagination and
  the total count is scoped to the same filters. RLS is the ownership boundary across list &
  detail; 404s on missing/foreign ids. This completes the Projects CRUD boundary
  (Create ✅ · Read ✅ · Update ✅ · Delete ✅), structurally healthy.
- 🟡/🟢 minor candidates above (search-wildcards, detail-error-vs-404, uuid validation) are
  log-and-return items; none block portfolio readiness or require a refactor now.
- **Next:** Task Create/Update/Delete (Audit #5) — the Projects subsystem is closed.
---

## Audit #5 — Task Create / Update / Delete (incl. Kanban `updateTaskField`)

Status: static trace complete · **no fixes applied** · runtime tests pending (browser).

Two ownership relationships to protect: User → Project → Task.

### Create Task

- **Entry:** project detail → "New task" → `/projects/{id}/tasks/new` (server component) →
  `<TaskForm projectId={id} />` (client).
- **`project_id` source:** URL param `{id}` → passed as prop → bound server-side via
  `createTask.bind(null, projectId)`. Not a free-form client field.
- **Does the client send `owner_id`?** No — the form has no `owner_id` input; only
  `projectId` is bound from the URL.
- **`requireOwnedProject()` before insert?** Yes — `requireOwnedProject(projectId)` calls
  `currentUser()` (auth) and `supabase.from("projects").select("id").eq("id", projectId)
  .eq("owner_id", user.id).maybeSingle()`; if no owned project → `notFound()` (404) BEFORE any
  insert. ✅
- **Server sets `owner_id`?** Yes — `insert({ project_id: projectId, owner_id: user.id, ... })`.
  `user.id` is the authenticated id; never client-supplied. ✅
- **B submits A's project id:** `requireOwnedProject` returns no owned project → `notFound()`
  → no insert. Even if that check were bypassed, RLS blocks (below). ✅
- **Task INSERT RLS (migration `202608140004`):** `"Users can create tasks in their own
  projects"` → `with check (auth.uid() = owner_id AND exists (parent project owned by auth.uid()))`.
  The insert is rejected unless the caller owns the task AND its parent project. ✅ Two-relationship
  enforcement at the DB.
- **Validation (`taskSchema`):** `title` trim.min(1)/max(200); `description` trim.max(2000);
  `status` enum `["todo","in_progress","done"]`; `priority` enum `["low","medium","high","urgent"]`;
  `dueDate` regex `YYYY-MM-DD` or empty. Date allowed to be past by design (overdue is a feature).

### Update Task

- **ID source:** `updateTask.bind(null, projectId, taskId)` — both from URL params.
- **Scoping:** query `.eq("id", taskId).eq("project_id", projectId).eq("owner_id", user.id)`.
  ✅ Scoped to the authenticated owner (after `requireOwnedProject(projectId)` already ran).
- **Can `project_id` or `owner_id` be reassigned?** No — the UPDATE payload is only
  `title/description/status/priority/due_date/updated_at`. Neither FK/owner is writable. ✅
- **RLS on UPDATE:** `"Users can update tasks in their own projects"` →
  `using owner AND parent-owned` + `with check owner AND parent-owned`. Both relationships
  required on read AND write. ✅
- **Stale/nonexistent task id:** scoped query affects 0 rows → generic error, redirect back to
  project (no crash).
- **Validation errors surface:** `useActionState` state → field errors under inputs with
  `aria-invalid` (same pattern as project form). ✅

### `updateTaskField` / Kanban (special attention)

- **Allowed fields:** action signature `(projectId, taskId, field, value)`; **`field` is
  whitelisted** to exactly `"status" | "priority"`; anything else returns `{ error }`. ✅
- **Value validated:** hardcoded allowed arrays (`status`: todo/in_progress/done; `priority`:
  low/medium/high/urgent); invalid → `{ error: "Invalid value." }` with no DB write. ✅
- **Auth rechecked:** calls `requireOwnedProject(projectId)` (auth + owned parent) before the
  UPDATE, even though drag started from an authorized page → **yes, re-authorized server-side**. ✅
- **Optimistic UI:** `TaskQuickFields.change` and `KanbanBoard.onDragEnd` both use
  `startTransition` + optimistically update local state. ✅
- **Rollback on failure:** both revert local state to the previous value on `result?.error`
  and show an error toast. ✅
- **Forged request updating a non-UI field?** The field whitelist + enum value validation +
  `requireOwnedProject` + RLS all block it. No hidden permissiveness. ✅
- **Kanban guard:** drop must target a valid column and a different status; otherwise no-op.
  Drag uses `PointerSensor` (distance 6) + `KeyboardSensor` (a11y). ✅
- **Board read path** (`board/page.tsx`): `Promise.all` (parallel) for project + tasks;
  `notFound()` if project unowned/unfound; explicit task-fetch error state. Note: this page
  uses **parallel** reads, unlike the detail page's sequential project+task reads (Audit #4 🟢).
### Delete Task

- **Confirmation:** yes — `DeleteTaskDialog` (Base UI `AlertDialog`), trigger inside each task
  (`ProjectTasks`) / the dialog; Title "Delete {taskTitle}?" with irreversible warning.
- **Pending/double-click:** confirm button is `DestructiveSubmitButton` → `useFormStatus().
  pending` → `disabled`, "Deleting…". Two-step dialog + pending-guard. ✅
- **Owner-scoped query:** `deleteTask(projectId, taskId)` → after `requireOwnedProject`, does
  `.delete().eq("id", taskId).eq("project_id", projectId).eq("owner_id", user.id)`. ✅
- **RLS:** `"Users can delete tasks in their own projects"` → `using owner AND parent-owned`.
  ✅
- **Missing task:** 0 rows, no error → redirect back to project. Naturally idempotent.
- **Failure UX:** `redirect("/projects/{projectId}?error=task-delete")` — same silent-error
  pattern as project delete (detail page doesn't render `?error=task-delete`). P3 candidate.

### Hardened task RLS — complete story (migration `202608140004`)
- Every task policy requires **BOTH**: `(select auth.uid()) = owner_id` **AND** a sub-select
  that the parent `public.projects` row is owned by `auth.uid()`.
- Applied to select/insert/update/delete (update also has `with check`, so it holds on write too).
- `anon` revoked on `projects` and `tasks` (grants to `authenticated` only).
- **Net:** the audit's target story holds exactly:
  task mutation → authenticated user → owned parent project verified → task query scoped to
  user → RLS verifies task owner → RLS verifies parent-project owner. ✅ Stronger than
  `owner_id`-only.
- Update/delete task also `.eq("project_id", projectId)` explicitly — application intent is
  clear in addition to RLS.

### Findings (backlog candidates)
- ✅ **Structurally healthy — matches the hardened two-relationship model end to end.** No
  weaker `updateTaskField` fast-path: field whitelist + enum validation + re-auth + optimistic
  UI with rollback. No task form is more permissive than another.
- 🔴 **No confirmed defects.**
- 🟡 **Delete-failure UX silent** (`?error=task-delete` / `?error=delete` not rendered on the
  detail page) — carries over from Audit #3 P3 error-UX gap.
- 🟡 **`updateTaskField` produces no validation-error UI** — it returns `{ error }` and the
  client shows a generic "couldn't update" toast; field-level reasons are lost (acceptable for
  quick fields, worth a UX note).
- 🟡 P1 (no mutation/RLS automated tests) + P2 (rapid-submit runtime) persist.
- 🟢 Tasks list (`ProjectTasks`) reads are sequential while Board uses `Promise.all` — minor
  consistency/perf observation (already noted in Audit #4).

### Verdict (Audit #5)
- ✅ **Structurally PASS — no refactor justified.** Task mutation preserves the two-relationship
  ownership boundary end to end, and the fast inline/Kanban path is NOT more permissive than the
  full form (whitelisted field + value + re-auth + optimistic UI with rollback).
- 🔴 No confirmed critical issues.
- 🟡/🟢 candidates recorded (error-UX consistency, toast-only quick-field errors, missing
  automated tests).
- **Core data model (Projects + Tasks) is now structurally audited.** Desired next: Authentication
  (Audit #6) → Search/Filter/Pagination polish → runtime UX/a11y/testing.
---

## Audit #6 — Authentication

Status: static trace complete · **no fixes applied** · runtime tests pending (browser).
Files: `src/app/actions/auth.ts`, `src/components/auth-form.tsx`, `src/app/(auth)/login|register/page.tsx`,
`src/app/auth/confirm/route.ts`, `src/lib/supabase/server.ts|proxy.ts`, `src/proxy.ts`, `src/app/(app)/layout.tsx`.

### Flows

#### Register
- Fields: name (register only), email, password. `noValidate` → browser native validation disabled;
  **all real validation is server-side Zod** (`signUpSchema`): name trim 2–80, email `z.email`+trim,
  password ≥ 8. No confirm-password field.
- Existing email: `data.user?.identities?.length === 0` → "An account already exists…" (good); but
  Supabase may also return a raw error.message (e.g. "User already registered") which is **passed
  through as-is** → 🟡 raw provider messages surfaced.
- Confirmation required (provider setting): no session → green `role=status` message
  "Check your email to confirm your account, then sign in." ✅
- Submit: `disabled={pending}` + "Creating account…" ✅. Rapid submit → same double-submit race as
  other forms (P2 runtime; auth rate-limits also damp it).
- Raw Supabase messages exposed via `error.message` (rate-limit/technical text). 🟡

#### Login
- `signInSchema` (email+password) → field errors; wrong password → generic
  **"Invalid email or password."** ✅ does not reveal whether an account exists (good practice).
- `remember` checkbox (default on) → `createClient({ sessionOnly: !rememberMe })`; sets
  `flowboard-remember` cookie (httpOnly, sameSite=lax, maxAge 400d or session-only).
- Redirect target: **hardcoded `/dashboard`** — no user-supplied `next` param → **no open redirect**
  from the app. ✅
- Already-authenticated user visiting `/login`/`/register`: **not redirected** (forms still render;
  signing in overwrites session). 🟢 minor.
- Pending state: `disabled={pending}` + "Signing in…" ✅.

#### Logout
- `signOut()`: `supabase.auth.signOut()` (revokes session at provider) → delete `flowboard-remember`
  → redirect `/login`. ✅ Cookie cleared server-side.
- Protected route after logout: `(app)` layout `getUser()` → null → redirect `/login`. ✅
- Browser-back after logout: layout re-runs `getUser()` on nav → redirect; no stale auth content.
  ⚠️ runtime QA to confirm (bfcache behavior).

#### Session persistence
- Cookies written by server `createClient` (`@supabase/ssr`) `setAll` in actions; Server Components'
  cookie writes are guarded (try/catch) → `src/proxy.ts` middleware refreshes via `getClaims()`
  on matched routes (matcher excludes static).
- Expired token → `getClaims()` refresh (JWT freshness); refresh failure → no new cookies → next
  `getUser()` fails → redirect `/login`. Layout + every action independently call `getUser()` —
  **middleware is NOT treated as the only security mechanism.** ✅
- RLS remains the final data boundary regardless of route guarding. ✅ (architecture:
  proxy/session guard → server auth check → action authorization → RLS)

#### Email confirmation
- `GET /auth/confirm?code=...` → `exchangeCodeForSession(code)` → success: redirect `/dashboard`.
- Failure/missing/expired code: redirect `/login?error=Unable to confirm your email…` —
  **🟡 FINDING: the `/login` page never reads the `error` param, so the message is silently
  dropped.** Old/expired links and missing params show a plain login form with no explanation.
- No explicit "confirm succeeded" landing state (redirect straight to dashboard; acceptable).

#### Rate limiting / abuse (recorded, no action now)
- Provider (Supabase) throttles auth endpoints: signup email send, token refresh, etc.
  (we observed `over_email_send_rate_limit` 429 in the baseline).
- Application mutations (project/task/AI) have **no app-level throttling** — recorded; provider
  auth throttling may be adequate for a portfolio app. No custom Redis rate limiting.

#### Password reset
- **Not present** (no forgot-password / recovery callback / reset routes).
- 🟢 **Product-completeness consideration**, not a bug. High value for a public portfolio app.
### Security questions (1–10)
1. **Auth vs authorization separated?** Yes — Supabase Auth owns identity/session; authorization is
   enforced per-action (`getUser()` + owner-scoped queries) and per-row (RLS).
2. **Secrets client-side?** No service-role key anywhere; only publishable key in `NEXT_PUBLIC_`.
3. **Trusts verified claims?** Yes — `getUser()` in layout + all actions (network-verified); proxy
   `getClaims()` only for refresh speed. No client-state trust.
4. **Redirect manipulation?** No user-controlled redirect target; all redirects are hardcoded
   (`/dashboard`, `/login`). Low-severity note: signup `emailRedirectTo` derives host from the
   `Origin` header (falls back to localhost) — a hardened deployment would pin a trusted base URL.
5. **Error info leakage?** Login hides account existence ✓; register passes through raw Supabase
   `error.message` (may expose technical/rate-limit text) 🟡.
6. **Protected actions independently authenticated?** Yes — every mutation calls `currentUser()` /
   `requireOwnedProject()` → `getUser()` → redirect `/login` if none.
7. **Auth'd user on `/login`/`/register`?** Forms render (no redirect). Not a security issue; minor UX.
8. **Logout invalidates session?** `signOut()` + cookie delete + `(app)` guard re-check → yes.
   (Local Supabase sign-out; runtime QA confirms refresh-token revoke.)
9. **Session expires mid-op?** Action `getUser()` → null → redirect `/login`; no partial writes
   reach RLS-guarded tables with an invalid token. (Runtime QA: toggle expiry, mid-op refresh.)
10. **RLS the final boundary?** Yes — RLS + revoked anon on both tables; all read paths re-scope.

### UX / accessibility details
- Loading + disabled submit ✅; keyboard submit (native form + Enter) ✅; labels `htmlFor`/`id` ✅;
  autocomplete (`email`, `current-password`, `new-password`, `name`) ✅; password show/hide
  (`Eye`/`EyeOff`, aria-label) ✅; `aria-invalid` + `aria-describedby` field errors ✅;
  `role=status` confirmation and `role=alert` errors ✅; autofill/autofocus ✅.
- 🟡 **No focus management after error** — after a failed submit the first invalid field is not
  focused; keyboard/screen-reader users must hunt for the error.
- 🟡 **Confirm-failure message dropped** (login page ignores `?error=`).
- Mobile layout: single-column, centered, max-w-md — fine at 320px.
- No stray `console.log` in auth; only `console.error` in app `error.tsx` (expected).

---

### ✅ Verified
- Generic login error (no account existence leak); hardcoded redirect target (no open redirect).
- Session persistence + refresh via proxy + independent `getUser()` in every guard.
- All protected server actions independently authenticated; RLS is the final boundary.
- No secrets client-side; cookie-based SSR auth; submit disabled/pending; password show-hide;
  correct autocomplete attrs; confirmation message flows; logout clears session.

### 🔴 Critical
- **No confirmed critical issues.**

### 🟡 Professional Polish
- P3: `auth/confirm` failure `?error=` is silently dropped by `/login` (never rendered).
- P3: register passes through raw Supabase `error.message` (technical text; account-existence on
  "User already registered" — acceptable on a *register* page, but raw copy is unpolished).
- A11y: no focus moved to first invalid field after error.
- P2: rapid-submit / double-submit runtime check still pending (all forms).

### 🟢 Optional / Product Completeness
- **Password reset/recovery not implemented** — logged as product-completeness, not a bug.
- Auth'd users visiting `/login`/`/register` aren't redirected away (could add, minor).
- Signup `emailRedirectTo` host from `Origin` header — could pin a trusted base URL.
- No confirm-password field on register (a UX choice; some apps prefer it).

### ⚠️ Runtime QA required
- Browser-back after logout must not reveal stale authenticated content.
- Reload mid-session; expired-token refresh; logout in a second tab.
- Email confirmation happy + expired/invalid link + missing params.
- Wrong password / invalid email / missing fields / blank form; rapid double-submit.
- Mobile 320px forms; screen-reader tab order after validation errors.

### Verdict (Audit #6)
- ✅ **Structurally PASS — no refactor justified.** Authentication (who you are) and authorization
  (what you may do) are cleanly separated; verified-claims-only session handling; no open redirect;
  no account-existence leak on login; logout invalidates; hardening is consistent.
- 🟡/🟢 candidates above are real polish items for the later backlog (confirm-error messaging,
  register error copy, a11y focus, password reset) — no code changes now.
- **Core model (Projects + Tasks) is structurally audited; Authentication is structurally audited.**
  Next per plan: Search/Filter/Pagination + error/loading UX (Audit #7), then stop static-auditing
  and build the polished backlog for implementation.
---

## Audit #7 — Search / Filter / Pagination + Error/Loading UX

Status: static trace complete · **no fixes applied** · runtime QA pending (browser).

## Part A — Search / Filter / Pagination

### Projects list (`/projects`)
- search trimmed; empty dropped; invalid `status` whitelist-dropped; `page` = `Math.max(1,
  Number(page)||1)`. Malformed page → 1; page beyond last clamped (`Math.min(requestedPage,
  ceil(total/pageSize))`). DB-side `.range()` + `count:"exact"`. **Filters and count from the
  SAME query** → no total/rows mismatch. ✅
- **`%` / `_` wildcard behavior:** ILIKE treats them as wildcards. A search of `%` returns
  everything; `_` matches single chars. SQL is parameterized (no injection), but **literal
  search for `%`/`_` is not what a typical user means.** Decision needed: accept wildcard search
  as documented behavior, or escape `%`/`_` for literal search. 🟡 (correctness/UX).

### ProjectTasks (project task list)
- Same pattern: whitelist status/priority/due/sort; `page` clamp; DB-side range (25) + exact
  count; filters+count same query. sort fixed orders; priority uses generated `priority_rank`
  column (indexed). ✅
- `due` week bound via `weekEnd()` (Sun based); overdue = past & not done; none = null. ✅
- Filters reset page: `ListFilters.navigate()` deletes `page` when changing q/status/filter,
  and the 300ms search debounce removes `q`/`page`. ✅
- Query params preserved when changing filters via `URLSearchParams` from current params. ✅
- Pagination component: `Link`-based prev/next with `aria-disabled`, "Showing X–Y of Z",
  current page, prev/next; `href="#"` for disabled (non-ideal a11y — could use `aria-current`
  and a non-"#" disabled) 🟢/🟡.
- Mobile: filters stack vertically (flex-col), horizontal pagination row — usable at small
  widths. ✅
- Expensive/repeated reads: searches run on each keystroke after debounce (fine); no memo; but
  each is a single DB query with count — acceptable. Dashboard/calendar fetch ALL rows (no
  limit) for in-memory stats → 🟢 note if the dataset grows.
## Part B — Loading / Empty / Error / Success / Pending state inventory

| Route | Loading | Empty | Error | Success/other |
| --- | --- | --- | --- | --- |
| `/` | — (redirect) | — | — | redirects to /dashboard |
| `/login` `/register` | submit pending ("Signing in…" / "Creating account…") | n/a | field errors + `role=alert`; confirm-fail `?error=` **not rendered** 🟡 | `role=status` confirmation message |
| `/auth/confirm` | — (redirect route) | n/a | on failure redirects `/login?error=` (**dropped** 🟡) | success redirects /dashboard |
| `/dashboard` | skeleton (`loading.tsx`) | project/activity empty cards | explicit error callout ✅ | stats + charts |
| `/projects` | skeleton (6 cards) | **no empty-state card** 🟢 | rose error + retry ✅ | pagination row |
| `/projects/new` | — (no async) | n/a | field errors | — |
| `/projects/[id]` | skeleton | tasks empty via ProjectTasks | detail DB-error conflated to 404 🟡; ProjectTasks error+empty ✅ | edits/dialog/board links |
| `/projects/[id]/edit` | — (fast server comp) | n/a | field errors; missing → notFound ✅ | redirect on save |
| `/projects/[id]/tasks/new` `/tasks/[taskId]` | — | n/a | field errors; missing → notFound ✅ | redirect on save |
| `/projects/[id]/board` | skeleton | board empty drop-zones ✅ | explicit tasks error ✅ | drag status updates |
| `/calendar` | skeleton | clear-agenda empty state ✅ | explicit error ✅ | grouped overdue/14d/later/done |
| `(app)` error boundary | — | — | `error.tsx` client "Something went wrong" + Try again | — |
| `(app)` not-found | — | — | friendly 404 + back link ✅ | — |

- **Silent-error family (consolidate into ONE backlog theme):** project delete `?error=delete`,
  task delete `?error=task-delete`, auth confirm `?error=…` — none rendered by destination page.
  Theme: **centralize/standardize mutation + redirect error feedback.** 🟡 P3.
- **State separation (already present):** user error = Zod field messages; expected app error =
  friendly calls (delete/confirm); missing/unauthorized = `notFound()`; unexpected/DB failure =
  `error.tsx` boundary + retry. Good fit with the user/expected/missing/unexpected taxonomy. ✅

### Findings summary (statuses)
- ✅ **Verified:** DB-side pagination everywhere; count matches filters; page clamping; filters
  reset page; params preserved; skeletons on list/detail/dashboard/calendar/board; explicit
  error/empty states; notFound() vs error boundary separation; parallel `Promise.all` on
  dashboard/board/calendar.
- 🔴 **None confirmed.**
- 🟡 **Worth polishing:** (1) `%`/`_` search wildcards — decide literal vs wildcard; (2) silent
  redirect-error family → one centralized error-feedback theme; (3) dashboard/calendar load ALL
  rows (no limit) for in-memory stats → add limits sooner rather than later; (4) `Pagination`
  disabled links use `href="#"` (a11y: `aria-disabled` + no-op or `aria-current`); (5) `/projects`
  empty-state card missing.
- 🟢 **Optional:** dashboard fetch-all (document); `#` hrefs; per-route retry where only a generic
  error boundary exists.
- ⚠️ **Runtime verification needed:** skeleton fidelity (does each match the eventual layout?);
  pagination at 320px; focus order after validation errors; board during drag; calendar on
  mobile; actual error-text rendering for the three silent-error paths.

### Verdict (Audit #7)
- ✅ **Structurally PASS.** Search/filter/pagination is DB-side, count-accurate, param-safe, and
  preserves filters; loading/empty/error states are intentionally present across routes and the
  error taxonomy is already respected.
- 🟡/🟢 candidates above are the polish backlog material. **No code changed.**
- **This closes the static-audit phase** (7 audits: Projects CRUD, Task CRUD+Kanban, Auth,
  Search/Pagination/UX). Next: assemble the consolidated implementation backlog and begin editing.

### Consolidated backlog themes (all 7 audits)
1. Centralize/standardize mutation + redirect error feedback (delete-project, delete-task, auth
   confirm).
2. Auth polish: register raw-error copy + confirm-failure messaging + focus first invalid field.
3. Test coverage for critical CRUD/auth/search + two-account RLS regression (P1).
4. Search `%`/`_` wildcard behavior — decide literal vs wildcard, then implement.
5. A11y/focus: focus first invalid field, pagination `href="#"` / `aria-current`.
6. Runtime double-submit verification (P2) browser pass.
7. Mobile/runtime QA sweep (console, network, views at 320–1024+).
8. Optional product completeness: password reset, dashboard/calendar limits, empty-state card on
   `/projects`, Promise.all on detail, skeleton fidelity.
