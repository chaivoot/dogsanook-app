-- ============================================================================
-- dogsanook-app · LINE OA auto-reply (Messaging API + Claude)
--
-- Inbound LINE messages are stored. A per-minute sweep lets Claude answer a
-- customer message that has gone unanswered for N minutes — but only while the
-- AI is switched on AND the current Bangkok time is inside the active window
-- (e.g. 00:00–10:00, when no staff are watching). During business hours the AI
-- stays quiet and staff reply in the LINE OA app as usual.
--
-- Note: LINE does not webhook a human's manual reply, so "unanswered" is judged
-- from the customer side only (last inbound newer than last AI reply). The
-- active-hours window is what keeps the AI from replying over a live human.
-- ============================================================================

-- Single-row settings (id is always 1).
create table if not exists public.line_settings (
  id                int primary key default 1,
  ai_enabled        boolean not null default false,   -- master switch (off until configured)
  active_start_hour int not null default 0,           -- Bangkok hour, inclusive (0–23)
  active_end_hour   int not null default 10,           -- Bangkok hour, exclusive (0–24)
  delay_minutes     int not null default 5,            -- wait this long before the AI answers
  system_prompt     text,                              -- optional persona/context override
  updated_at        timestamptz not null default now(),
  constraint line_settings_singleton check (id = 1)
);
insert into public.line_settings (id) values (1) on conflict (id) do nothing;

-- One row per LINE user who has messaged the OA.
create table if not exists public.line_threads (
  line_user_id   text primary key,
  display_name   text,
  picture_url    text,
  ai_enabled     boolean not null default true,       -- per-customer AI toggle
  last_inbound_at timestamptz,                         -- newest customer message
  last_ai_at      timestamptz,                         -- newest AI reply (or "handled" marker)
  last_text      text,                                 -- preview of the last message
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists line_threads_inbound_idx
  on public.line_threads (last_inbound_at desc);

create table if not exists public.line_messages (
  id           uuid primary key default gen_random_uuid(),
  line_user_id text not null references public.line_threads (line_user_id) on delete cascade,
  role         text not null,                          -- 'user' | 'ai'
  text         text,
  created_at   timestamptz not null default now()
);
create index if not exists line_messages_thread_idx
  on public.line_messages (line_user_id, created_at);

alter table public.line_settings enable row level security;
alter table public.line_threads enable row level security;
alter table public.line_messages enable row level security;
