-- Align database integrity with the application-level validation rules.
alter table public.projects
  add constraint projects_description_length_check
    check (char_length(description) <= 2000),
  add constraint projects_date_order_check
    check (start_date is null or due_date is null or start_date <= due_date);

alter table public.tasks
  add constraint tasks_description_length_check
    check (char_length(description) <= 2000);