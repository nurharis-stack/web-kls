/* ================= ELFZWOLF — Núcleo de la aplicación ================= */
const App = (() => {
  const ROUTES = {
    beranda: { label: 'Beranda', icon: 'home', section: 'Menu', render: 'dashboard', roles: ['siswa', 'guru', 'admin'], mobile: true },
    pengumuman: { label: 'Pengumuman', icon: 'megaphone', section: 'Menu', render: 'announcements', roles: ['siswa', 'guru', 'admin'], mobile: true },
    forum: { label: 'Forum Diskusi', icon: 'chat', section: 'Menu', render: 'forum', roles: ['siswa', 'guru', 'admin'], mobile: true },
    chat: { label: 'Chat', icon: 'comment', section: 'Menu', render: 'chat', roles: ['siswa', 'guru', 'admin'], mobile: true },
    galeri: { label: 'Galeri Kelas', icon: 'gallery', section: 'Menu', render: 'gallery', roles: ['siswa', 'guru', 'admin'] },
    polling: { label: 'Polling & Voting', icon: 'poll', section: 'Menu', render: 'polls', roles: ['siswa', 'guru', 'admin'] },
    kelas: { label: 'Tentang Kelas', icon: 'book', section: 'Kelas', render: 'about', roles: ['siswa', 'guru', 'admin'] },
    siswa: { label: 'Daftar Siswa', icon: 'users', section: 'Kelas', render: 'students', roles: ['siswa', 'guru', 'admin'] },
    peringkat: { label: 'Peringkat & Badge', icon: 'trophy', section: 'Kelas', render: 'leaderboard', roles: ['siswa', 'guru', 'admin'] },
    tantangan: { label: 'Tantangan & Game', icon: 'game', section: 'Kelas', render: 'games', roles: ['siswa', 'guru', 'admin'] },
    saran: { label: 'Kotak Saran', icon: 'mail', section: 'Lainnya', render: 'suggestions', roles: ['siswa', 'guru', 'admin'] },
    integrasi: { label: 'Integrasi & AI', icon: 'sparkles', section: 'Lainnya', render: 'integrations', roles: ['siswa', 'guru', 'admin'] },
    bantuan: { label: 'Bantuan & FAQ', icon: 'help', section: 'Lainnya', render: 'help', roles: ['siswa', 'guru', 'admin'] },
    admin: { label: 'Panel Admin', icon: 'shield', section: 'Admin', render: 'admin', roles: ['admin'] },
    profil: { label: 'Profil Saya', icon: 'user', section: 'Akun', render: 'profile', roles: ['siswa', 'guru', 'admin'] },
    pengaturan: { label: 'Pengaturan', icon: 'settings', section: 'Akun', render: 'settings', roles: ['siswa', 'guru', 'admin'] }
  };

  let current = 'beranda';
  let deferredPrompt = null;
  let idleTimer = null;
  const user = () => DB.user();
  const initialsRoute = (r) => (ROUTES[r] ? ROUTES[r].label : 'Beranda');

  const go = (route) => {
    if (location.hash === '#/' + route) onRoute();
    else location.hash = '#/' + route;
  };

  const parseRoute = () => {
    const h = location.hash.replace(/^#\/?/, '');
    const [key, ...rest] = h.split('/');
    return { key: key || 'beranda', param: rest.join('/') };
  };

  /* ---------- Tema ---------- */
  const getTheme = () => localStorage.getItem('elfzwolf_theme') || 'light';
  const setTheme = (t) => {
    localStorage.setItem('elfzwolf_theme', t);
    Util.applyTheme(t);
    document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
      b.innerHTML = Util.icon(t === 'dark' ? 'sun' : 'moon', 20);
      b.setAttribute('aria-label', t === 'dark' ? 'Mode terang' : 'Mode gelap');
    });
  };
  const toggleTheme = () => setTheme(getTheme() === 'dark' ? 'light' : 'dark');

  /* ---------- Auth ---------- */
  const renderAuth = () => {
    const st = DB.get();
    document.getElementById('app').innerHTML = Views.auth ? Views.auth(st) : '<p style="padding:2rem">Memuat…</p>';
    if (Views.authBind) Views.authBind(document.getElementById('app'));
    if (location.hash && location.hash !== '#/masuk') history.replaceState(null, '', location.pathname + '#/masuk');
  };

  const afterLogin = () => {
    const { key } = parseRoute();
    renderShell();
    if (ROUTES[key] && ROUTES[key].roles.includes(user().role)) onRoute();
    else go('beranda');
  };

  /* ---------- Shell ---------- */
  const navLink = (key) => {
    const r = ROUTES[key];
    return `<a class="nav-link" href="#/${key}" data-nav="${key}">${Util.icon(r.icon, 20)}<span>${r.label}</span>${
      key === 'chat' ? '<span class="nav-count" data-chat-count></span>' : ''
    }</a>`;
  };

  const buildSidebar = () => {
    const u = user();
    const sections = ['Menu', 'Kelas', 'Lainnya'];
    if (u.role === 'admin') sections.push('Admin');
    sections.push('Akun');
    let html = `<div class="brand"><img src="imagenes/logo.svg" alt="Logo ELFZWOLF"><div><div class="brand-name">ELFZWOLF</div><div class="brand-sub">Kelas XI · SMA N 1 Pemalang</div></div></div>`;
    sections.forEach((sec) => {
      const keys = Object.keys(ROUTES).filter((k) => ROUTES[k].section === sec && ROUTES[k].roles.includes(u.role));
      if (!keys.length) return;
      html += `<div class="nav-section">${sec}</div>`;
      keys.forEach((k) => { html += navLink(k); });
    });
    html += `<div class="sidebar-foot">
      <div class="mini-user" data-go="profil">${Util.avatar(u, 38, u.online)}
        <div style="min-width:0"><div class="u-name">${Util.esc(u.name)}</div><div class="u-role">${Util.esc(u.jabatan || u.role)}</div></div>
      </div>
      <button class="nav-link" data-logout style="margin-top:4px">${Util.icon('logout', 20)}<span>Keluar</span></button>
    </div>`;
    return html;
  };

  const buildMobileNav = () => {
    const u = user();
    const keys = Object.keys(ROUTES).filter((k) => ROUTES[k].mobile && ROUTES[k].roles.includes(u.role));
    return keys.map((k) => `<a href="#/${k}" data-nav="${k}">${Util.icon(ROUTES[k].icon, 22)}<span>${ROUTES[k].label}</span></a>`).join('');
  };

  const renderShell = () => {
    const u = user();
    Util.applyTheme(getTheme());
    document.getElementById('app').innerHTML = `
      <div class="shell">
        <aside class="sidebar" id="sidebar">${buildSidebar()}</aside>
        <div class="mobile-overlay" id="mover"></div>
        <div class="main">
          <header class="topbar">
            <button class="icon-btn tb-menu" data-menu aria-label="Buka menu">${Util.icon('menu', 22)}</button>
            <div class="tb-search">
              ${Util.icon('search', 18)}
              <input type="search" id="global-search" placeholder="Cari pengumuman, siswa, forum…" autocomplete="off" aria-label="Pencarian global">
              <div class="search-panel hidden" id="search-panel"></div>
            </div>
            <div class="tb-actions">
              <span class="tb-chip tb-hide-sm"><span class="dot-online"></span> ${DB.get().users.filter((x) => x.online).length} online</span>
              <button class="icon-btn" data-theme-toggle aria-label="Ubah tema">${Util.icon(getTheme() === 'dark' ? 'sun' : 'moon', 20)}</button>
              <div style="position:relative">
                <button class="icon-btn" data-notif aria-label="Notifikasi">${Util.icon('bell', 20)}<span class="dot" data-notif-dot></span></button>
                <div class="notif-panel hidden" id="notif-panel"></div>
              </div>
              <button class="icon-btn tb-hide-sm" data-bellaria-hidden="true" data-myprofile aria-label="Profil" style="overflow:hidden;padding:0">${Util.avatar(u, 40, false)}</button>
            </div>
          </header>
          <div class="content" id="view"></div>
          <footer class="foot">© <span id="foot-year"></span> XI ELFZWOLF · SMA N 1 Pemalang — Dibuat dengan semangat kebersamaan.</footer>
        </div>
      </div>
      <nav class="mobile-nav">${buildMobileNav()}</nav>`;
    document.getElementById('foot-year').textContent = new Date().getFullYear();
    bindShell();
    updateChatBadge();
  };

  const updateChatBadge = () => {
    document.querySelectorAll('[data-chat-count]').forEach((el) => { el.textContent = ''; el.style.display = 'none'; });
    const dot = document.querySelector('[data-notif-dot]');
    const unread = DB.get().notifications.filter((n) => !n.read).length;
    if (dot) dot.style.display = unread ? 'block' : 'none';
  };

  const bindShell = () => {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('mover');
    const closeMenu = () => { sidebar.classList.remove('open'); overlay.classList.remove('show'); };
    document.querySelector('[data-menu]').addEventListener('click', () => {
      sidebar.classList.toggle('open'); overlay.classList.toggle('show');
    });
    overlay.addEventListener('click', closeMenu);
    sidebar.addEventListener('click', (e) => {
      if (e.target.closest('[data-nav]') || e.target.closest('[data-go]')) closeMenu();
      if (e.target.closest('[data-logout]')) doLogout();
      if (e.target.closest('[data-go]')) go(e.target.closest('[data-go]').dataset.go);
    });
    document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.addEventListener('click', toggleTheme));
    const myProfile = document.querySelector('[data-myprofile]');
    if (myProfile) myProfile.addEventListener('click', () => go('profil'));
    document.querySelector('[data-notif]').addEventListener('click', (e) => { e.stopPropagation(); toggleNotif(); });
    document.querySelector('[data-logo-home]');
    setupSearch();
    document.addEventListener('click', (e) => {
      const panel = document.getElementById('notif-panel');
      if (panel && !panel.classList.contains('hidden') && !e.target.closest('#notif-panel') && !e.target.closest('[data-notif]')) panel.classList.add('hidden');
      const sp = document.getElementById('search-panel');
      if (sp && !sp.classList.contains('hidden') && !e.target.closest('.tb-search')) sp.classList.add('hidden');
    });
  };

  const doLogout = async () => {
    const ok = await Util.confirmDialog('Keluar akun?', 'Kamu akan keluar dari sesi ini dan kembali ke halaman masuk.', false);
    if (!ok) return;
    DB.logout();
    Util.toast('Berhasil keluar. Sampai jumpa!', 'success');
    renderAuth();
  };

  /* ---------- Notificaciones ---------- */
  const toggleNotif = () => {
    const panel = document.getElementById('notif-panel');
    if (!panel.classList.contains('hidden')) { panel.classList.add('hidden'); return; }
    const st = DB.get();
    const mine = st.notifications.filter((n) => !n.userId || n.userId === st.session);
    panel.innerHTML = `<div class="notif-head"><span>Notifikasi</span><button class="btn btn-sm btn-ghost" data-read-all>Tandai dibaca</button></div>
      <div class="notif-scroll">${mine.length ? mine.map((n) => `
        <div class="notif-item ${n.read ? '' : 'unread'}" data-notif-go="${n.link || ''}" data-notif-id="${n.id}">
          <span class="ni-ic">${Util.icon(n.type === 'comment' ? 'comment' : n.type === 'poll' ? 'poll' : n.type === 'megaphone' ? 'megaphone' : 'bell', 18)}</span>
          <div><div class="ni-text">${Util.esc(n.text)}</div><div class="ni-time">${Util.timeAgo(n.ts)}</div></div>
        </div>`).join('') : `<div class="empty" style="padding:30px">${Util.icon('bell', 40)}<h4>Tidak ada notifikasi</h4></div>`}</div>`;
    panel.classList.remove('hidden');
    panel.querySelector('[data-read-all]').addEventListener('click', () => {
      st.notifications.forEach((n) => { n.read = true; }); DB.save(); updateChatBadge(); toggleNotif(); toggleNotif();
    });
    panel.querySelectorAll('[data-notif-id]').forEach((el) => el.addEventListener('click', () => {
      const id = el.dataset.notifId;
      const n = st.notifications.find((x) => x.id === id); if (n) n.read = true; DB.save();
      panel.classList.add('hidden'); updateChatBadge();
      if (el.dataset.notifGo) go(el.dataset.notifGo);
    }));
  };

  /* ---------- Búsqueda global ---------- */
  const buildSearchIndex = () => {
    const st = DB.get();
    const idx = [];
    st.announcements.forEach((a) => idx.push({ t: a.title, s: 'Pengumuman', r: 'pengumuman', i: 'megaphone' }));
    st.posts.forEach((p) => idx.push({ t: p.title, s: 'Forum · ' + p.category, r: 'forum', i: 'chat' }));
    st.users.filter((u) => u.role === 'siswa').forEach((u) => idx.push({ t: u.name, s: 'Siswa · ' + (u.jabatan || ''), r: 'siswa', i: 'user' }));
    st.albums.forEach((a) => idx.push({ t: a.title, s: 'Album · ' + a.category, r: 'galeri', i: 'gallery' }));
    st.polls.forEach((p) => idx.push({ t: p.question, s: 'Polling', r: 'polling', i: 'poll' }));
    st.challenges.forEach((c) => idx.push({ t: c.title, s: 'Tantangan', r: 'tantangan', i: 'game' }));
    return idx;
  };

  const setupSearch = () => {
    const input = document.getElementById('global-search');
    const panel = document.getElementById('search-panel');
    if (!input) return;
    const index = buildSearchIndex();
    const run = () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) { panel.classList.add('hidden'); return; }
      const res = index.filter((x) => (x.t + ' ' + x.s).toLowerCase().includes(q)).slice(0, 8);
      panel.innerHTML = res.length ? res.map((x) => `<div class="search-res" data-sr="${x.r}"><span class="sr-ic">${Util.icon(x.i, 16)}</span><div><div class="sr-t">${Util.esc(x.t)}</div><div class="sr-s">${Util.esc(x.s)}</div></div></div>`).join('')
        : `<div class="empty" style="padding:24px">${Util.icon('search', 34)}<h4>Tidak ditemukan</h4><div class="small">Coba kata lain.</div></div>`;
      panel.classList.remove('hidden');
      panel.querySelectorAll('[data-sr]').forEach((el) => el.addEventListener('click', () => { panel.classList.add('hidden'); input.value = ''; go(el.dataset.sr); }));
    };
    input.addEventListener('input', Util.debounce(run, 160));
    input.addEventListener('focus', run);
  };

  /* ---------- Router ---------- */
  const idleReset = () => {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    if (!DB.user() || localStorage.getItem('elfzwolf_autologout') !== 'on') return;
    idleTimer = setTimeout(() => {
      DB.logout(); renderAuth();
      Util.toast('Sesi berakhir karena tidak aktif selama 30 menit.', 'info', 5000);
    }, 30 * 60 * 1000);
  };

  const onRoute = () => {
    const u = user();
    if (!u) { renderAuth(); return; }
    if (DB.get().maintenance && u.role !== 'admin') {
      current = 'maintenance';
      if (!document.getElementById('view')) renderShell();
      const v = document.getElementById('view');
      v.innerHTML = `<div class="empty" style="min-height:58vh"><span class="stat-ic ic-amber" style="width:64px;height:64px">${Util.icon('lock', 30)}</span><h4 style="font-size:22px;font-weight:800;margin-top:14px">Website sedang dalam perawatan</h4><p class="muted" style="max-width:420px;margin:8px auto 18px">Admin kelas sedang memperbarui data. Silakan kembali lagi nanti.</p><button class="btn btn-primary" data-maint-logout>${Util.icon('logout', 16)} Keluar</button></div>`;
      const lo = v.querySelector('[data-maint-logout]');
      if (lo) lo.addEventListener('click', () => { DB.logout(); renderAuth(); });
      document.querySelectorAll('[data-nav]').forEach((a) => a.classList.remove('active'));
      closeMobileNav();
      return;
    }
    let { key, param } = parseRoute();
    if (!ROUTES[key]) key = 'beranda';
    const route = ROUTES[key];
    if (!route.roles.includes(u.role)) {
      Util.toast('Akses dibatasi untuk peranmu.', 'error');
      key = 'beranda'; param = ''; location.hash = '#/beranda';
    }
    current = key;
    if (window.__viewTimer) { clearInterval(window.__viewTimer); window.__viewTimer = null; }
    document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === key));
    const view = document.getElementById('view');
    if (!view) { renderShell(); }
    const target = document.getElementById('view');
    const fn = Views[route.render];
    if (fn) fn(target, param, key);
    else target.innerHTML = `<div class="empty">${Util.icon('help', 40)}<h4>Halaman belum tersedia</h4></div>`;
    window.scrollTo({ top: 0, behavior: 'auto' });
    closeMobileNav();
    idleReset();
  };

  const closeMobileNav = () => {
    const sb = document.getElementById('sidebar');
    const ov = document.getElementById('mover');
    if (sb) sb.classList.remove('open');
    if (ov) ov.classList.remove('show');
  };

  /* ---------- PWA ---------- */
  const registerSW = () => {
    if (location.protocol !== 'https:') {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
      }
      if ('caches' in window) { caches.keys().then((ks) => ks.forEach((k) => caches.delete(k))).catch(() => {}); }
      return;
    }
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('sw.js').catch(() => {});
  };
  const install = async () => {
    if (!deferredPrompt) { Util.toast('Gunakan menu browser → "Tambahkan ke layar utama" untuk memasang.', 'info', 4200); return; }
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
  };

  /* ---------- Boot ---------- */
  let syncing = false;
  const rerenderPreservingTab = () => {
    const activeTab = document.querySelector('#view [data-tab].active');
    const tabId = activeTab ? activeTab.dataset.tab : '';
    if (DB.user()) {
      renderShell();
      onRoute();
      if (tabId) {
        const btn = document.querySelector(`#view [data-tab="${tabId}"]`);
        if (btn) btn.click();
      }
    } else renderAuth();
  };

  const syncRemote = async (silent = true, rerender = true) => {
    if (!window.Store || !Store.enabled) return { ok: false, reason: 'not-configured' };
    if (syncing) return { ok: false, reason: 'busy' };
    syncing = true;
    try {
      const remote = await Store.load();
      if (!remote || !remote.ok) {
        if (!silent) {
          const reason = (remote && (remote.reason || (remote.error && remote.error.reason))) || '';
          if (reason === 'table-missing') Util.toast('Tabel Supabase belum dibuat. Jalankan supabase/setup-store.sql di SQL Editor.', 'error', 5000);
          else Util.toast('Gagal menyambung ke server. Cek koneksi/policy Supabase.', 'error');
        }
        return remote;
      }

      let res = { ok: true, empty: !!remote.empty, changed: false };
      if (remote.empty || !remote.data) {
        const seeded = await DB.pushRemote();
        if (!seeded.ok) {
          if (!silent) {
            if (seeded.reason === 'table-missing') Util.toast('Tabel Supabase belum dibuat. Jalankan supabase/setup-store.sql di SQL Editor.', 'error', 5000);
            else Util.toast('Gagal mengunggah data awal ke server.', 'error');
          }
          return seeded;
        }
      } else if (DB.hasPending && DB.hasPending() && DB.getRemoteTs && DB.getRemoteTs() && remote.updatedAt === DB.getRemoteTs()) {
        const pushed = await DB.pushRemote();
        if (!pushed.ok) {
          if (!silent) Util.toast('Gagal mengirim perubahan ke server.', 'error');
          return pushed;
        }
      } else {
        res = DB.applyRemote(remote.data, remote.updatedAt);
      }

      if (res.changed && rerender) {
        const active = document.activeElement;
        const typing = active && ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName);
        if (!typing) rerenderPreservingTab();
      }
      if (!silent) Util.toast(res.changed ? 'Data kelas tersinkron dari server.' : (res.empty ? 'Data awal kelas diunggah ke server.' : 'Data sudah mutakhir.'), 'success');
      return res;
    } catch (e) {
      if (!silent) {
        if (e && e.reason === 'table-missing') Util.toast('Tabel Supabase belum dibuat. Jalankan supabase/setup-store.sql di SQL Editor.', 'error', 5000);
        else Util.toast('Gagal menyambung ke server. Cek koneksi/policy Supabase.', 'error');
      }
      return { ok: false, error: e, reason: e && e.reason };
    } finally {
      syncing = false;
    }
  };

  const boot = async () => {
    Util.applyTheme(getTheme());
    if (window.Store && Store.enabled && !DB.hasCached) await syncRemote(true, false);
    const st = DB.get();
    st.stats.visits = (st.stats.visits || 0) + 1; DB.save({ localOnly: true });
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });
    window.addEventListener('hashchange', onRoute);
    ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'].forEach((ev) => window.addEventListener(ev, idleReset, { passive: true }));
    if (DB.user()) { renderShell(); onRoute(); }
    else renderAuth();
    if (window.Store && Store.enabled && DB.hasCached) syncRemote(true, true);
    window.addEventListener('focus', () => syncRemote(true));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (window.Store && Store.enabled && DB.hasPending && DB.hasPending()) DB.pushRemote(); }
      else syncRemote(true);
    });
    window.addEventListener('pagehide', () => { if (window.Store && Store.enabled && DB.hasPending && DB.hasPending()) DB.pushRemote(); });
    setInterval(() => { if (window.Store && Store.enabled && !document.hidden) syncRemote(true); }, 10000);
    registerSW();
  };

  return { boot, go, onRoute, renderAuth, afterLogin, refresh: onRoute, syncRemote, toggleTheme, setTheme, getTheme, install, user, ROUTES, get current() { return current; }, labelOf: initialsRoute };
})();

window.App = App;

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', App.boot);
else App.boot();
