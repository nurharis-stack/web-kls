const Store = (() => {
  const cfg = () => window.APP_CONFIG || {};
  const base = () => String(cfg().SUPABASE_URL || '').replace(/\/+$/, '');
  const key = () => String(cfg().SUPABASE_ANON_KEY || '');
  const table = () => cfg().SUPABASE_TABLE || 'elfzwolf_store';
  const rowId = () => cfg().SUPABASE_ROW_ID || 'kelas-xi-elfzwolf';

  const headers = (extra) => Object.assign({
    apikey: key(),
    Authorization: 'Bearer ' + key(),
    'Content-Type': 'application/json'
  }, extra || {});

  const save = async (state) => {
    if (!base() || !key()) return { ok: false, reason: 'not-configured' };
    const url = base() + '/rest/v1/' + encodeURIComponent(table()) + '?on_conflict=id';
    const body = JSON.stringify([{ id: rowId(), data: state, updated_at: new Date().toISOString() }]);
    const res = await fetch(url, { method: 'POST', headers: headers({ Prefer: 'resolution=merge-duplicates,return=minimal' }), body });
    if (!res.ok) throw new Error('Gagal menyimpan ke server (' + res.status + ')');
    return { ok: true };
  };

  const load = async () => {
    if (!base() || !key()) return { ok: false, reason: 'not-configured' };
    const url = base() + '/rest/v1/' + encodeURIComponent(table()) + '?select=data,updated_at&id=eq.' + encodeURIComponent(rowId()) + '&limit=1';
    const res = await fetch(url, { headers: headers() });
    if (!res.ok) throw new Error('Gagal memuat dari server (' + res.status + ')');
    const rows = await res.json();
    if (!rows || !rows.length || !rows[0].data) return { ok: true, empty: true };
    return { ok: true, data: rows[0].data, updatedAt: rows[0].updated_at };
  };

  return {
    get enabled() { return !!(base() && key()); },
    get cfg() { return cfg(); },
    save,
    load
  };
})();
