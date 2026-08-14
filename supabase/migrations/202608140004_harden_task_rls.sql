-- A task must belong to the same authenticated user as its parent project.
-- This prevents cross-tenant task links even when callers bypass the UI.
drop policy if exists "Users can view their own tasks" on public.tasks;
drop policy if exists "Users can create their own tasks" on public.tasks;
drop policy if exists "Users can update their own tasks" on public.tasks;
drop policy if exists "Users can delete their own tasks" on public.tasks;

create policy "Users can view tasks in their own projects"
on public.tasks
for select
to authenticated
using (
  (select auth.uid()) = owner_id
  and exists (
    select 1
    from public.projects
    where projects.id = tasks.project_id
      and projects.owner_id = (select auth.uid())
  )
);

create policy "Users can create tasks in their own projects"
on public.tasks
for insert
to authenticated
with check (
  (select auth.uid()) = owner_id
  and exists (
    select 1
    from public.projects
    where projects.id = tasks.project_id
      and projects.owner_id = (select auth.uid())
  )
);

create policy "Users can update tasks in their own projects"
on public.tasks
for update
to authenticated
using (
  (select auth.uid()) = owner_id
  and exists (
    select 1
    from public.projects
    where projects.id = tasks.project_id
      and projects.owner_id = (select auth.uid())
  )
)
with check (
  (select auth.uid()) = owner_id
  and exists (
    select 1
    from public.projects
    where projects.id = tasks.project_id
      and projects.owner_id = (select auth.uid())
  )
);

create policy "Users can delete tasks in their own projects"
on public.tasks
for delete
to authenticated
using (
  (select auth.uid()) = owner_id
  and exists (
    select 1
    from public.projects
    where projects.id = tasks.project_id
      and projects.owner_id = (select auth.uid())
  )
);

-- RLS policies are the only access path for browser clients.
revoke all on table public.projects, public.tasks from anon;
