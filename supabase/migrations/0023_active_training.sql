-- ============================================================================
-- dogsanook-app · Active training flag
-- Mark which dogs are currently in a training program with the teacher, so the
-- admin can see/manage active dogs easily.
-- ============================================================================

alter table public.dogs add column if not exists active_training boolean not null default false;
