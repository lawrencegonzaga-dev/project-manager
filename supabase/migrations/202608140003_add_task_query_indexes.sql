alter table public.tasks
  add column priority_rank smallint generated always as (
    case priority
      when 'urgent' then 1
      when 'high' then 2
      when 'medium' then 3
      when 'low' then 4
    end
  ) stored;

create index projects_owner_status_created_idx on public.projects (owner_id, status, created_at desc);
create index tasks_owner_project_created_idx on public.tasks (owner_id, project_id, created_at desc);
create index tasks_owner_project_status_priority_idx on public.tasks (owner_id, project_id, status, priority);
create index tasks_owner_project_due_date_idx on public.tasks (owner_id, project_id, due_date);
create index tasks_owner_project_priority_rank_idx on public.tasks (owner_id, project_id, priority_rank, created_at desc);
