create table if not exists public.alf_daily_snapshots (
  project_id uuid not null,
  store text not null check (store in ('app_store','google_play')),
  day date not null,
  captured_at timestamptz not null,
  rows jsonb not null check (jsonb_typeof(rows) = 'array'),
  revenue_cat jsonb,
  primary key (project_id, store, day)
);
alter table public.alf_daily_snapshots enable row level security;
revoke all on public.alf_daily_snapshots from public, anon, authenticated;
grant select,insert,update on public.alf_daily_snapshots to service_role;
