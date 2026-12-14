-- ELFZWOLF: tabel sinkron sederhana (mode saat ini, 1 baris JSON).
-- Jalankan di Supabase SQL Editor.
-- Catatan: policy di bawah ini terbuka untuk anon key (cocok untuk mode kelas sederhana).
-- Untuk keamanan penuh (login/role/RLS ketat), pakai migrasi skema terstruktur.

create table if not exists public.elfzwolf_store (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.elfzwolf_store enable row level security;

drop policy if exists "elfzwolf_store_select" on public.elfzwolf_store;
create policy "elfzwolf_store_select" on public.elfzwolf_store
  for select using (true);

drop policy if exists "elfzwolf_store_insert" on public.elfzwolf_store;
create policy "elfzwolf_store_insert" on public.elfzwolf_store
  for insert with check (true);

drop policy if exists "elfzwolf_store_update" on public.elfzwolf_store;
create policy "elfzwolf_store_update" on public.elfzwolf_store
  for update using (true) with check (true);
