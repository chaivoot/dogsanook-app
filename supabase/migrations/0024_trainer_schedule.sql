-- ============================================================================
-- dogsanook-app · Trainer schedule & bookings (multi-trainer, Google-synced)
--
-- Trainers are staff profiles (role teacher/admin). Each can connect their
-- Google Calendar (two-way: the app reads their events to avoid clashes and
-- writes an event when a session is booked here). Bookings are managed by
-- admin/staff. Built multi-trainer from day one.
-- ============================================================================

-- Per-trainer booking config + Google Calendar connection.
-- One row per staff member who takes bookings.
create table if not exists public.trainer_settings (
  profile_id            uuid primary key references public.profiles (id) on delete cascade,
  bookable              boolean not null default true,
  slot_minutes          int not null default 60,          -- default session length
  -- Google Calendar OAuth (per trainer; two-way sync)
  google_refresh_token  text,
  google_calendar_id    text not null default 'primary',
  google_email          text,
  google_connected_at   timestamptz,
  created_at            timestamptz not null default now()
);

-- Recurring weekly working hours (optional; used to suggest open slots).
-- Minutes-from-midnight in Asia/Bangkok local time. Thailand has no DST.
create table if not exists public.trainer_availability (
  id          uuid primary key default gen_random_uuid(),
  trainer_id  uuid not null references public.profiles (id) on delete cascade,
  weekday     smallint not null check (weekday between 0 and 6), -- 0=Sun … 6=Sat
  start_min   smallint not null check (start_min between 0 and 1440),
  end_min     smallint not null check (end_min between 0 and 1440),
  created_at  timestamptz not null default now(),
  check (end_min > start_min)
);
create index if not exists trainer_availability_trainer_idx
  on public.trainer_availability (trainer_id);

-- Bookings = scheduled training sessions (admin/staff managed).
create table if not exists public.bookings (
  id              uuid primary key default gen_random_uuid(),
  trainer_id      uuid not null references public.profiles (id) on delete cascade,
  dog_id          uuid references public.dogs (id) on delete set null,
  starts_at       timestamptz not null,
  ends_at         timestamptz not null,
  status          text not null default 'scheduled', -- scheduled | completed | cancelled | no_show
  title           text,     -- optional label override (else derived from dog name)
  note            text,
  location        text,
  google_event_id text,     -- set once mirrored to the trainer's Google Calendar
  created_by      uuid references public.profiles (id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists bookings_trainer_time_idx on public.bookings (trainer_id, starts_at);
create index if not exists bookings_dog_idx on public.bookings (dog_id);

-- Access is via the service role in application code (authorization enforced
-- there), matching the rest of the app. RLS on with no policies = deny-by-default
-- for anon/auth clients.
alter table public.trainer_settings enable row level security;
alter table public.trainer_availability enable row level security;
alter table public.bookings enable row level security;
