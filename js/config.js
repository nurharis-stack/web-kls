/* Konfigurasi Supabase pusat (kunci publishable/anon aman untuk frontend).
   Override lokal opsional: localStorage key elfzwolf_remote_cfg.
*/
(() => {
  const base = {
    SUPABASE_URL: 'https://wdjfcixpukekanqnrrsl.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_nBxzT1Pq-zhIQ08airgWjA_EDTEwze_',
    SUPABASE_TABLE: 'elfzwolf_store',
    SUPABASE_ROW_ID: 'kelas-xi-elfzwolf'
  };
  let ov = {};
  try { ov = JSON.parse(localStorage.getItem('elfzwolf_remote_cfg') || '{}') || {}; } catch (e) { ov = {}; }
  const clean = {};
  Object.keys(base).forEach((k) => {
    const v = ov[k] && String(ov[k]).trim();
    // jangan timpa config pusat yang sudah diisi
    if (v && !String(base[k] || '').trim()) clean[k] = v;
  });
  window.APP_CONFIG = Object.assign({}, base, clean);
})();
