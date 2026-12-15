const Store = (() => {
  const cfg = () => window.APP_CONFIG || {};
  const base = () => String(cfg().SUPABASE_URL || '').replace(/\/+$/, '');
  const key = () => String(cfg().SUPABASE_ANON_KEY || '');
  const table = () => cfg().SUPABASE_TABLE || 'elfzwolf_store';
  const rowId = () => cfg().SUPABASE_ROW_ID || 'kelas-xi-elfzwolf';
  let status = 'unknown';

  const headers = (extra) => Object.assign({
    apikey: key(),
    Authorization: 'Bearer ' + key(),
    'Content-Type': 'application/json'
  }, extra || {});

  const fetchWithTimeout = (url, opts, ms = 10000) => {
    if (typeof AbortController === 'undefined') return fetch(url, opts);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(timer));
  };

  const parseErr = async (res) => {
    let msg = '';
    try { const j = await res.json(); msg = j.message || j.hint || j.code || ''; } catch (e) { msg = ''; }
    return { status: res.status, message: msg };
  };

  const save = async (state) => {
    if (!base() || !key()) { status = 'not-configured'; return { ok: false, reason: 'not-configured' }; }
    const url = base() + '/rest/v1/' + encodeURIComponent(table()) + '?on_conflict=id&select=updated_at';
    const clean = Object.assign({}, state, { session: null });
    const body = JSON.stringify([{ id: rowId(), data: clean, updated_at: new Date().toISOString() }]);
    let res;
    try {
      res = await fetchWithTimeout(url, { method: 'POST', headers: headers({ Prefer: 'resolution=merge-duplicates,return=representation' }), body }, 15000);
    } catch (e) {
      status = 'error';
      throw e;
    }
    if (!res.ok) {
      const e = await parseErr(res);
      const err = new Error(e.message || ('Gagal menyimpan ke server (' + res.status + ')'));
      err.status = e.status; err.reason = e.status === 404 ? 'table-missing' : 'remote-error';
      status = err.reason === 'table-missing' ? 'table-missing' : 'error';
      throw err;
    }
    status = 'connected';
    let updatedAt = null;
    try { const rows = await res.json(); if (rows && rows[0]) updatedAt = rows[0].updated_at || null; } catch (e) { updatedAt = null; }
    return { ok: true, updatedAt };
  };

  const load = async () => {
    if (!base() || !key()) { status = 'not-configured'; return { ok: false, reason: 'not-configured' }; }
    const url = base() + '/rest/v1/' + encodeURIComponent(table()) + '?select=data,updated_at&id=eq.' + encodeURIComponent(rowId()) + '&limit=1';
    let res;
    try {
      res = await fetchWithTimeout(url, { headers: headers() }, 8000);
    } catch (e) {
      status = 'error';
      throw e;
    }
    if (!res.ok) {
      const e = await parseErr(res);
      const err = new Error(e.message || ('Gagal memuat dari server (' + res.status + ')'));
      err.status = e.status; err.reason = e.status === 404 ? 'table-missing' : 'remote-error';
      status = err.reason === 'table-missing' ? 'table-missing' : 'error';
      throw err;
    }
    status = 'connected';
    const rows = await res.json();
    if (!rows || !rows.length || !rows[0].data) return { ok: true, empty: true };
    return { ok: true, data: rows[0].data, updatedAt: rows[0].updated_at };
  };

  return {
    get enabled() { return !!(base() && key()); },
    get status() { return (base() && key()) ? status : 'not-configured'; },
    get cfg() { return cfg(); },
    save,
    load
  };
})();
window.Store = Store;
