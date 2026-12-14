/* ================= ELFZWOLF — Vistas principales ================= */
const UI = (() => {
  const AN_CATS = {
    umum: { label: 'Umum', color: 'gray' },
    ujian: { label: 'Ujian', color: 'red' },
    kegiatan: { label: 'Kegiatan', color: 'brand' },
    jadwal: { label: 'Perubahan Jadwal', color: 'amber' },
    libur: { label: 'Libur', color: 'green' },
    'wali-kelas': { label: 'Wali Kelas', color: 'sky' },
    'ketua-kelas': { label: 'Ketua Kelas', color: 'brand' }
  };
  const roleLabel = (r) => (r === 'admin' ? 'Administrator' : r === 'guru' ? 'Guru' : 'Siswa');
  const roleColor = (r) => (r === 'admin' ? 'red' : r === 'guru' ? 'sky' : 'brand');
  const catBadge = (c) => {
    const info = AN_CATS[c] || { label: c, color: 'gray' };
    return `<span class="badge badge-${info.color}">${info.label}</span>`;
  };
  const roleBadge = (role) => `<span class="badge badge-${roleColor(role)}">${roleLabel(role)}</span>`;

  const levelInfo = (points) => { const lv = DB.levelOf(points || 0); return { level: lv, name: DB.levelName(lv) }; };

  const badgeChip = (badgeId, small) => {
    const b = DB.get().badges.find((x) => x.id === badgeId);
    if (!b) return '';
    return `<span class="badge badge-${b.color || 'brand'}" title="${Util.esc(b.desc)}">${Util.icon(b.icon, small ? 12 : 13)} ${b.name}</span>`;
  };

  const pageHead = (title, sub = '', actions = '', eyebrow = '') => `
    <div class="page-head">
      <div>${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ''}<h1 class="page-title">${title}</h1>${sub ? `<p class="page-sub">${sub}</p>` : ''}</div>
      ${actions ? `<div class="head-actions">${actions}</div>` : ''}
    </div>`;

  const empty = (iconName, title, desc = '') => `<div class="empty">${Util.icon(iconName, 46)}<h4>${title}</h4>${desc ? `<div class="small">${desc}</div>` : ''}</div>`;

  const stat = (iconName, val, label, cls = 'ic-brand') => `
    <div class="card stat"><span class="stat-ic ${cls}">${Util.icon(iconName, 23)}</span>
      <div><div class="stat-val">${val}</div><div class="stat-label">${label}</div></div></div>`;

  const calendar = (events) => {
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth();
    const firstDow = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const prevDays = new Date(y, m, 0).getDate();
    const todayISO = new Date().toISOString().slice(0, 10);
    const evSet = new Set((events || []).map((e) => e.date));
    const dows = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    let cells = dows.map((d) => `<div class="cdow">${d}</div>`).join('');
    for (let i = firstDow - 1; i >= 0; i--) cells += `<div class="cday other">${prevDays - i}</div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const cls = ['cday', iso === todayISO ? 'today' : '', evSet.has(iso) ? 'has-ev' : ''].filter(Boolean).join(' ');
      cells += `<div class="${cls}">${d}</div>`;
    }
    const total = firstDow + daysInMonth;
    const tail = (7 - (total % 7)) % 7;
    for (let i = 1; i <= tail; i++) cells += `<div class="cday other">${i}</div>`;
    return `<div class="cal">${cells}</div>`;
  };

  const tabBar = (tabs, active) => `<div class="tabs">${tabs.map((t) => `<button class="tab ${t.id === active ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}</div>`;

  const bindTabs = (root, onChange) => {
    const tabs = root.querySelectorAll('[data-tab]');
    tabs.forEach((t) => t.addEventListener('click', () => {
      tabs.forEach((x) => x.classList.remove('active'));
      t.classList.add('active');
      const id = t.dataset.tab;
      root.querySelectorAll('[data-panel]').forEach((p) => p.classList.toggle('hidden', p.dataset.panel !== id));
      if (onChange) onChange(id);
    }));
  };

  return { AN_CATS, roleLabel, roleColor, catBadge, roleBadge, levelInfo, badgeChip, pageHead, empty, stat, calendar, tabBar, bindTabs };
})();

/* ================= AUTENTICACIÓN ================= */
Views.auth = () => {
  const st = DB.get();
  return `
  <div class="auth">
    <div class="auth-visual">
      <div class="auth-brand"><img src="imagenes/logo.svg" alt="Logo ELFZWOLF"> ELFZWOLF</div>
      <div>
        <div class="auth-quote">Satu kelas,<br>seribu cerita.<br><span>Bergabunglah.</span></div>
        <p style="color:rgba(255,255,255,.82);margin-top:14px;max-width:400px">Ruang digital kelas XI ELFZWOLF, SMA N 1 Pemalang. Pengumuman, forum, galeri, dan kebersamaan dalam satu tempat.</p>
        <div class="auth-feats" style="margin-top:22px">
          <span class="af">Pengumuman kelas</span><span class="af">Forum diskusi</span><span class="af">Galeri kegiatan</span><span class="af">Chat & grup mapel</span><span class="af">Polling kelas</span><span class="af">Peringkat & badge</span>
        </div>
      </div>
      <div class="small" style="color:rgba(255,255,255,.7)">© ${new Date().getFullYear()} XI ELFZWOLF · SMA N 1 Pemalang</div>
    </div>
    <div class="auth-panel">
      <div class="auth-card">
        <h2 id="auth-title">Selamat datang kembali</h2>
        <p class="auth-sub" id="auth-sub">Masuk untuk melanjutkan ke ruang kelas digital ELFZWOLF.</p>
        <div class="auth-toggle">
          <button class="active" data-auth-tab="login">Masuk</button>
          <button data-auth-tab="register">Daftar akun</button>
        </div>

        <form class="auth-form" id="login-form" autocomplete="on">
          <div class="field"><label for="lg-user">Nama pengguna / username</label>
            <div class="input-icon">${Util.icon('user', 18)}<input class="input" id="lg-user" type="text" placeholder="mis. haris" required></div></div>
          <div class="field"><label for="lg-pass">Kata sandi</label>
            <div class="input-icon">${Util.icon('lock', 18)}<input class="input" id="lg-pass" type="password" placeholder="••••••••" required></div></div>
          <button class="btn btn-primary btn-block" type="submit">${Util.icon('arrow', 18)} Masuk ke kelas</button>
        </form>

        <form class="auth-form hidden" id="reg-form">
          <div class="field"><label for="rg-name">Nama lengkap</label><input class="input" id="rg-name" type="text" placeholder="Nama lengkap kamu" required></div>
          <div class="field"><label for="rg-user">Username</label><input class="input" id="rg-user" type="text" placeholder="pilih username unik" required></div>
          <div class="field"><label for="rg-pass">Kata sandi</label><input class="input" id="rg-pass" type="password" placeholder="minimal 5 karakter" required></div>
          <p class="small muted">Dengan mendaftar, kamu terdaftar sebagai siswa. Guru dan administrator dibuat oleh admin.</p>
          <button class="btn btn-primary btn-block" type="submit">${Util.icon('check', 18)} Buat akun</button>
        </form>

        <div class="demo-accounts">
          <div class="small strong" style="margin-bottom:6px">Akun demo (klik untuk mengisi)</div>
          <div class="da"><span>${UI.roleBadge('admin')} Administrator</span><button class="btn btn-sm btn-soft" data-demo="admin|admin123"><code>admin</code></button></div>
          <div class="da"><span>${UI.roleBadge('guru')} Wali kelas / guru</span><button class="btn btn-sm btn-soft" data-demo="ratna|guru123"><code>ratna</code></button></div>
          <div class="da"><span>${UI.roleBadge('siswa')} Ketua kelas</span><button class="btn btn-sm btn-soft" data-demo="haris|siswa123"><code>haris</code></button></div>
        </div>
        <p class="small muted" style="margin-top:14px;text-align:center">Lupa kata sandi? Hubungi administrator kelas.</p>
      </div>
    </div>
  </div>`;
};

Views.authBind = (root) => {
  const tabs = root.querySelectorAll('[data-auth-tab]');
  const loginForm = root.querySelector('#login-form');
  const regForm = root.querySelector('#reg-form');
  const title = root.querySelector('#auth-title');
  const sub = root.querySelector('#auth-sub');
  tabs.forEach((t) => t.addEventListener('click', () => {
    tabs.forEach((x) => x.classList.remove('active'));
    t.classList.add('active');
    const isLogin = t.dataset.authTab === 'login';
    loginForm.classList.toggle('hidden', !isLogin);
    regForm.classList.toggle('hidden', isLogin);
    title.textContent = isLogin ? 'Selamat datang kembali' : 'Buat akun baru';
    sub.textContent = isLogin ? 'Masuk untuk melanjutkan ke ruang kelas digital ELFZWOLF.' : 'Daftar sebagai siswa ELFZWOLF dan mulai berpartisipasi.';
  }));
  root.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => {
    const [u, p] = b.dataset.demo.split('|');
    root.querySelector('#lg-user').value = u;
    root.querySelector('#lg-pass').value = p;
    Util.toast('Akun demo terisi. Tekan "Masuk".', 'info');
  }));
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = root.querySelector('#lg-user').value.trim().toLowerCase();
    const pass = root.querySelector('#lg-pass').value;
    const st = DB.get();
    const u = st.users.find((x) => x.username.toLowerCase() === username && x.password === pass);
    if (!u) { Util.toast('Username atau kata sandi salah.', 'error'); return; }
    u.online = true;
    DB.setSession(u.id);
    Util.toast(`Selamat datang, ${u.name.split(' ')[0]}!`, 'success');
    App.afterLogin();
  });
  regForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = root.querySelector('#rg-name').value.trim();
    const username = root.querySelector('#rg-user').value.trim();
    const pass = root.querySelector('#rg-pass').value;
    const st = DB.get();
    if (name.length < 3) { Util.toast('Nama terlalu pendek.', 'error'); return; }
    if (!/^[a-zA-Z0-9._]{3,}$/.test(username)) { Util.toast('Username minimal 3 karakter (huruf/angka).', 'error'); return; }
    if (st.users.some((x) => x.username.toLowerCase() === username.toLowerCase())) { Util.toast('Username sudah dipakai.', 'error'); return; }
    if (pass.length < 5) { Util.toast('Kata sandi minimal 5 karakter.', 'error'); return; }
    const newU = { id: Util.uid('u'), username, password: pass, name, role: 'siswa', jabatan: 'Anggota', nis: '', gender: '-', email: username + '@elfzwolf.sch.id', bio: '', motto: '', points: 0, badges: [], online: true, avatar: null };
    st.users.push(newU);
    DB.setSession(newU.id);
    DB.log(`Mendaftarkan akun baru: ${name}`, newU.id);
    Util.toast(`Akun dibuat. Selamat datang, ${name.split(' ')[0]}!`, 'success');
    App.afterLogin();
  });
};

