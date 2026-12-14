/* Konfigurasi opsional.
   Isi SUPABASE_URL dan SUPABASE_ANON_KEY agar data tersimpan bersama (bisa dipakai semua orang).
   Kosongkan untuk mode lokal (hanya di perangkat ini).
   Panduan: buka halaman Integrasi & AI di dalam web.
*/
window.APP_CONFIG = Object.assign({
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  SUPABASE_TABLE: 'elfzwolf_store',
  SUPABASE_ROW_ID: 'kelas-xi-elfzwolf'
}, (() => { try { return JSON.parse(localStorage.getItem('elfzwolf_remote_cfg') || '{}') || {}; } catch (e) { return {}; } })());
