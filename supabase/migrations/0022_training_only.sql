-- ============================================================================
-- dogsanook-app · Training-only dogs
-- A trainer can create a dog whose owner isn't a customer, to log games only.
-- Such a dog hides the health & nutrition tabs and focuses on training.
-- ============================================================================

alter table public.dogs add column if not exists training_only boolean not null default false;
