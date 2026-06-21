create table if not exists public.journal_state_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.journal_state_snapshots enable row level security;

create policy "Users can read their own journal snapshot"
on public.journal_state_snapshots
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert their own journal snapshot"
on public.journal_state_snapshots
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their own journal snapshot"
on public.journal_state_snapshots
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