/* ================= DASHBOARD ================= */
Views.dashboard = (root) => {
  const st = DB.get();
  const u = App.user();
  const ci = st.classInfo;
  const students = st.users.filter((x) => x.role === 'siswa');
  const online = st.users.filter((x) => x.online).length;
  const active = st.announcements.filter((a) => !a.archived && new Date(a.publishAt).getTime() <= Date.now());
  const photos = st.albums.reduce((n, a) => n + a.photos.length, 0);
  const totalPoints = students.reduce((n, s) => n + (s.points || 0), 0);
  const dayName = Util.DAYS[new Date().getDay()];
  const schedule = st.schedule[dayName] || [];
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const parseRange = (t) => {
    const p = t.replace('–', '-').split('-');
    const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + (m || 0); };
    return [toMin(p[0]), toMin(p[1] || p[0])];
  };
  const officers = students.filter((s) => s.jabatan && s.jabatan !== 'Anggota');
  const teachers = st.users.filter((x) => x.role === 'guru');
  const top3 = [...students].sort((a, b) => b.points - a.points).slice(0, 3);
  const upcoming = st.events.filter((e) => e.date >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const latestAn = [...active].sort((a, b) => (b.pinned - a.pinned) || (new Date(b.createdAt) - new Date(a.createdAt))).slice(0, 3);
  const canPost = u.role !== 'siswa' || u.jabatan === 'Ketua Kelas';
  const activePoll = st.polls.filter((p) => !p.closed).slice(-1)[0];

  root.innerHTML = `
    ${UI.pageHead('Dashboard Kelas', 'Ringkasan aktivitas dan informasi penting kelas ELFZWOLF.', '', 'Beranda')}
    <section class="hero" style="margin-bottom:22px">
      <div class="hero-row">
        <img class="hero-logo" src="${ci.logo}" alt="Logo kelas ELFZWOLF">
        <div>
          <span class="badge" style="background:rgba(255,255,255,.18);color:#fff">Kelas ${ci.level} · ${ci.school}</span>
          <h1 style="margin-top:8px">${Util.esc(ci.fullName)}</h1>
          <p>${Util.esc(ci.motto)}</p>
        </div>
      </div>
      <div class="hero-actions">
        <button class="btn btn-white" data-go2="kelas">${Util.icon('book', 18)} Jelajahi Kelas</button>
        <button class="btn btn-glass" data-go2="pengumuman">${Util.icon('megaphone', 18)} Pengumuman</button>
        ${canPost ? `<button class="btn btn-glass" data-new-an>${Util.icon('plus', 18)} Tulis Pengumuman</button>` : `<button class="btn btn-glass" data-go2="chat">${Util.icon('chat', 18)} Buka Chat</button>`}
      </div>
    </section>

    <div class="grid g-4" style="margin-bottom:20px">
      ${UI.stat('users', students.length, 'Jumlah siswa', 'ic-brand')}
      ${UI.stat('check', online, 'Anggota online', 'ic-green')}
      ${UI.stat('megaphone', active.length, 'Pengumuman aktif', 'ic-sky')}
      ${UI.stat('gallery', photos, 'Foto di galeri', 'ic-rose')}
    </div>

    <div class="grid g-2">
      <div class="stack">
        <div class="card">
          <div class="card-head"><h3>${Util.icon('clock', 18)} Jadwal hari ini · ${dayName}</h3><span class="muted" id="dash-date"></span></div>
          <div class="card-body stack">
            <div class="row" style="justify-content:space-between;align-items:flex-end">
              <div class="today-card"><div class="stat-label">Sekarang</div><div class="clock" id="dash-clock">--:--:--</div></div>
              <div class="strong" id="dash-date2" style="color:var(--ink-2)"></div>
            </div>
            ${schedule.length ? `<div class="schedule">${schedule.map((s) => {
              const [a, b] = parseRange(s.time);
              const now = nowMin >= a && nowMin <= b;
              return `<div class="sch-item ${now ? 'now' : ''}"><div class="sch-time">${s.time}</div><div><div class="sch-name">${Util.esc(s.name)}${now ? ' · <span class="badge badge-brand">berlangsung</span>' : ''}</div><div class="sch-sub">${Util.esc(s.teacher)} · ${Util.esc(s.room)}</div></div></div>`;
            }).join('')}</div>` : `<div class="empty" style="padding:24px">${Util.icon('sun', 38)}<h4>Hari ini libur</h4><div class="small">Nikmati waktu istirahatmu.</div></div>`}
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h3>${Util.icon('megaphone', 18)} Pengumuman terbaru</h3><button class="btn btn-sm btn-ghost" data-go2="pengumuman">Lihat semua ${Util.icon('chevron', 15)}</button></div>
          <div class="list">
            ${latestAn.length ? latestAn.map((a) => {
              const author = DB.getUser(a.authorId);
              return `<div class="list-item" data-go2="pengumuman" style="cursor:pointer">
                <span class="stat-ic ${a.important ? 'ic-rose' : 'ic-brand'}" style="width:40px;height:40px">${Util.icon(a.pinned ? 'pin' : 'megaphone', 18)}</span>
                <div class="li-main"><div class="li-title">${Util.esc(a.title)}</div><div class="li-sub">${UI.catBadge(a.category)} · ${Util.esc(author ? author.name : 'Admin')} · ${Util.timeAgo(a.createdAt)}</div></div>
              </div>`;
            }).join('') : UI.empty('megaphone', 'Belum ada pengumuman')}
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h3>${Util.icon('users', 18)} Pengurus kelas</h3><button class="btn btn-sm btn-ghost" data-go2="siswa">Semua siswa ${Util.icon('chevron', 15)}</button></div>
          <div class="list">
            ${officers.map((s) => `<div class="list-item"><div class="avatar" style="width:36px;height:36px;font-size:13px;background:linear-gradient(135deg,${Util.colorFor(s.name)},${Util.colorFor(s.name+'x')})">${Util.initials(s.name)}</div><div class="li-main"><div class="li-title">${Util.esc(s.name)}</div><div class="li-sub">${Util.esc(s.jabatan)}</div></div><span class="badge badge-brand">${s.points} poin</span></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head"><h3>${Util.icon('calendar', 18)} Kalender kegiatan</h3><span class="muted">${Util.MONTHS[new Date().getMonth()]} ${new Date().getFullYear()}</span></div>
          <div class="card-body">
            ${UI.calendar(st.events)}
            <div class="stack" style="margin-top:16px;gap:8px">
              ${upcoming.length ? upcoming.map((e) => `<div class="row" style="justify-content:space-between;gap:10px;padding:8px 10px;border-radius:10px;background:var(--surface-2)"><div class="small"><span class="badge badge-${e.type === 'ujian' ? 'red' : e.type === 'tugas' ? 'amber' : 'brand'}">${e.type}</span> ${Util.esc(e.title)}</div><span class="small muted">${Util.fmtDate(e.date)}</span></div>`).join('') : `<div class="small muted">Belum ada agenda mendatang.</div>`}
            </div>
          </div>
        </div>

        <div class="card card-pad stack">
          <div class="row" style="justify-content:space-between"><h3>${Util.icon('chart', 18)} Progres kelas</h3><span class="small muted">semester ini</span></div>
          <div>
            <div class="row" style="justify-content:space-between"><span class="small strong">Kehadiran siswa</span><span class="small strong">${ci.attendanceRate ?? 96}%</span></div>
            <div class="progress" style="margin-top:6px"><span style="width:${ci.attendanceRate ?? 96}%"></span></div>
          </div>
          <div>
            <div class="row" style="justify-content:space-between"><span class="small strong">Tugas selesai</span><span class="small strong">${ci.weeklyTaskDone ?? 84}%</span></div>
            <div class="progress" style="margin-top:6px"><span style="width:${ci.weeklyTaskDone ?? 84}%"></span></div>
          </div>
          <div class="row" style="justify-content:space-between;padding-top:6px;border-top:1px solid var(--line-2)"><span class="small muted">Total poin keaktifan kelas</span><span class="strong">${Util.fmtNum(totalPoints)}</span></div>
        </div>

        <div class="card">
          <div class="card-head"><h3>${Util.icon('trophy', 18)} Peringkat siswa</h3><button class="btn btn-sm btn-ghost" data-go2="peringkat">Semua ${Util.icon('chevron', 15)}</button></div>
          <div class="list">
            ${top3.map((s, i) => `<div class="list-item"><span class="rank-badge" style="background:${['linear-gradient(135deg,#fbbf24,#f59e0b)','linear-gradient(135deg,#cbd5e1,#94a3b8)','linear-gradient(135deg,#fda4af,#f43f5e)'][i]};color:#fff">${i + 1}</span><div class="avatar" style="width:34px;height:34px;font-size:12px;background:linear-gradient(135deg,${Util.colorFor(s.name)},${Util.colorFor(s.name+'x')})">${Util.initials(s.name)}</div><div class="li-main"><div class="li-title">${Util.esc(s.name)}</div><div class="li-sub">Level ${DB.levelOf(s.points)} · ${DB.levelName(DB.levelOf(s.points))}</div></div><span class="rank-points">${s.points}</span></div>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h3>${Util.icon('users', 18)} Guru pengajar</h3></div>
          <div class="card-body" style="display:flex;flex-wrap:wrap;gap:8px">
            ${teachers.map((t) => `<span class="chip" title="${Util.esc(t.subject || '')}">${Util.avatar(t, 22)} ${Util.esc(t.name.split(',')[0])}</span>`).join('')}
          </div>
        </div>

        ${activePoll ? `<div class="card card-pad stack">
          <div class="row" style="justify-content:space-between"><h3>${Util.icon('poll', 18)} Polling aktif</h3><button class="btn btn-sm btn-ghost" data-go2="polling">Ikut ${Util.icon('chevron', 15)}</button></div>
          <div class="strong">${Util.esc(activePoll.question)}</div>
          <div class="small muted">${activePoll.options.reduce((n, o) => n + o.votes.length, 0)} suara · ${activePoll.options.length} pilihan</div>
        </div>` : ''}
      </div>
    </div>`;

  const updateClock = () => {
    const d = new Date();
    const c = root.querySelector('#dash-clock');
    if (!c) return;
    c.textContent = `${Util.pad(d.getHours())}:${Util.pad(d.getMinutes())}:${Util.pad(d.getSeconds())}`;
    const txt = `${Util.DAYS[d.getDay()]}, ${Util.fmtDate(d)}`;
    const a = root.querySelector('#dash-date'); const b = root.querySelector('#dash-date2');
    if (a) a.textContent = txt; if (b) b.textContent = txt;
  };
  updateClock();
  window.__viewTimer = setInterval(updateClock, 1000);

  root.querySelectorAll('[data-go2]').forEach((el) => el.addEventListener('click', () => App.go(el.dataset.go2)));
  const newAn = root.querySelector('[data-new-an]');
  if (newAn) newAn.addEventListener('click', () => { if (window.openAnnouncementForm) window.openAnnouncementForm(); else App.go('pengumuman'); });
};

/* ================= TENTANG KELAS ================= */
Views.about = (root) => {
  const st = DB.get();
  const ci = st.classInfo;
  const students = st.users.filter((x) => x.role === 'siswa');
  const officers = students.filter((s) => s.jabatan && s.jabatan !== 'Anggota');
  const teachers = st.users.filter((x) => x.role === 'guru');
  root.innerHTML = `
    ${UI.pageHead('Tentang Kelas', 'Profil, sejarah, visi misi, struktur organisasi, dan prestasi kelas ELFZWOLF.', '', 'Identitas')}
    <div class="card" style="overflow:hidden;margin-bottom:20px">
      <div style="height:170px;background:var(--gradient);position:relative">
        <img src="${ci.banner}" alt="Banner kelas" style="width:100%;height:100%;object-fit:cover;opacity:.92">
      </div>
      <div class="card-body row" style="gap:18px;flex-wrap:wrap;margin-top:-46px">
        <img src="${ci.logo}" alt="Logo kelas" style="width:88px;height:88px;border-radius:22px;border:4px solid var(--surface);box-shadow:var(--shadow);background:var(--surface)">
        <div style="flex:1;min-width:200px;padding-top:8px">
          <h2 style="font-size:24px;font-weight:800">${Util.esc(ci.fullName)}</h2>
          <p class="muted">${Util.esc(ci.school)} · ${Util.esc(ci.room)}</p>
          <div class="row wrap" style="margin-top:8px"><span class="badge badge-brand">${Util.esc(ci.motto)}</span></div>
        </div>
      </div>
    </div>
    ${UI.tabBar([{ id: 'profil', label: 'Profil' }, { id: 'sejarah', label: 'Sejarah & Visi' }, { id: 'struktur', label: 'Struktur Organisasi' }, { id: 'prestasi', label: 'Prestasi' }, { id: 'logo', label: 'Filosofi Logo' }], 'profil')}

    <div data-panel="profil">
      <div class="grid g-2">
        <div class="card card-pad stack">
          <h3>Informasi kelas</h3>
          <div class="info-grid">
            <div class="info-item"><div class="ii-label">Nama kelas</div><div class="ii-val">${Util.esc(ci.fullName)}</div></div>
            <div class="info-item"><div class="ii-label">Tingkat</div><div class="ii-val">Kelas ${Util.esc(ci.level)}</div></div>
            <div class="info-item"><div class="ii-label">Sekolah</div><div class="ii-val">${Util.esc(ci.school)}</div></div>
            <div class="info-item"><div class="ii-label">Ruang kelas</div><div class="ii-val">${Util.esc(ci.room)}</div></div>
            <div class="info-item"><div class="ii-label">Wali kelas</div><div class="ii-val">${Util.esc(ci.waliKelas)}</div></div>
            <div class="info-item"><div class="ii-label">Ketua kelas</div><div class="ii-val">${Util.esc(ci.ketua)}</div></div>
            <div class="info-item"><div class="ii-label">Wakil ketua</div><div class="ii-val">${Util.esc(ci.wakil)}</div></div>
            <div class="info-item"><div class="ii-label">Jumlah siswa</div><div class="ii-val">${students.length} siswa</div></div>
          </div>
        </div>
        <div class="stack">
          <div class="card card-pad stack">
            <h3>Motto kelas</h3>
            <p class="muted">"${Util.esc(ci.motto)}"</p>
            <h3 style="margin-top:8px">Yel-yel kelas</h3>
            <div class="card" style="background:var(--gradient);color:#fff;padding:18px;border:none;text-align:center;font-weight:800;font-size:18px">${Util.esc(ci.yel)}</div>
          </div>
          <div class="card card-pad stack">
            <h3>Informasi ruang & sekolah</h3>
            <div class="list-item" style="padding:0"><span class="stat-ic ic-brand" style="width:38px;height:38px">${Util.icon('home', 18)}</span><div class="li-main"><div class="li-title">${Util.esc(ci.room)}</div><div class="li-sub">${Util.esc(ci.floor || '')}</div></div></div>
            <div class="list-item" style="padding:0"><span class="stat-ic ic-sky" style="width:38px;height:38px">${Util.icon('pin', 18)}</span><div class="li-main"><div class="li-title">${Util.esc(ci.school)}</div><div class="li-sub">${Util.esc(ci.schoolAddress || '')}</div></div></div>
          </div>
        </div>
      </div>
    </div>

    <div data-panel="sejarah" class="hidden">
      <div class="grid g-2">
        <div class="card card-pad stack">
          <h3>${Util.icon('book', 18)} Sejarah terbentuknya kelas</h3>
          <p class="muted" style="line-height:1.7">${Util.esc(ci.history)}</p>
        </div>
        <div class="stack">
          <div class="card card-pad stack">
            <h3>${Util.icon('eye', 18)} Visi kelas</h3>
            <p class="muted">${Util.esc(ci.vision)}</p>
          </div>
          <div class="card card-pad stack">
            <h3>${Util.icon('check', 18)} Misi kelas</h3>
            <ol style="margin:0;padding-left:20px;color:var(--ink-2);line-height:1.9">${ci.missions.map((m) => `<li>${Util.esc(m)}</li>`).join('')}</ol>
          </div>
        </div>
      </div>
    </div>

    <div data-panel="struktur" class="hidden">
      <div class="grid g-2">
        <div class="card">
          <div class="card-head"><h3>${Util.icon('shield', 18)} Pengurus kelas</h3></div>
          <div class="list">
            ${officers.map((s) => `<div class="list-item">${Util.avatar(s, 40, s.online)}<div class="li-main"><div class="li-title">${Util.esc(s.name)}</div><div class="li-sub">${Util.esc(s.jabatan)}</div></div></div>`).join('') || UI.empty('users', 'Belum ada pengurus')}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>${Util.icon('book', 18)} Guru mata pelajaran</h3></div>
          <div class="list">
            ${teachers.map((t) => `<div class="list-item">${Util.avatar(t, 40, t.online)}<div class="li-main"><div class="li-title">${Util.esc(t.name)}</div><div class="li-sub">${Util.esc(t.subject || t.jabatan)}</div></div><span class="badge badge-sky">Guru</span></div>`).join('')}
          </div>
        </div>
      </div>
    </div>

    <div data-panel="prestasi" class="hidden">
      <div class="grid g-2">
        ${ci.achievements.map((a) => `<div class="card card-pad row" style="gap:14px"><span class="stat-ic ic-amber" style="width:46px;height:46px">${Util.icon('trophy', 22)}</span><div><div class="strong">${Util.esc(a.title)}</div><div class="small muted">${Util.esc(a.year)} · Tingkat ${Util.esc(a.level)}</div></div></div>`).join('')}
      </div>
    </div>

    <div data-panel="logo" class="hidden">
      <div class="card card-pad row" style="gap:24px;flex-wrap:wrap">
        <img src="${ci.logo}" alt="Logo kelas" style="width:180px;height:180px;border-radius:32px;box-shadow:var(--shadow)">
        <div style="flex:1;min-width:240px"><h3 style="font-size:20px;font-weight:800;margin-bottom:8px">Filosofi logo ${Util.esc(ci.name)}</h3><p class="muted" style="line-height:1.8">${Util.esc(ci.philosophy)}</p></div>
      </div>
    </div>`;
  UI.bindTabs(root);
};

/* ================= DAFTAR SISWA ================= */
Views.students = (root, param, key) => {
  const st = DB.get();
  const u = App.user();
  const isAdmin = u.role === 'admin';
  const students = st.users.filter((x) => x.role === 'siswa');
  const canManage = u.role === 'admin' || u.role === 'guru';

  const card = (s) => {
    const lv = UI.levelInfo(s.points);
    return `<div class="card card-pad stack" data-student="${s.id}" style="cursor:pointer">
      <div class="row" style="gap:12px">
        ${Util.avatar(s, 52, s.online)}
        <div style="min-width:0"><div class="strong">${Util.esc(s.name)}</div><div class="small muted">${Util.esc(s.jabatan || 'Anggota')}</div></div>
      </div>
      <div class="row wrap" style="gap:6px">
        <span class="badge badge-brand">Lv ${lv.level} · ${lv.name}</span>
        <span class="badge badge-gray">${s.points} poin</span>
      </div>
      <div class="row wrap" style="gap:4px">${(s.badges || []).slice(0, 3).map((b) => UI.badgeChip(b, true)).join('') || `<span class="small muted">Belum ada badge</span>`}</div>
    </div>`;
  };

  root.innerHTML = `
    ${UI.pageHead('Daftar Siswa', `${students.length} siswa bergabung di ${st.classInfo.fullName}.`, canManage ? `<button class="btn btn-primary" data-add-student>${Util.icon('plus', 18)} Tambah siswa</button>` : '', 'Kelas')}
    <div class="card card-pad" style="margin-bottom:18px">
      <div class="row wrap">
        <div class="input-icon" style="flex:1;min-width:200px">${Util.icon('search', 18)}<input class="input" id="student-search" placeholder="Cari nama siswa…"></div>
        <div class="chips">
          <button class="chip active" data-filter="all">Semua</button>
          <button class="chip" data-filter="pengurus">Pengurus</button>
          <button class="chip" data-filter="L">Laki-laki</button>
          <button class="chip" data-filter="P">Perempuan</button>
        </div>
      </div>
    </div>
    <div class="grid g-4" id="student-grid"></div>`;

  let filter = 'all', q = '';
  const paint = () => {
    let list = students.slice();
    if (q) list = list.filter((s) => s.name.toLowerCase().includes(q));
    if (filter === 'pengurus') list = list.filter((s) => s.jabatan && s.jabatan !== 'Anggota');
    else if (filter === 'L' || filter === 'P') list = list.filter((s) => s.gender === filter);
    root.querySelector('#student-grid').innerHTML = list.length ? list.map(card).join('') : `<div style="grid-column:1/-1">${UI.empty('users', 'Tidak ada siswa', 'Coba ubah kata kunci atau filter.')}</div>`;
    bindCards();
  };
  const bindCards = () => {
    root.querySelectorAll('[data-student]').forEach((el) => el.addEventListener('click', () => openStudent(el.dataset.student)));
  };
  const openStudent = (id) => {
    const s = DB.getUser(id);
    if (!s) return;
    const lv = UI.levelInfo(s.points);
    Util.modal({
      title: 'Biodata siswa',
      wide: true,
      footer: `<button class="btn" data-close>Tutup</button>${DB.user().id !== s.id ? `<button class="btn btn-primary" data-msg>${Util.icon('chat', 17)} Kirim pesan</button>` : ''}`,
      body: `<div class="row" style="gap:16px;margin-bottom:16px">${Util.avatar(s, 72, s.online)}
        <div><h3 style="font-size:20px;font-weight:800">${Util.esc(s.name)}</h3><div class="muted small">${Util.esc(s.jabatan || 'Anggota')} · ${Util.roleLabel(s.role)}</div>
        <div class="row wrap" style="gap:6px;margin-top:8px"><span class="badge badge-brand">Lv ${lv.level} ${lv.name}</span><span class="badge badge-gray">${s.points} poin</span></div></div></div>
        <div class="info-grid">
          <div class="info-item"><div class="ii-label">NIS / ID</div><div class="ii-val">${Util.esc(s.nis || '-')}</div></div>
          <div class="info-item"><div class="ii-label">Jenis kelamin</div><div class="ii-val">${s.gender === 'L' ? 'Laki-laki' : s.gender === 'P' ? 'Perempuan' : '-'}</div></div>
          <div class="info-item"><div class="ii-label">Email</div><div class="ii-val">${Util.esc(s.email || '-')}</div></div>
          <div class="info-item"><div class="ii-label">Username</div><div class="ii-val">@${Util.esc(s.username)}</div></div>
        </div>
        ${s.bio ? `<p class="muted" style="margin-top:14px">${Util.esc(s.bio)}</p>` : ''}
        ${s.motto ? `<p style="margin-top:10px"><span class="badge badge-sky">Motto</span> <em>"${Util.esc(s.motto)}"</em></p>` : ''}
        ${(s.badges || []).length ? `<div class="row wrap" style="gap:6px;margin-top:14px">${s.badges.map((b) => UI.badgeChip(b)).join('')}</div>` : ''}`,
      onMount: (el, close) => {
        const btn = el.querySelector('[data-msg]');
        if (btn) btn.addEventListener('click', () => { close(); openPrivateWith(s.id); });
      }
    });
  };
  const openPrivateWith = (teacherOrUserId) => {
    App.go('chat');
    if (window.openChatWith) setTimeout(() => window.openChatWith(teacherOrUserId), 120);
  };

  paint();
  root.querySelector('#student-search').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); paint(); });
  root.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('[data-filter]').forEach((x) => x.classList.remove('active'));
    b.classList.add('active'); filter = b.dataset.filter; paint();
  }));
  const addBtn = root.querySelector('[data-add-student]');
  if (addBtn) addBtn.addEventListener('click', () => openAddStudent());
};

