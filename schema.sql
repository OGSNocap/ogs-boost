-- OGS BOOST — Schéma Supabase (PostgreSQL)
-- À exécuter dans Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise text not null,
  performed_at date not null default current_date,
  sets jsonb not null default '[]'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  constraint sets_must_be_array check (jsonb_typeof(sets) = 'array')
);

create index if not exists workout_logs_user_date_idx
  on public.workout_logs(user_id, performed_at desc);
create index if not exists workout_logs_user_exercise_idx
  on public.workout_logs(user_id, exercise);

alter table public.workout_logs enable row level security;

drop policy if exists "Users can read their own workouts" on public.workout_logs;
create policy "Users can read their own workouts"
  on public.workout_logs for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own workouts" on public.workout_logs;
create policy "Users can insert their own workouts"
  on public.workout_logs for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own workouts" on public.workout_logs;
create policy "Users can update their own workouts"
  on public.workout_logs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own workouts" on public.workout_logs;
create policy "Users can delete their own workouts"
  on public.workout_logs for delete
  using (auth.uid() = user_id);

-- Important : ne jamais exposer la clé service_role dans le navigateur.
