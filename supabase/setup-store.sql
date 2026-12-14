-- ELFZWOLF: tabel sinkron sederhana (mode saat ini, 1 baris JSON).
-- Jalankan di Supabase SQL Editor (pastikan editor kosong dulu sebelum tempel).

create table if not exists public.elfzwolf_store (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.elfzwolf_store enable row level security;
grant select, insert, update on public.elfzwolf_store to anon, authenticated;
drop policy if exists elfzwolf_all on public.elfzwolf_store;
create policy elfzwolf_all on public.elfzwolf_store for all to anon, authenticated using (true) with check (true);