function openAddStudent() {
  Util.modal({
    title: 'Tambah siswa',
    wide: true,
    body: `<div class="grid g-2">
      <div class="field"><label>Nama lengkap</label><input class="input" id="as-name" placeholder="Nama siswa"></div>
      <div class="field"><label>Username</label><input class="input" id="as-user" placeholder="mis. budi"></div>
      <div class="field"><label>Kata sandi</label><input class="input" id="as-pass" value="siswa123"></div>
      <div class="field"><label>Jabatan</label><select class="select" id="as-jab"><option>Anggota</option><option>Ketua Kelas</option><option>Wakil Ketua</option><option>Sekretaris</option><option>Bendahara</option></select></div>
      <div class="field"><label>NIS</label><input class="input" id="as-nis" placeholder="opsional"></div>
      <div class="field"><label>Jenis kelamin</label><select class="select" id="as-gender"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div>
      <div class="field" style="grid-column:1/-1"><label>Bio singkat</label><input class="input" id="as-bio" placeholder="opsional"></div>
    </div>`,
    footer: `<button class="btn" data-close>Batal</button><button class="btn btn-primary" data-save>${Util.icon('check', 17)} Simpan</button>`,
    onMount: (el, close) => {
      el.querySelector('[data-save]').addEventListener('click', () => {
        const name = el.querySelector('#as-name').value.trim();
        const username = el.querySelector('#as-user').value.trim();
        if (name.length < 3 || !username) { Util.toast('Nama dan username wajib diisi.', 'error'); return; }
        const st = DB.get();
        if (st.users.some((x) => x.username.toLowerCase() === username.toLowerCase())) { Util.toast('Username sudah dipakai.', 'error'); return; }
        st.users.push({ id: Util.uid('u'), username, password: el.querySelector('#as-pass').value || 'siswa123', name, role: 'siswa', jabatan: el.querySelector('#as-jab').value, nis: el.querySelector('#as-nis').value.trim(), gender: el.querySelector('#as-gender').value, email: username + '@elfzwolf.sch.id', bio: el.querySelector('#as-bio').value.trim(), motto: '', points: 0, badges: [], online: false, avatar: null });
        DB.save(); DB.log(`Menambahkan siswa baru: ${name}`);
        Util.toast('Siswa ditambahkan.', 'success'); close(); App.refresh();
      });
    }
  });
}

