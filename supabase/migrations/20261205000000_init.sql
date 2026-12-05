-- LouiMoves: eerste schema
-- Elke tabel is per gebruiker (user_id = auth.uid()), afgeschermd met RLS.
-- Id's zijn tekst die de app zelf maakt, uniek per gebruiker.

-- Profiel en instellingen
create table if not exists public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  goal       int  not null default 3 check (goal between 1 and 14),
  paused     date[] not null default '{}',          -- weekstarts (maandag) van pauzeweken
  settings   jsonb not null default '{}'::jsonb,    -- accentkleur, rusttijd, scherm aan, herinneringen
  updated_at timestamptz not null default now()
);

-- Bibliotheek: apparaten, dumbbells, oefeningen, cardio
create table if not exists public.library_items (
  user_id   uuid not null references auth.users (id) on delete cascade default auth.uid(),
  id        text not null,
  position  int  not null default 0,
  name      text not null check (length(name) between 1 and 80),
  kind      text not null check (kind in ('apparaat','dumbbell','oefening','cardio')),
  groups    text[] not null default '{}',
  mode      text not null default 'reps' check (mode in ('reps','tijd')),
  note      text not null default '',
  hidden    boolean not null default false,
  rest      int check (rest between 0 and 900),
  top       int not null default 10 check (top between 1 and 50),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Trainingen; items met sets staan als jsonb in de training
-- items: [{ id, lib, note, ss, done, sets: [{ w, r, warm } | { min, km, kcal, spd, inc, lvl }] }]
create table if not exists public.workouts (
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  id         text not null,
  date       date not null,
  tpl        text,
  note       text not null default '',
  start_time text,
  end_time   text,
  garmin     jsonb,
  items      jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists workouts_user_date on public.workouts (user_id, date);

-- Schema's (trainingsschema's)
create table if not exists public.templates (
  user_id   uuid not null references auth.users (id) on delete cascade default auth.uid(),
  id        text not null,
  position  int  not null default 0,
  name      text not null check (length(name) between 1 and 60),
  days      int[] not null default '{}',             -- 0 = maandag
  items     text[] not null default '{}',            -- library_items.id, in volgorde
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Lichaamsmetingen
create table if not exists public.body_measurements (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  date    date not null,
  kg      numeric(5,1),
  waist   numeric(5,1),
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

-- RLS: alleen je eigen rijen
do $$
declare t text;
begin
  foreach t in array array['profiles','library_items','workouts','templates','body_measurements'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "eigen rijen" on public.%I', t);
    execute format('create policy "eigen rijen" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- updated_at bijwerken
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles','library_items','workouts','templates','body_measurements'] loop
    execute format('drop trigger if exists touch on public.%I', t);
    execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;
