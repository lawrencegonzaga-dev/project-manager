create table public.tasks (
  id uuid primary key default gen_random_uuid(),

  project_id uuid not null
    references public.projects(id)
    on delete cascade,

  owner_id uuid not null
    references auth.users(id)
    on delete cascade
    default auth.uid(),

  title text not null
    check (char_length(title) between 1 and 200),

  description text not null default '',

  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'done')),

  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high', 'urgent')),

  due_date date,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

grant select, insert, update, delete
on public.tasks
to authenticated;

create policy "Users can view their own tasks"
on public.tasks
for select
to authenticated
using ((select auth.uid()) = owner_id);

create policy "Users can create their own tasks"
on public.tasks
for insert
to authenticated
with check ((select auth.uid()) = owner_id);

create policy "Users can update their own tasks"
on public.tasks
for update
to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);

create policy "Users can delete their own tasks"
on public.tasks
for delete
to authenticated
using ((select auth.uid()) = owner_id);