/* ================= PERFIL ================= */
Views.profile = (root) => {
  const st = DB.get();
  const u = App.user();
  const lv = UI.levelInfo(u.points);
  const students = st.users.filter((x) => x.role === 'siswa').sort((a, b) => b.points - a.points);
  const rank = students.findIndex((s) => s.id === u.id) + 1;
  const myHistory = st.loginHistory.filter((h) => h.userId === u.id).slice(0, 6);
  const myPosts = st.posts.filter((p) => p.authorId === u.id);

  root.innerHTML = `
    ${UI.pageHead('Profil Saya', 'Kelola identitas dan lihat pencapaianmu.', '', 'Akun')}
    <div class="card" style="overflow:hidden;margin-bottom:20px">
      <div class="profile-cover"><img src="${st.classInfo.banner}" alt="Sampul kelas"></div>
      <div class="profile-main">
        <div class="row" style="gap:16px;flex-wrap:wrap;align-items:flex-end">
          ${Util.avatar(u, 92, u.online)}
          <div style="flex:1;min-width:200px;padding-bottom:6px">
            <h2 style="font-size:22px;font-weight:800">${Util.esc(u.name)}</h2>
            <div class="row wrap" style="gap:8px;margin-top:6px">${UI.roleBadge(u.role)} <span class="badge badge-gray">${Util.esc(u.jabatan || 'Anggota')}</span> <span class="badge badge-brand">Level ${lv.level} · ${lv.name}</span></div>
          </div>
          <div class="row" style="gap:8px;padding-bottom:6px">
            <button class="btn btn-soft" data-edit>${Util.icon('edit', 17)} Edit profil</button>
            <button class="btn" data-pass>${Util.icon('lock', 17)} Ubah sandi</button>
          </div>
        </div>
        ${u.bio ? `<p class="muted" style="margin-top:14px">${Util.esc(u.bio)}</p>` : `<p class="muted" style="margin-top:14px">Belum ada bio. Klik "Edit profil" untuk menambahkan.</p>`}
        ${u.motto ? `<p style="margin-top:6px"><em>"${Util.esc(u.motto)}"</em></p>` : ''}
        <div class="row wrap" style="gap:6px;margin-top:12px">${(u.badges || []).map((b) => UI.badgeChip(b)).join('') || `<span class="small muted">Belum ada badge. Ikuti tantangan untuk mendapatkannya!</span>`}</div>
      </div>
    </div>

    <div class="grid g-4" style="margin-bottom:20px">
      ${UI.stat('star', u.points, 'Poin keaktifan', 'ic-amber')}
      ${UI.stat('trophy', rank && u.role === 'siswa' ? '#' + rank : '-', 'Peringkat kelas', 'ic-brand')}
      ${UI.stat('shield', lv.level, 'Level ' + lv.name, 'ic-green')}
      ${UI.stat('chat', myPosts.length, 'Postingan forum', 'ic-sky')}
    </div>

    <div class="grid g-2">
      <div class="card card-pad stack">
        <h3>${Util.icon('user', 18)} Informasi akun</h3>
        <div class="info-grid">
          <div class="info-item"><div class="ii-label">Username</div><div class="ii-val">@${Util.esc(u.username)}</div></div>
          <div class="info-item"><div class="ii-label">Peran</div><div class="ii-val">${Util.esc(UI.roleLabel(u.role))}</div></div>
          <div class="info-item"><div class="ii-label">NIS / ID</div><div class="ii-val">${Util.esc(u.nis || '-')}</div></div>
          <div class="info-item"><div class="ii-label">Jenis kelamin</div><div class="ii-val">${u.gender === 'L' ? 'Laki-laki' : u.gender === 'P' ? 'Perempuan' : '-'}</div></div>
          <div class="info-item" style="grid-column:1/-1"><div class="ii-label">Email</div><div class="ii-val">${Util.esc(u.email || '-')}</div></div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h3>${Util.icon('clock', 18)} Riwayat login</h3></div>
        <div class="list">
          ${myHistory.length ? myHistory.map((h) => `<div class="list-item"><span class="stat-ic ic-brand" style="width:36px;height:36px">${Util.icon('check', 16)}</span><div class="li-main"><div class="li-title">Login berhasil</div><div class="li-sub">${Util.fmtDateTime(h.ts)}</div></div></div>`).join('') : `<div class="list-item"><div class="li-main"><div class="li-sub">Belum ada riwayat.</div></div></div>`}
        </div>
      </div>
    </div>

    <div class="card card-pad" style="margin-top:20px">
      <div class="row" style="justify-content:space-between"><h3>${Util.icon('settings', 18)} Akun & keamanan</h3></div>
      <div class="stack" style="margin-top:12px;gap:10px">
        <button class="btn btn-block" data-go3="pengaturan" style="justify-content:space-between">Pengaturan tampilan & preferensi ${Util.icon('chevron', 16)}</button>
        <button class="btn btn-block" data-logout2 style="justify-content:space-between;color:var(--danger)">${Util.icon('logout', 17)} Keluar dari akun</button>
      </div>
    </div>`;

  root.querySelector('[data-edit]').addEventListener('click', () => openEditProfile(u));
  root.querySelector('[data-pass]').addEventListener('click', () => openChangePassword(u));
  root.querySelector('[data-go3]').addEventListener('click', () => App.go('pengaturan'));
  root.querySelector('[data-logout2]').addEventListener('click', async () => {
    if (await Util.confirmDialog('Keluar akun?', 'Kamu akan keluar dari sesi ini.', false)) { DB.logout(); App.renderAuth(); }
  });
};

