-- Daily message counter for the coach. No policies on purpose: only the edge function (service role) can touch it.
create table if not exists public.coach_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null,
  n       int  not null default 0,
  primary key (user_id, day)
);
alter table public.coach_usage enable row level security;
