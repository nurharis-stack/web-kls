# Supabase setup (ELFZWOLF)

1. Buka Supabase project kamu.
2. Masuk ke **SQL Editor**.
3. Jalankan isi file `supabase/setup-store.sql`.
4. Pastikan tabel `public.elfzwolf_store` sudah ada.

Config frontend sudah diisi di `js/config.js` (publishable/anon key, aman untuk frontend).
Setelah tabel dibuat, web akan menyimpan/memuat data kelas dari Supabase.

Catatan keamanan: mode tabel tunggal ini memakai policy sederhana (cocok untuk sinkron cepat). Untuk login/role/RLS ketat per user, gunakan migrasi skema terstruktur.