function openEditProfile(u) {
  Util.modal({
    title: 'Edit profil',
    wide: true,
    body: `<div class="row" style="gap:14px;margin-bottom:14px">${Util.avatar(u, 64)}<div><div class="strong">Foto profil</div><div class="small muted">Unggah foto (JPG/PNG). Maks 1280px.</div></div></div>
      <input type="file" id="ep-avatar" accept="image/*" class="input" style="margin-bottom:14px">
      <div class="grid g-2">
        <div class="field"><label>Nama lengkap</label><input class="input" id="ep-name" value="${Util.esc(u.name)}"></div>
        <div class="field"><label>Email</label><input class="input" id="ep-email" value="${Util.esc(u.email || '')}"></div>
        <div class="field" style="grid-column:1/-1"><label>Bio</label><textarea class="textarea" id="ep-bio" style="min-height:70px">${Util.esc(u.bio || '')}</textarea></div>
        <div class="field" style="grid-column:1/-1"><label>Motto hidup</label><input class="input" id="ep-motto" value="${Util.esc(u.motto || '')}"></div>
      </div>`,
    footer: `<button class="btn" data-close>Batal</button><button class="btn btn-primary" data-save>${Util.icon('check', 17)} Simpan</button>`,
    onMount: (el, close) => {
      el.querySelector('[data-save]').addEventListener('click', async () => {
        const name = el.querySelector('#ep-name').value.trim();
        if (name.length < 3) { Util.toast('Nama terlalu pendek.', 'error'); return; }
        u.name = name; u.email = el.querySelector('#ep-email').value.trim();
        u.bio = el.querySelector('#ep-bio').value.trim(); u.motto = el.querySelector('#ep-motto').value.trim();
        const file = el.querySelector('#ep-avatar').files[0];
        if (file) {
          try { u.avatar = await Util.readImage(file, 512, 0.85); }
          catch (err) { Util.toast('Gagal memproses gambar.', 'error'); }
        }
        DB.save(); DB.log('Memperbarui profil'); Util.toast('Profil diperbarui.', 'success'); close(); App.refresh();
      });
    }
  });
}

function openChangePassword(u) {
  Util.modal({
    title: 'Ubah kata sandi',
    body: `<div class="stack">
      <div class="field"><label>Kata sandi saat ini</label><input class="input" type="password" id="cp-old"></div>
      <div class="field"><label>Kata sandi baru</label><input class="input" type="password" id="cp-new"></div>
      <div class="field"><label>Ulangi kata sandi baru</label><input class="input" type="password" id="cp-rep"></div>
    </div>`,
    footer: `<button class="btn" data-close>Batal</button><button class="btn btn-primary" data-save>${Util.icon('lock', 17)} Simpan</button>`,
    onMount: (el) => {
      el.querySelector('[data-save]').addEventListener('click', () => {
        const oldp = el.querySelector('#cp-old').value, np = el.querySelector('#cp-new').value, rp = el.querySelector('#cp-rep').value;
        if (oldp !== u.password) { Util.toast('Kata sandi lama salah.', 'error'); return; }
        if (np.length < 5) { Util.toast('Kata sandi baru minimal 5 karakter.', 'error'); return; }
        if (np !== rp) { Util.toast('Konfirmasi tidak cocok.', 'error'); return; }
        u.password = np; DB.save(); DB.log('Mengubah kata sandi');
        Util.toast('Kata sandi berhasil diubah.', 'success');
        el.querySelector('[data-close]').click();
      });
    }
  });
}

/* ================= PENGATURAN ================= */
Views.settings = (root) => {
  const st = DB.get();
  const u = App.user();
  const theme = App.getTheme();
  const lang = localStorage.getItem('elfzwolf_lang') || 'id';
  const notifOn = localStorage.getItem('elfzwolf_notif') === 'on';
  root.innerHTML = `
    ${UI.pageHead('Pengaturan', 'Atur tampilan, bahasa, notifikasi, dan data aplikasi.', '', 'Akun')}
    <div class="grid g-2">
      <div class="card">
        <div class="card-head"><h3>${Util.icon('sun', 18)} Tampilan</h3></div>
        <div class="setting-row">
          <span class="stat-ic ic-brand" style="width:40px;height:40px">${Util.icon(theme === 'dark' ? 'moon' : 'sun', 20)}</span>
          <div class="sr-main"><div class="sr-title">Tema gelap</div><div class="sr-desc">Aktifkan mode gelap yang nyaman untuk mata.</div></div>
          <button class="switch ${theme === 'dark' ? 'on' : ''}" data-theme-switch aria-label="Tema gelap"></button>
        </div>
        <div class="setting-row">
          <span class="stat-ic ic-sky" style="width:40px;height:40px">${Util.icon('check', 20)}</span>
          <div class="sr-main"><div class="sr-title">Gunakan tema terang</div><div class="sr-desc">Tampilan bersih dengan latar terang.</div></div>
          <button class="switch ${theme === 'light' ? 'on' : ''}" data-theme-light aria-label="Tema terang"></button>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>${Util.icon('book', 18)} Bahasa</h3></div>
        <div class="setting-row">
          <span class="stat-ic ic-brand" style="width:40px;height:40px">${Util.icon('search', 20)}</span>
          <div class="sr-main"><div class="sr-title">Bahasa antarmuka</div><div class="sr-desc">Konten kelas tetap dalam Bahasa Indonesia.</div></div>
          <select class="select" id="set-lang" style="width:auto">
            <option value="id" ${lang === 'id' ? 'selected' : ''}>Bahasa Indonesia</option>
            <option value="en" ${lang === 'en' ? 'selected' : ''}>English (menu)</option>
          </select>
        </div>
        <div class="setting-row">
          <span class="stat-ic ic-green" style="width:40px;height:40px">${Util.icon('bell', 20)}</span>
          <div class="sr-main"><div class="sr-title">Notifikasi browser</div><div class="sr-desc">Terima pemberitahuan pengumuman baru.</div></div>
          <button class="switch ${notifOn ? 'on' : ''}" data-notif-switch aria-label="Notifikasi"></button>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>${Util.icon('shield', 18)} Keamanan & privasi</h3></div>
        <div class="setting-row">
          <span class="stat-ic ic-rose" style="width:40px;height:40px">${Util.icon('lock', 20)}</span>
          <div class="sr-main"><div class="sr-title">Kata sandi</div><div class="sr-desc">Ubah kata sandi akunmu secara berkala.</div></div>
          <button class="btn btn-sm" data-pass2>Ubah</button>
        </div>
        <div class="setting-row">
          <span class="stat-ic ic-sky" style="width:40px;height:40px">${Util.icon('eye', 20)}</span>
          <div class="sr-main"><div class="sr-title">Riwayat login</div><div class="sr-desc">Lihat perangkat dan waktu masuk terakhir.</div></div>
          <button class="btn btn-sm" data-hist>Lihat</button>
        </div>
        <div class="setting-row">
          <span class="stat-ic ic-green" style="width:40px;height:40px">${Util.icon('logout', 20)}</span>
          <div class="sr-main"><div class="sr-title">Keluar otomatis</div><div class="sr-desc">Keluar setelah tidak aktif selama 30 menit.</div></div>
          <button class="switch ${localStorage.getItem('elfzwolf_autologout') === 'on' ? 'on' : ''}" data-auto-switch aria-label="Keluar otomatis"></button>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>${Util.icon('sparkles', 18)} Aplikasi</h3></div>
        <div class="setting-row">
          <span class="stat-ic ic-brand" style="width:40px;height:40px">${Util.icon('download', 20)}</span>
          <div class="sr-main"><div class="sr-title">Pasang sebagai aplikasi (PWA)</div><div class="sr-desc">Tambahkan ELFZWOLF ke layar utama HP.</div></div>
          <button class="btn btn-sm btn-primary" data-install>Pasang</button>
        </div>
        <div class="setting-row">
          <span class="stat-ic ic-amber" style="width:40px;height:40px">${Util.icon('database', 20)}</span>
          <div class="sr-main"><div class="sr-title">Cadangkan data</div><div class="sr-desc">Unduh data kelas sebagai berkas JSON.</div></div>
          <button class="btn btn-sm" data-backup>Unduh</button>
        </div>
        <div class="setting-row">
          <span class="stat-ic ic-rose" style="width:40px;height:40px">${Util.icon('trash', 20)}</span>
          <div class="sr-main"><div class="sr-title">Atur ulang data</div><div class="sr-desc">Kembalikan ke data contoh awal. Tidak bisa dibatalkan.</div></div>
          <button class="btn btn-sm btn-danger" data-reset>Reset</button>
        </div>
      </div>
    </div>

    <div class="card card-pad stack" style="margin-top:20px">
      <div class="row" style="justify-content:space-between"><h3>${Util.icon('eye', 18)} Tentang aplikasi</h3><span class="badge badge-brand">v1.0</span></div>
      <p class="muted small">ELFZWOLF adalah ruang digital kelas XI ELFZWOLF, SMA N 1 Pemalang. Data saat ini tersimpan di perangkat ini (localStorage). Untuk chat & login lintas perangkat, hubungkan backend seperti Supabase — lihat menu Integrasi.</p>
    </div>`;

  root.querySelector('[data-theme-switch]').addEventListener('click', () => { App.setTheme('dark'); App.refresh(); });
  root.querySelector('[data-theme-light]').addEventListener('click', () => { App.setTheme('light'); App.refresh(); });
  root.querySelector('#set-lang').addEventListener('change', (e) => {
    localStorage.setItem('elfzwolf_lang', e.target.value);
    document.documentElement.lang = e.target.value;
    Util.toast('Preferensi bahasa disimpan. Konten kelas tetap Bahasa Indonesia.', 'success');
  });
  root.querySelector('[data-notif-switch]').addEventListener('click', async (e) => {
    if (!('Notification' in window)) { Util.toast('Browser tidak mendukung notifikasi.', 'error'); return; }
    if (Notification.permission === 'granted') { const on = localStorage.getItem('elfzwolf_notif') !== 'on'; localStorage.setItem('elfzwolf_notif', on ? 'on' : 'off'); e.currentTarget.classList.toggle('on', on); return; }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') { localStorage.setItem('elfzwolf_notif', 'on'); e.currentTarget.classList.add('on'); Util.toast('Notifikasi browser diaktifkan.', 'success'); new Notification('ELFZWOLF', { body: 'Notifikasi berhasil diaktifkan. Selamat datang di kelas!' }); }
    else Util.toast('Izin notifikasi ditolak.', 'error');
  });
  root.querySelector('[data-auto-switch]').addEventListener('click', (e) => {
    const on = localStorage.getItem('elfzwolf_autologout') !== 'on'; localStorage.setItem('elfzwolf_autologout', on ? 'on' : 'off'); e.currentTarget.classList.toggle('on', on);
    Util.toast(on ? 'Keluar otomatis aktif (30 menit).' : 'Keluar otomatis dimatikan.', 'info');
  });
  root.querySelector('[data-pass2]').addEventListener('click', () => openChangePassword(u));
  root.querySelector('[data-hist]').addEventListener('click', () => {
    const hist = st.loginHistory.slice(0, 12);
    Util.modal({ title: 'Riwayat login', body: `<div class="list">${hist.length ? hist.map((h) => `<div class="list-item"><div class="li-main"><div class="li-title">${Util.esc(h.name)}</div><div class="li-sub">${Util.fmtDateTime(h.ts)}</div></div></div>`).join('') : '<div class="empty">Belum ada riwayat</div>'}</div>` });
  });
  root.querySelector('[data-install]').addEventListener('click', () => App.install());
  root.querySelector('[data-backup]').addEventListener('click', () => { Util.download('elfzwolf-backup-' + new Date().toISOString().slice(0, 10) + '.json', DB.exportData()); Util.toast('Cadangan diunduh.', 'success'); });
  root.querySelector('[data-reset]').addEventListener('click', async () => {
    if (await Util.confirmDialog('Atur ulang semua data?', 'Semua perubahan akan hilang dan data contoh awal dipulihkan.', true)) { DB.reset(); App.renderAuth(); }
  });
};

/* ================= BANTUAN / FAQ ================= */
Views.help = (root) => {
  const faqs = [
    ['Bagaimana cara membuat pengumuman?', 'Masuk sebagai guru/admin (atau ketua kelas), lalu buka menu Pengumuman dan klik "Buat Pengumuman". Isi judul, isi, kategori, dan centang "Penting" bila perlu. Kamu juga bisa menjadwalkan publikasi.'],
    ['Apakah chat bisa dipakai antar HP?', 'Saat ini chat bersifat demo dan tersimpan di perangkatmu. Untuk chat real-time antar perangkat diperlukan backend seperti Supabase. Baca menu Integrasi & AI untuk penjelasan.'],
    ['Bagaimana cara mengubah data kelas (wali kelas, jumlah siswa)?', 'Administrator dapat mengubahnya di Panel Admin → Pengaturan Kelas. Semua data dapat diedit langsung dari web.'],
    ['Bagaimana cara memasang website ini sebagai aplikasi?', 'Buka Pengaturan → Aplikasi → "Pasang", atau di browser pilih menu → "Tambahkan ke layar utama". Website akan tampil seperti aplikasi (PWA).'],
    ['Apakah data saya aman?', 'Data tersimpan lokal di perangkat ini. Rutinlah membuat cadangan lewat Pengaturan → Cadangkan data. Untuk penggunaan bersama, gunakan backend dengan autentikasi.'],
    ['Bagaimana cara mendapat poin dan badge?', 'Ikuti tantangan di menu Tantangan & Game, aktif di forum, dan selesaikan kuis. Poin keaktifan akan menambah level dan badge prestasimu.']
  ];
  root.innerHTML = `
    ${UI.pageHead('Bantuan & FAQ', 'Panduan singkat, pertanyaan umum, kontak, dan pelaporan bug.', '', 'Lainnya')}
    ${UI.tabBar([{ id: 'faq', label: 'FAQ' }, { id: 'panduan', label: 'Panduan' }, { id: 'kontak', label: 'Kontak' }, { id: 'bug', label: 'Lapor Bug' }], 'faq')}

    <div data-panel="faq">
      <div class="stack">
        ${faqs.map(([q, a]) => `<details class="card card-pad"><summary style="cursor:pointer;font-weight:700">${Util.esc(q)}</summary><p class="muted" style="margin-top:10px;line-height:1.7">${Util.esc(a)}</p></details>`).join('')}
      </div>
    </div>

    <div data-panel="panduan" class="hidden">
      <div class="grid g-2">
        ${[
          ['megaphone', 'Pengumuman', 'Buat, edit, hapus, sematkan (pin), dan jadwalkan pengumuman. Beri kategori agar mudah dicari.'],
          ['chat', 'Forum Diskusi', 'Bagikan pertanyaan, foto, video, atau dokumen. Beri like, komentar, balasan, dan mention @teman.'],
          ['gallery', 'Galeri', 'Unggah foto ke album kegiatan, study tour, perpisahan, atau kegiatan sekolah. Cocokkan tanggal dokumentasi.'],
          ['poll', 'Polling & Voting', 'Buat polling kelas, pantau hasil suara secara langsung, dan tutup voting saat sudah selesai.'],
          ['trophy', 'Peringkat & Game', 'Kumpulkan poin dari tantangan dan kuis. Naikkan level serta raih badge prestasi.'],
          ['shield', 'Panel Admin', 'Kelola pengguna, moderasi konten, statistik, log aktivitas, serta cadangkan/pulihkan data kelas.']
        ].map(([ic, t, d]) => `<div class="card card-pad row" style="gap:14px;align-items:flex-start"><span class="stat-ic ic-brand" style="width:42px;height:42px">${Util.icon(ic, 20)}</span><div><div class="strong">${t}</div><div class="small muted" style="margin-top:4px;line-height:1.6">${d}</div></div></div>`).join('')}
      </div>
      <div class="card card-pad stack" style="margin-top:18px">
        <h3>${Util.icon('game', 18)} Pintasan navigasi</h3>
        <div class="small muted">Tekan <code>/</code> untuk fokus ke pencarian, <code>Esc</code> untuk menutup panel. Gunakan menu bawah pada HP untuk berpindah cepat.</div>
      </div>
    </div>

    <div data-panel="kontak" class="hidden">
      <div class="card card-pad stack" style="max-width:620px">
        <h3>${Util.icon('mail', 18)} Formulir kontak</h3>
        <div class="field"><label>Nama</label><input class="input" id="ct-name" value="${Util.esc(App.user().name)}"></div>
        <div class="field"><label>Email</label><input class="input" id="ct-email" value="${Util.esc(App.user().email || '')}"></div>
        <div class="field"><label>Pesan</label><textarea class="textarea" id="ct-msg" placeholder="Tulis pesan untuk pengelola kelas…"></textarea></div>
        <button class="btn btn-primary" data-send-contact>${Util.icon('send', 17)} Kirim pesan</button>
        <div class="small muted">Atau hubungi wali kelas melalui menu Chat.</div>
      </div>
    </div>

    <div data-panel="bug" class="hidden">
      <div class="card card-pad stack" style="max-width:620px">
        <h3>${Util.icon('bug', 18)} Laporkan bug</h3>
        <div class="field"><label>Judul masalah</label><input class="input" id="bg-title" placeholder="mis. Tombol tidak berfungsi"></div>
        <div class="field"><label>Detail</label><textarea class="textarea" id="bg-detail" placeholder="Jelaskan langkahnya dan apa yang terjadi…"></textarea></div>
        <button class="btn btn-primary" data-send-bug>${Util.icon('flag', 17)} Kirim laporan</button>
        <div class="small muted">Laporan masuk ke Panel Admin → Moderasi untuk ditindaklanjuti.</div>
      </div>
    </div>`;

  UI.bindTabs(root);
  root.querySelector('[data-send-contact]').addEventListener('click', () => {
    const name = root.querySelector('#ct-name').value.trim();
    const msg = root.querySelector('#ct-msg').value.trim();
    if (!msg) { Util.toast('Tulis dulu pesanmu.', 'error'); return; }
    DB.get().suggestions.unshift({ id: Util.uid('s'), text: `[Kontak] ${name}: ${msg}`, authorId: App.user().id, anonymous: false, createdAt: new Date().toISOString(), status: 'baru' });
    DB.save(); DB.log('Mengirim pesan kontak');
    Util.toast('Pesan terkirim ke pengelola kelas.', 'success');
    root.querySelector('#ct-msg').value = '';
  });
  root.querySelector('[data-send-bug]').addEventListener('click', () => {
    const title = root.querySelector('#bg-title').value.trim();
    const detail = root.querySelector('#bg-detail').value.trim();
    if (!title) { Util.toast('Isi judul laporan.', 'error'); return; }
    const st = DB.get();
    st.reports = st.reports || [];
    st.reports.unshift({ id: Util.uid('rp'), kind: 'bug', title, detail, reporterId: App.user().id, ts: new Date().toISOString(), status: 'baru' });
    DB.save(); DB.log('Melaporkan bug: ' + title);
    Util.toast('Terima kasih! Laporan bug terkirim.', 'success');
    root.querySelector('#bg-title').value = ''; root.querySelector('#bg-detail').value = '';
  });
};
