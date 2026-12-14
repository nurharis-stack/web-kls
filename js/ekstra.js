/* ================= ELFZWOLF — Peringkat, juegos, admin, integraciones & IA local ================= */

/* ================= PERINGKAT ================= */
Views.leaderboard = (root) => {
  const st = DB.get(); const u = App.user();
  const students = st.users.filter((x) => x.role === 'siswa').sort((a, b) => b.points - a.points);
  const top = students.slice(0, 3);
  const myRank = students.findIndex((s) => s.id === u.id) + 1;
  const podiumOrder = [top[1], top[0], top[2]].filter(Boolean);

  root.innerHTML = `
    ${UI.pageHead('Peringkat & Badge', 'Apresiasi siswa paling aktif dan berprestasi di kelas ELFZWOLF.', '', 'Prestasi')}
    ${u.role === 'siswa' ? `<div class="card card-pad row" style="margin-bottom:20px;gap:14px;background:var(--violet-soft);border-color:transparent">${Util.avatar(u, 48, u.online)}<div><div class="strong">Peringkatmu: #${myRank} dari ${students.length} siswa</div><div class="small muted">Level ${DB.levelOf(u.points)} · ${DB.levelName(DB.levelOf(u.points))} · ${u.points} poin</div></div><button class="btn btn-primary" style="margin-left:auto" data-go-games>${Util.icon('game', 17)} Ikuti tantangan</button></div>` : ''}
    <div class="podium" style="margin-bottom:20px">
      ${podiumOrder.map((s, i) => {
        const rank = s === top[0] ? 1 : s === top[1] ? 2 : 3;
        return `<div class="pod ${rank === 1 ? 'first' : ''}">${Util.avatar(s, rank === 1 ? 62 : 50, s.online)}<div class="pod-name">${Util.esc(s.name)}</div><div class="pod-pts">${s.points} poin</div><div class="pod-rank">#${rank}</div></div>`;
      }).join('')}
    </div>
    <div class="grid g-2">
      <div class="card">
        <div class="card-head"><h3>${Util.icon('trophy', 18)} Klasemen lengkap</h3><span class="muted">${students.length} siswa</span></div>
        <div class="list">
          ${students.map((s, i) => `<div class="list-item rank-${i + 1} ${s.id === u.id ? 'style-highlight' : ''}" ${s.id === u.id ? 'style="background:var(--brand-soft)"' : ''}>
            <span class="rank-badge">${i + 1}</span>${Util.avatar(s, 38, s.online)}
            <div class="li-main"><div class="li-title">${Util.esc(s.name)}${s.id === u.id ? ' <span class="badge badge-brand">Kamu</span>' : ''}</div><div class="li-sub">${Util.esc(s.jabatan || 'Anggota')} · Level ${DB.levelOf(s.points)}</div></div>
            <span class="rank-points">${s.points}</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="stack">
        <div class="card card-pad stack">
          <h3>${Util.icon('star', 18)} Koleksi badge</h3>
          <div class="stack" style="gap:10px">${st.badges.map((b) => `<div class="row" style="gap:12px"><span class="stat-ic ic-${b.color || 'brand'}" style="width:40px;height:40px">${Util.icon(b.icon, 19)}</span><div><div class="strong small">${b.name}</div><div class="small muted">${b.desc}</div></div></div>`).join('')}</div>
        </div>
        <div class="card card-pad stack">
          <h3>${Util.icon('chart', 18)} Level siswa</h3>
          <div class="small muted">Kumpulkan poin dari tantangan, kuis, dan keaktifan di forum.</div>
          <div class="stack" style="gap:6px">${['Pemula','Pelajar','Penjelajah','Mahir','Ahli','Legenda'].map((n, i) => `<div class="row" style="justify-content:space-between"><span class="small">Level ${i + 1} · ${n}</span><span class="small muted">${i * 250}–${i * 250 + 249} poin</span></div>`).join('')}</div>
        </div>
      </div>
    </div>`;
  const g = root.querySelector('[data-go-games]'); if (g) g.addEventListener('click', () => App.go('tantangan'));
};

/* ================= TANTANGAN & GAME ================= */
Views.games = (root) => {
  const st = DB.get(); const u = App.user();
  const prog = DB.progressFor(u.id);

  root.innerHTML = `
    ${UI.pageHead('Tantangan & Game', 'Selesaikan tantangan, ikuti kuis, dan raih poin untuk naik level.', '', 'Gamifikasi')}
    ${UI.tabBar([{ id: 'challenge', label: 'Tantangan' }, { id: 'quiz', label: 'Kuis Pengetahuan' }, { id: 'image', label: 'Tebak Gambar' }, { id: 'wheel', label: 'Roda Keberuntungan' }], 'challenge')}

    <div data-panel="challenge">
      <div class="grid g-2" id="challenge-list"></div>
    </div>
    <div data-panel="quiz" class="hidden">
      <div class="card card-pad" style="max-width:680px;margin:0 auto" id="quiz-area"></div>
    </div>
    <div data-panel="image" class="hidden">
      <div class="card card-pad" style="max-width:680px;margin:0 auto" id="image-area"></div>
    </div>
    <div data-panel="wheel" class="hidden">
      <div class="grid g-2">
        <div class="card card-pad stack" style="align-items:center">
          <div class="wheel-wrap"><div class="wheel-pin"></div><svg class="wheel" id="wheel-svg" viewBox="0 0 300 300" aria-label="Roda keberuntungan"></svg><div class="wheel-center">${Util.icon('wheel', 24)}</div></div>
          <button class="btn btn-primary" data-spin>${Util.icon('play', 17)} Putar roda</button>
          <div class="small muted">Hasil putaran: <strong id="wheel-result">—</strong></div>
        </div>
        <div class="card card-pad stack">
          <h3>${Util.icon('wheel', 18)} Roda keberuntungan kelas</h3>
          <p class="muted small">Gunakan roda ini untuk memilih aktivitas kelas secara acak dan seru. Cocok untuk ice breaking atau pembagian tugas.</p>
          <div class="stack" style="gap:8px">${st.wheel.map((w, i) => `<div class="row"><span class="rank-badge" style="width:26px;height:26px;font-size:11px">${i + 1}</span><span class="small">${Util.esc(w)}</span></div>`).join('')}</div>
        </div>
      </div>
    </div>`;

  UI.bindTabs(root);

  /* --- Tantangan --- */
  const paintChallenges = () => {
    const p = DB.progressFor(u.id);
    root.querySelector('#challenge-list').innerHTML = DB.get().challenges.map((c) => {
      const done = p.challenges.includes(c.id);
      return `<div class="card card-pad stack"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="badge badge-${done ? 'green' : 'amber'}">${done ? 'Selesai' : c.type}</span><h3 style="font-size:16px;font-weight:800;margin-top:8px">${Util.esc(c.title)}</h3></div><span class="badge badge-brand">+${c.points}</span></div>
        <p class="small muted">${Util.esc(c.desc)}</p>
        <div class="row" style="justify-content:space-between"><span class="small muted">${Util.icon('calendar', 13)} ${Util.fmtDate(c.deadline)}</span>
        <button class="btn btn-sm ${done ? '' : 'btn-primary'}" data-ch="${c.id}">${done ? 'Batalkan' : 'Selesaikan'}</button></div></div>`;
    }).join('');
    root.querySelectorAll('[data-ch]').forEach((b) => b.addEventListener('click', () => {
      const c = DB.get().challenges.find((x) => x.id === b.dataset.ch);
      const pr = DB.progressFor(u.id);
      const i = pr.challenges.indexOf(c.id);
      if (i >= 0) { pr.challenges.splice(i, 1); u.points = Math.max(0, u.points - c.points); Util.toast('Tantangan dibatalkan.', 'info'); }
      else { pr.challenges.push(c.id); u.points += c.points; Util.toast(`Tantangan selesai! +${c.points} poin.`, 'success'); }
      DB.save(); DB.log((i >= 0 ? 'Membatalkan' : 'Menyelesaikan') + ' tantangan: ' + c.title); paintChallenges();
    }));
  };
  paintChallenges();

  /* --- Kuis --- */
  const quizArea = root.querySelector('#quiz-area');
  const initQuiz = () => {
    quizArea.innerHTML = `<div class="stack" style="text-align:center;align-items:center"><span class="stat-ic ic-brand" style="width:64px;height:64px">${Util.icon('game', 30)}</span><h2 style="font-size:22px;font-weight:800">Kuis Pengetahuan Umum</h2><p class="muted small">Jawab pertanyaan berikut. Setiap jawaban benar bernilai 10 poin. Skor terbaikmu: <strong>${DB.progressFor(u.id).quizBest}</strong>.</p><button class="btn btn-primary" data-start-quiz>${Util.icon('play', 17)} Mulai kuis</button></div>`;
    quizArea.querySelector('[data-start-quiz]').addEventListener('click', () => startQuiz(quizArea, DB.get().quiz, (score, total) => {
      u.points += score; const pr = DB.progressFor(u.id); pr.quizBest = Math.max(pr.quizBest, score); DB.save(); DB.log(`Menyelesaikan kuis dengan skor ${score}`);
      quizArea.innerHTML = `<div class="stack" style="text-align:center;align-items:center"><span class="stat-ic ic-green" style="width:64px;height:64px">${Util.icon('trophy', 30)}</span><h2 style="font-size:22px;font-weight:800">Skor kamu: ${score}/${total}</h2><p class="muted small">Kamu mendapat +${score} poin. Skor terbaikmu sekarang ${DB.progressFor(u.id).quizBest}.</p><button class="btn btn-primary" data-again>${Util.icon('play', 16)} Main lagi</button></div>`;
      quizArea.querySelector('[data-again]').addEventListener('click', initQuiz);
    }));
  };

  /* --- Tebak gambar --- */
  const imageArea = root.querySelector('#image-area');
  const initImage = () => {
    imageArea.innerHTML = `<div class="stack" style="text-align:center;align-items:center"><span class="stat-ic ic-amber" style="width:64px;height:64px">${Util.icon('camera', 30)}</span><h2 style="font-size:22px;font-weight:800">Tebak Gambar</h2><p class="muted small">Tebak kata dari petunjuk emoji. Setiap jawaban benar +10 poin. Skor terbaik: <strong>${DB.progressFor(u.id).imageQuizBest}</strong>.</p><button class="btn btn-primary" data-start-img>${Util.icon('play', 17)} Mulai</button></div>`;
    imageArea.querySelector('[data-start-img]').addEventListener('click', () => startQuiz(imageArea, DB.get().imageQuiz, (score, total) => {
      u.points += score; const pr = DB.progressFor(u.id); pr.imageQuizBest = Math.max(pr.imageQuizBest, score); DB.save();
      imageArea.innerHTML = `<div class="stack" style="text-align:center;align-items:center"><span class="stat-ic ic-green" style="width:64px;height:64px">${Util.icon('trophy', 30)}</span><h2 style="font-size:22px;font-weight:800">Skor: ${score}/${total}</h2><p class="muted small">+${score} poin. Hebat!</p><button class="btn btn-primary" data-again>${Util.icon('play', 16)} Main lagi</button></div>`;
      imageArea.querySelector('[data-again]').addEventListener('click', initImage);
    }, true));
  };

  initQuiz(); initImage();

  /* --- Roda --- */
  const wheel = st.wheel;
  const svg = root.querySelector('#wheel-svg');
  const seg = 360 / wheel.length;
  const colors = ['#6366f1', '#8b5cf6', '#a855f7', '#7c3aed', '#4f46e5', '#9333ea', '#6d28d9', '#c084fc'];
  const polar = (cx, cy, r, deg) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  let parts = '';
  wheel.forEach((label, i) => {
    const a0 = i * seg, a1 = (i + 1) * seg;
    const [x0, y0] = polar(150, 150, 140, a0);
    const [x1, y1] = polar(150, 150, 140, a1);
    parts += `<path d="M150 150 L${x0.toFixed(1)} ${y0.toFixed(1)} A140 140 0 ${seg > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${colors[i % colors.length]}" stroke="#fff" stroke-width="1.5"/>`;
    const mid = a0 + seg / 2;
    const [tx, ty] = polar(150, 150, 92, mid);
    parts += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#fff" font-size="10.5" font-weight="700" text-anchor="middle" transform="rotate(${mid} ${tx.toFixed(1)} ${ty.toFixed(1)})">${Util.esc(label.length > 16 ? label.slice(0, 15) + '…' : label)}</text>`;
  });
  parts += `<circle cx="150" cy="150" r="140" fill="none" stroke="#fff" stroke-width="4"/>`;
  svg.innerHTML = parts;
  let rotation = 0, spinning = false;
  root.querySelector('[data-spin]').addEventListener('click', () => {
    if (spinning) return; spinning = true;
    const i = Math.floor(Math.random() * wheel.length);
    const targetMod = (360 - (i * seg + seg / 2)) % 360;
    let target = rotation - (rotation % 360) + 360 * 5 + targetMod;
    if (target <= rotation) target += 360;
    rotation = target;
    svg.style.transform = `rotate(${target}deg)`;
    root.querySelector('#wheel-result').textContent = '…';
    setTimeout(() => { root.querySelector('#wheel-result').textContent = wheel[i]; Util.toast('Roda berhenti: ' + wheel[i], 'success'); spinning = false; }, 4300);
  });
};

/* motor de kuis genérico */
function startQuiz(container, questions, onFinish, isImage) {
  let idx = 0, score = 0, locked = false;
  const render = () => {
    const q = questions[idx];
    const total = questions.length;
    container.innerHTML = `<div class="stack">
      <div class="row" style="justify-content:space-between"><span class="badge badge-brand">Soal ${idx + 1}/${total}</span><span class="badge badge-gray">Skor ${score}</span></div>
      <div class="progress"><span style="width:${(idx / total) * 100}%"></span></div>
      ${isImage ? `<div style="text-align:center;font-size:54px;padding:18px 0">${q.clue}</div><h3 style="text-align:center;font-size:18px;font-weight:800">Tebak gambar di atas</h3>` : `<h3 style="font-size:18px;font-weight:800;margin-top:6px">${Util.esc(q.q)}</h3>`}
      <div id="quiz-opts">${q.options.map((o, i) => `<button class="quiz-opt" data-qi="${i}">${Util.esc(o)}</button>`).join('')}</div>
      <div id="quiz-next"></div>
    </div>`;
    container.querySelectorAll('[data-qi]').forEach((b) => b.addEventListener('click', () => {
      if (locked) return; locked = true;
      const pick = Number(b.dataset.qi);
      const correct = pick === q.answer;
      container.querySelectorAll('[data-qi]').forEach((el) => {
        const i = Number(el.dataset.qi);
        if (i === q.answer) el.classList.add('correct');
        else if (i === pick) el.classList.add('wrong');
      });
      if (correct) score += 10;
      const nb = container.querySelector('#quiz-next');
      nb.innerHTML = `<button class="btn btn-primary btn-block" data-next>${idx < total - 1 ? 'Lanjut' : 'Lihat hasil'}</button>`;
      nb.querySelector('[data-next]').addEventListener('click', () => {
        idx++; locked = false;
        if (idx < total) render(); else onFinish(score, total * 10);
      });
    }));
  };
  render();
}

/* ================= ADMIN ================= */
Views.admin = (root) => {
  const st = DB.get(); const u = App.user();
  const students = st.users.filter((x) => x.role === 'siswa');
  const teachers = st.users.filter((x) => x.role === 'guru');
  const reports = st.reports || [];

  root.innerHTML = `
    ${UI.pageHead('Panel Admin', 'Kelola pengguna, moderasi, statistik, dan pengaturan kelas.', '', 'Administrator')}
    ${UI.tabBar([{ id: 'ring', label: 'Ringkasan' }, { id: 'users', label: 'Pengguna' }, { id: 'mod', label: 'Moderasi' }, { id: 'log', label: 'Aktivitas' }, { id: 'stat', label: 'Statistik' }, { id: 'cfg', label: 'Pengaturan Kelas' }, { id: 'backup', label: 'Cadangan' }], 'ring')}

    <div data-panel="ring">
      <div class="grid g-4">
        ${UI.stat('users', students.length, 'Siswa', 'ic-brand')}
        ${UI.stat('book', teachers.length, 'Guru', 'ic-sky')}
        ${UI.stat('megaphone', st.announcements.length, 'Pengumuman', 'ic-amber')}
        ${UI.stat('chat', st.posts.length, 'Diskusi forum', 'ic-green')}
        ${UI.stat('gallery', st.albums.reduce((n, a) => n + a.photos.length, 0), 'Foto galeri', 'ic-rose')}
        ${UI.stat('poll', st.polls.length, 'Polling', 'ic-brand')}
        ${UI.stat('mail', st.suggestions.length, 'Saran masuk', 'ic-sky')}
        ${UI.stat('flag', reports.length, 'Laporan konten', 'ic-rose')}
      </div>
    </div>

    <div data-panel="users" class="hidden">
      <div class="card">
        <div class="card-head"><h3>${Util.icon('users', 18)} Pengguna (${st.users.length})</h3><button class="btn btn-sm btn-primary" data-add-user>${Util.icon('plus', 15)} Tambah</button></div>
        <div class="table-wrap" style="border:none;border-radius:0">
          <table class="tbl"><thead><tr><th>Nama</th><th>Username</th><th>Peran</th><th>Jabatan</th><th>Poin</th><th></th></tr></thead>
          <tbody>${st.users.map((x) => `<tr><td class="strong">${Util.esc(x.name)}</td><td>@${Util.esc(x.username)}</td><td>${UI.roleBadge(x.role)}</td><td>${Util.esc(x.jabatan || '-')}</td><td>${x.points}</td><td><div class="row" style="gap:4px"><button class="icon-btn btn-sm" data-edit-user="${x.id}" aria-label="Edit">${Util.icon('edit', 15)}</button>${x.id !== u.id ? `<button class="icon-btn btn-sm" data-del-user="${x.id}" aria-label="Hapus">${Util.icon('trash', 15)}</button>` : ''}</div></td></tr>`).join('')}</tbody></table>
        </div>
      </div>
    </div>

    <div data-panel="mod" class="hidden">
      <div class="grid g-2">
        <div class="card">
          <div class="card-head"><h3>${Util.icon('flag', 18)} Laporan konten</h3><span class="badge badge-gray">${reports.length}</span></div>
          <div class="list">${reports.length ? reports.map((r) => `<div class="list-item" style="align-items:flex-start"><span class="stat-ic ic-rose" style="width:36px;height:36px">${Util.icon(r.kind === 'bug' ? 'bug' : 'flag', 16)}</span><div class="li-main"><div class="li-title" style="white-space:normal">${Util.esc(r.title)}</div><div class="li-sub">${Util.esc(r.detail)} · ${Util.esc(K.nameOf(r.reporterId))} · ${Util.timeAgo(r.ts)}</div></div><button class="act" data-del-report="${r.id}" style="color:var(--danger)">${Util.icon('check', 15)} Selesai</button></div>`).join('') : UI.empty('flag', 'Tidak ada laporan')}</div>
        </div>
        <div class="card">
          <div class="card-head"><h3>${Util.icon('comment', 18)} Moderasi komentar</h3></div>
          <div class="list" style="max-height:420px;overflow:auto">${renderModComments()}</div>
        </div>
      </div>
    </div>

    <div data-panel="log" class="hidden">
      <div class="card">
        <div class="card-head"><h3>${Util.icon('clock', 18)} Log aktivitas</h3><span class="muted">${st.activities.length} entri</span></div>
        <div class="list">${st.activities.map((a) => `<div class="list-item"><div class="li-main"><div class="li-title">${Util.esc(K.nameOf(a.userId))}</div><div class="li-sub">${Util.esc(a.action)}</div></div><span class="small muted">${Util.fmtDateTime(a.ts)}</span></div>`).join('') || UI.empty('clock', 'Belum ada aktivitas')}</div>
      </div>
    </div>

    <div data-panel="stat" class="hidden">
      <div class="grid g-2">
        <div class="card card-pad stack"><h3>${Util.icon('chart', 18)} Penggunaan website</h3>
          <div class="info-grid"><div class="info-item"><div class="ii-label">Total kunjungan</div><div class="ii-val">${st.stats.visits}</div></div><div class="info-item"><div class="ii-label">Sejak</div><div class="ii-val">${Util.fmtDate(st.stats.startedAt)}</div></div><div class="info-item"><div class="ii-label">Total poin kelas</div><div class="ii-val">${Util.fmtNum(students.reduce((n, s) => n + s.points, 0))}</div></div><div class="info-item"><div class="ii-label">Rata-rata poin</div><div class="ii-val">${students.length ? Math.round(students.reduce((n, s) => n + s.points, 0) / students.length) : 0}</div></div></div>
        </div>
        <div class="card card-pad stack"><h3>${Util.icon('chat', 18)} Diskusi per kategori</h3>
          ${(() => { const map = {}; st.posts.forEach((p) => { map[p.category] = (map[p.category] || 0) + 1; }); const max = Math.max(1, ...Object.values(map)); return Object.entries(map).map(([k, v]) => `<div><div class="row" style="justify-content:space-between"><span class="small strong">${Util.esc(k)}</span><span class="small muted">${v}</span></div><div class="progress" style="margin-top:4px"><span style="width:${v / max * 100}%"></span></div></div>`).join('') || '<div class="small muted">Belum ada data.</div>'; })()}
        </div>
      </div>
    </div>

    <div data-panel="cfg" class="hidden">
      <div class="card card-pad stack">
        <h3>${Util.icon('settings', 18)} Pengaturan kelas</h3>
        <div class="grid g-2">
          <div class="field"><label>Nama kelas</label><input class="input" id="cfg-name" value="${Util.esc(st.classInfo.name)}"></div>
          <div class="field"><label>Tingkat</label><input class="input" id="cfg-level" value="${Util.esc(st.classInfo.level)}"></div>
          <div class="field"><label>Sekolah</label><input class="input" id="cfg-school" value="${Util.esc(st.classInfo.school)}"></div>
          <div class="field"><label>Ruang kelas</label><input class="input" id="cfg-room" value="${Util.esc(st.classInfo.room || '')}"></div>
          <div class="field"><label>Wali kelas</label><input class="input" id="cfg-wali" value="${Util.esc(st.classInfo.waliKelas)}"></div>
          <div class="field"><label>Ketua kelas</label><input class="input" id="cfg-ketua" value="${Util.esc(st.classInfo.ketua)}"></div>
          <div class="field"><label>Wakil ketua</label><input class="input" id="cfg-wakil" value="${Util.esc(st.classInfo.wakil)}"></div>
          <div class="field"><label>Motto</label><input class="input" id="cfg-motto" value="${Util.esc(st.classInfo.motto)}"></div>
          <div class="field" style="grid-column:1/-1"><label>Yel-yel</label><input class="input" id="cfg-yel" value="${Util.esc(st.classInfo.yel)}"></div>
          <div class="field"><label>Kehadiran (%)</label><input class="input" type="number" id="cfg-att" value="${st.classInfo.attendanceRate ?? 96}"></div>
          <div class="field"><label>Tugas selesai (%)</label><input class="input" type="number" id="cfg-task" value="${st.classInfo.weeklyTaskDone ?? 84}"></div>
          <div class="field" style="grid-column:1/-1"><label>Sejarah kelas</label><textarea class="textarea" id="cfg-history" style="min-height:90px">${Util.esc(st.classInfo.history)}</textarea></div>
          <div class="field" style="grid-column:1/-1"><label>Visi</label><input class="input" id="cfg-vision" value="${Util.esc(st.classInfo.vision)}"></div>
          <div class="field" style="grid-column:1/-1"><label>Misi (satu per baris)</label><textarea class="textarea" id="cfg-missions" style="min-height:90px">${Util.esc(st.classInfo.missions.join('\n'))}</textarea></div>
        </div>
        <label class="row small strong" style="gap:8px;cursor:pointer"><input type="checkbox" id="cfg-maint" ${st.maintenance ? 'checked' : ''}> Aktifkan mode maintenance (hanya admin bisa masuk)</label>
        <button class="btn btn-primary" data-save-cfg>${Util.icon('check', 17)} Simpan pengaturan</button>
      </div>
    </div>

    <div data-panel="backup" class="hidden">
      <div class="grid g-2">
        <div class="card card-pad stack">
          <h3>${Util.icon('database', 18)} Cadangkan data</h3>
          <p class="small muted">Unduh seluruh data kelas (pengguna, pengumuman, forum, galeri, polling) sebagai berkas JSON.</p>
          <button class="btn btn-primary" data-export>${Util.icon('download', 16)} Unduh cadangan</button>
        </div>
        <div class="card card-pad stack">
          <h3>${Util.icon('download', 18)} Pulihkan data</h3>
          <p class="small muted">Pilih berkas cadangan JSON untuk memulihkan data. Tindakan ini menimpa data saat ini.</p>
          <input type="file" id="import-file" class="input" accept="application/json,.json">
          <button class="btn" data-import>${Util.icon('check', 16)} Pulihkan</button>
        </div>
        <div class="card card-pad stack" style="border-color:var(--danger)">
          <h3 style="color:var(--danger)">${Util.icon('trash', 18)} Zona berbahaya</h3>
          <p class="small muted">Kembalikan seluruh data ke kondisi contoh awal.</p>
          <button class="btn btn-danger" data-reset-all>Reset semua data</button>
        </div>
      </div>
    </div>`;

  UI.bindTabs(root);

  /* usuarios */
  const paint = () => App.refresh();
  root.querySelector('[data-add-user]').addEventListener('click', () => openUserForm());
  root.querySelectorAll('[data-edit-user]').forEach((b) => b.addEventListener('click', () => openUserForm(b.dataset.editUser)));
  root.querySelectorAll('[data-del-user]').forEach((b) => b.addEventListener('click', async () => {
    const x = DB.getUser(b.dataset.delUser);
    if (await Util.confirmDialog('Hapus pengguna?', `Akun ${x.name} akan dihapus permanen.`, true)) { const s = DB.get(); s.users = s.users.filter((y) => y.id !== x.id); DB.save(); DB.log('Menghapus pengguna: ' + x.name, u.id); paint(); }
  }));
  /* moderación */
  root.querySelectorAll('[data-del-report]').forEach((b) => b.addEventListener('click', () => { const s = DB.get(); s.reports = (s.reports || []).filter((r) => r.id !== b.dataset.delReport); DB.save(); paint(); }));
  root.querySelectorAll('[data-del-comment]').forEach((b) => b.addEventListener('click', () => {
    const [kind, parentId, cid] = b.dataset.delComment.split('|');
    const s = DB.get();
    const parent = kind === 'an' ? s.announcements.find((x) => x.id === parentId) : s.posts.find((x) => x.id === parentId);
    if (parent) { parent.comments = parent.comments.filter((c) => c.id !== cid); DB.save(); DB.log('Menghapus komentar', u.id); paint(); }
  }));
  /* configuración */
  root.querySelector('[data-save-cfg]').addEventListener('click', () => {
    const ci = DB.get().classInfo;
    ci.name = root.querySelector('#cfg-name').value.trim() || ci.name;
    ci.level = root.querySelector('#cfg-level').value.trim() || ci.level;
    ci.school = root.querySelector('#cfg-school').value.trim();
    ci.room = root.querySelector('#cfg-room').value.trim();
    ci.waliKelas = root.querySelector('#cfg-wali').value.trim();
    ci.ketua = root.querySelector('#cfg-ketua').value.trim();
    ci.wakil = root.querySelector('#cfg-wakil').value.trim();
    ci.motto = root.querySelector('#cfg-motto').value.trim();
    ci.yel = root.querySelector('#cfg-yel').value.trim();
    ci.attendanceRate = Number(root.querySelector('#cfg-att').value) || 0;
    ci.weeklyTaskDone = Number(root.querySelector('#cfg-task').value) || 0;
    ci.history = root.querySelector('#cfg-history').value.trim();
    ci.vision = root.querySelector('#cfg-vision').value.trim();
    ci.missions = root.querySelector('#cfg-missions').value.split('\n').map((s) => s.trim()).filter(Boolean);
    ci.fullName = 'Kelas ' + ci.level + ' ' + ci.name;
    DB.get().maintenance = root.querySelector('#cfg-maint').checked;
    DB.save(); DB.log('Memperbarui pengaturan kelas', u.id); Util.toast('Pengaturan kelas disimpan.', 'success');
  });
  /* backup */
  root.querySelector('[data-export]').addEventListener('click', () => { Util.download('elfzwolf-backup-' + new Date().toISOString().slice(0, 10) + '.json', DB.exportData()); Util.toast('Cadangan diunduh.', 'success'); });
  root.querySelector('[data-import]').addEventListener('click', () => {
    const f = root.querySelector('#import-file').files[0];
    if (!f) { Util.toast('Pilih berkas cadangan dulu.', 'error'); return; }
    const r = new FileReader();
    r.onload = () => { try { DB.importData(JSON.parse(r.result)); Util.toast('Data dipulihkan.', 'success'); App.refresh(); } catch (e) { Util.toast('Berkas tidak valid: ' + e.message, 'error'); } };
    r.readAsText(f);
  });
  root.querySelector('[data-reset-all]').addEventListener('click', async () => { if (await Util.confirmDialog('Reset semua data?', 'Seluruh data kembali ke contoh awal. Tidak bisa dibatalkan.', true)) { DB.reset(); App.renderAuth(); } });

  function renderModComments() {
    const s = DB.get();
    const items = [];
    s.announcements.forEach((a) => a.comments.forEach((c) => items.push({ kind: 'an', pid: a.id, c, label: a.title })));
    s.posts.forEach((p) => p.comments.forEach((c) => items.push({ kind: 'fo', pid: p.id, c, label: p.title })));
    items.sort((a, b) => new Date(b.c.createdAt) - new Date(a.c.createdAt));
    return items.slice(0, 40).map((it) => `<div class="list-item" style="align-items:flex-start"><div class="li-main"><div class="li-title" style="white-space:normal">${Util.esc(it.c.body.slice(0, 120))}</div><div class="li-sub">pada "${Util.esc(it.label)}" · ${Util.esc(K.nameOf(it.c.authorId))}</div></div><button class="act" data-del-comment="${it.kind}|${it.pid}|${it.c.id}" style="color:var(--danger)">${Util.icon('trash', 15)}</button></div>`).join('') || UI.empty('comment', 'Tidak ada komentar');
  }
};

function openUserForm(id) {
  const st = DB.get(); const existing = id ? DB.getUser(id) : null;
  Util.modal({
    title: existing ? 'Edit pengguna' : 'Tambah pengguna', wide: true,
    body: `<div class="grid g-2">
      <div class="field"><label>Nama lengkap</label><input class="input" id="uf-name" value="${existing ? Util.esc(existing.name) : ''}"></div>
      <div class="field"><label>Username</label><input class="input" id="uf-user" value="${existing ? Util.esc(existing.username) : ''}" ${existing ? 'disabled' : ''}></div>
      <div class="field"><label>Peran</label><select class="select" id="uf-role"><option value="siswa" ${existing && existing.role === 'siswa' ? 'selected' : ''}>Siswa</option><option value="guru" ${existing && existing.role === 'guru' ? 'selected' : ''}>Guru</option><option value="admin" ${existing && existing.role === 'admin' ? 'selected' : ''}>Administrator</option></select></div>
      <div class="field"><label>Jabatan</label><input class="input" id="uf-jab" value="${existing ? Util.esc(existing.jabatan || '') : 'Anggota'}"></div>
      <div class="field"><label>Poin</label><input class="input" type="number" id="uf-points" value="${existing ? existing.points : 0}"></div>
      <div class="field"><label>Kata sandi ${existing ? '(isi untuk reset)' : ''}</label><input class="input" id="uf-pass" placeholder="••••••"></div>
    </div>`,
    footer: `<button class="btn" data-close>Batal</button><button class="btn btn-primary" data-save>${Util.icon('check', 16)} Simpan</button>`,
    onMount: (el, close) => el.querySelector('[data-save]').addEventListener('click', () => {
      const name = el.querySelector('#uf-name').value.trim();
      const username = el.querySelector('#uf-user').value.trim();
      const role = el.querySelector('#uf-role').value;
      const jab = el.querySelector('#uf-jab').value.trim();
      const points = Number(el.querySelector('#uf-points').value) || 0;
      const pass = el.querySelector('#uf-pass').value;
      if (!name) { Util.toast('Nama wajib diisi.', 'error'); return; }
      const st2 = DB.get();
      if (existing) {
        existing.name = name; existing.role = role; existing.jabatan = jab; existing.points = points;
        if (pass) existing.password = pass;
      } else {
        if (!username || st2.users.some((x) => x.username.toLowerCase() === username.toLowerCase())) { Util.toast('Username wajib dan unik.', 'error'); return; }
        st2.users.push({ id: Util.uid('u'), username, password: pass || 'siswa123', name, role, jabatan: jab || 'Anggota', nis: '', gender: '-', email: username + '@elfzwolf.sch.id', bio: '', motto: '', points, badges: [], online: false, avatar: null });
      }
      DB.save(); DB.log((existing ? 'Mengedit' : 'Menambah') + ' pengguna: ' + name, App.user().id); Util.toast('Pengguna disimpan.', 'success'); close(); App.refresh();
    })
  });
}

/* ================= INTEGRASI & IA ================= */
Views.integrations = (root) => {
  const st = DB.get(); const ci = st.classInfo;
  const integrations = [
    { id: 'drive', name: 'Google Drive', icon: 'database', desc: 'Simpan dokumen dan foto kelas ke Drive.' },
    { id: 'calendar', name: 'Google Calendar', icon: 'calendar', desc: 'Sinkronkan jadwal dan kegiatan kelas.' },
    { id: 'meet', name: 'Google Meet', icon: 'video', desc: 'Buat tautan kelas daring langsung dari web.' },
    { id: 'zoom', name: 'Zoom', icon: 'video', desc: 'Jadwalkan pertemuan Zoom untuk kelas.' },
    { id: 'wa', name: 'WhatsApp', icon: 'phone', desc: 'Bagikan pengumuman ke grup WhatsApp kelas.' }
  ];
  const online = window.Store && Store.enabled;
  const stRemote = window.Store ? Store.status : 'not-configured';
  const bannerBg = stRemote === 'connected' ? 'rgba(16,185,129,.10)' : stRemote === 'table-missing' ? 'rgba(245,158,11,.12)' : 'var(--violet-soft)';
  const bannerIc = stRemote === 'connected' ? 'ic-green' : stRemote === 'table-missing' ? 'ic-amber' : 'ic-brand';
  const bannerTitle = stRemote === 'connected' ? 'Mode online aktif.' : stRemote === 'table-missing' ? 'Tabel Supabase belum dibuat.' : online ? 'Sinkronisasi siap.' : 'Mode lokal aktif.';
  const bannerMsg = stRemote === 'connected'
    ? 'Data kelas tersinkron ke Supabase (bisa diakses bersama lewat link GitHub Pages).'
    : stRemote === 'table-missing'
      ? 'Config Supabase sudah terisi, tetapi tabel public.elfzwolf_store belum ada. Jalankan isi file supabase/setup-store.sql di Supabase SQL Editor.'
      : online
        ? 'Config Supabase terisi. Klik "Sinkron sekarang" untuk memeriksa sambungan server.'
        : 'Data masih tersimpan di perangkat ini. Isi konfigurasi Supabase di bawah agar bisa diakses orang lain.';
  const badgeCls = stRemote === 'connected' ? 'badge-green' : stRemote === 'table-missing' ? 'badge-amber' : online ? 'badge-sky' : 'badge-gray';
  const badgeText = stRemote === 'connected' ? 'Tersambung' : stRemote === 'table-missing' ? 'Perlu tabel SQL' : online ? 'Siap dicek' : 'Belum disambung';
  root.innerHTML = `
    ${UI.pageHead('Integrasi & AI', 'Hubungkan layanan eksternal dan gunakan asisten belajar lokal.', '', 'Lanjutan')}
    <div class="card card-pad" style="margin-bottom:20px;background:${bannerBg};border-color:transparent">
      <div class="row" style="gap:12px"><span class="stat-ic ${bannerIc}" style="width:42px;height:42px">${Util.icon(stRemote === 'connected' ? 'check' : 'shield', 20)}</span>
      <div class="small"><strong>${bannerTitle}</strong> ${bannerMsg}</div></div>
    </div>

    <div class="card card-pad stack" style="margin-bottom:20px">
      <div class="row" style="justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div><h3 style="font-size:16px;font-weight:800">${Util.icon('database', 18)} Biar bisa dipakai orang lain (online)</h3><div class="small muted">Isi URL & anon key Supabase. Setelah diisi, buka web ini lewat link yang sama (GitHub Pages) — data akan tersinkron.</div></div>
        <span class="badge ${badgeCls}">${badgeText}</span>
      </div>
      <div class="grid g-2">
        <div class="field"><label>Supabase URL</label><input class="input" id="cfg-supa-url" placeholder="https://xxxx.supabase.co" value="${Util.esc((window.APP_CONFIG && APP_CONFIG.SUPABASE_URL) || '')}"></div>
        <div class="field"><label>Supabase Anon Key</label><input class="input" id="cfg-supa-key" placeholder="eyJ..." value="${Util.esc((window.APP_CONFIG && APP_CONFIG.SUPABASE_ANON_KEY) || '')}"></div>
      </div>
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <button class="btn btn-primary" data-save-supa>${Util.icon('check', 16)} Simpan & sambungkan</button>
        <button class="btn" data-sync-now>${Util.icon('refresh', 16)} Sinkron sekarang</button>
        <button class="btn" data-copy-cfg>${Util.icon('copy', 16)} Salin config</button>
        <button class="btn" data-copy-link>${Util.icon('link', 16)} Salin link web</button>
        <button class="btn" data-supabase>Panduan Supabase</button>
      </div>
      <div class="small muted">Kunci anon aman dipakai di web publik (pakai Row Level Security di Supabase). Jangan pakai service_role key.</div>
    </div>

    <h3 style="font-size:16px;font-weight:800;margin-bottom:12px">${Util.icon('link', 18)} Layanan eksternal</h3>
    <div class="grid g-3" style="margin-bottom:24px">
      ${integrations.map((it) => `<div class="card card-pad stack"><div class="row" style="gap:10px"><span class="stat-ic ic-brand" style="width:40px;height:40px">${Util.icon(it.icon, 19)}</span><div><div class="strong">${it.name}</div><div class="small muted">${it.desc}</div></div></div><div class="row" style="justify-content:space-between"><span class="badge badge-gray">Belum terhubung</span><button class="btn btn-sm" data-connect="${it.name}">Hubungkan</button></div></div>`).join('')}
      <div class="card card-pad stack"><div class="row" style="gap:10px"><span class="stat-ic ic-sky" style="width:40px;height:40px">${Util.icon('link', 19)}</span><div><div class="strong">Domain kustom</div><div class="small muted">Gunakan alamat seperti elfzwolf.sch.id.</div></div></div><div class="row" style="justify-content:space-between"><span class="badge badge-gray">Opsional</span><button class="btn btn-sm" data-domain>Panduan</button></div></div>
    </div>

    <h3 style="font-size:16px;font-weight:800;margin-bottom:12px">${Util.icon('sparkles', 18)} AI Asisten Belajar (lokal)</h3>
    <div class="grid g-2">
      <div class="card" style="display:flex;flex-direction:column;min-height:420px">
        <div class="card-head"><h3>${Util.icon('chat', 18)} Chatbot belajar</h3><span class="badge badge-gray">lokal</span></div>
        <div class="chat-scroll" id="ai-scroll" style="flex:1;max-height:340px"><div class="bubble"><div class="b-author">Asisten ELFZWOLF</div>Halo ${Util.esc(App.user().name.split(' ')[0])}! Aku asisten belajar lokal. Tanyakan tips belajar, cara fokus, atau minta ringkasan. Aku tidak butuh internet.</div></div>
        <form class="chat-input" id="ai-form">${Util.avatar(App.user(), 32)}<input class="input" placeholder="Tanya sesuatu…"><button class="btn btn-primary btn-icon" aria-label="Kirim">${Util.icon('send', 16)}</button></form>
      </div>
      <div class="stack">
        <div class="card card-pad stack">
          <h3>${Util.icon('doc', 18)} Rangkuman materi</h3>
          <textarea class="textarea" id="ai-sum-in" placeholder="Tempel materi atau catatan pelajaran di sini…" style="min-height:90px"></textarea>
          <button class="btn btn-soft" data-sum>${Util.icon('sparkles', 16)} Buat rangkuman</button>
          <div class="small" id="ai-sum-out" style="display:none;background:var(--surface-2);padding:12px;border-radius:12px;line-height:1.7"></div>
        </div>
        <div class="card card-pad stack">
          <h3>${Util.icon('book', 18)} Pembuat soal latihan</h3>
          <textarea class="textarea" id="ai-q-in" placeholder="Tempel materi, lalu AI lokal akan membuat soal isian…" style="min-height:80px"></textarea>
          <button class="btn btn-soft" data-mkq>${Util.icon('edit', 16)} Buat soal</button>
          <div class="small" id="ai-q-out" style="display:none"></div>
        </div>
      </div>
    </div>

    <div class="card card-pad stack" style="margin-top:20px">
      <h3>${Util.icon('help', 18)} Chatbot informasi kelas</h3>
      <form class="comment-form" id="info-form"><input class="input" placeholder="mis. jadwal hari ini, siapa wali kelas, pengumuman terbaru…"><button class="btn btn-primary btn-icon" aria-label="Tanya">${Util.icon('send', 16)}</button></form>
      <div class="small" id="info-out" style="background:var(--surface-2);padding:12px;border-radius:12px;display:none;line-height:1.7"></div>
    </div>`;

  root.querySelectorAll('[data-connect]').forEach((b) => b.addEventListener('click', () => Util.modal({
    title: 'Hubungkan ' + b.dataset.connect,
    body: `<div class="stack"><p class="small muted">Untuk mengaktifkan ${b.dataset.connect}, kamu perlu akun resmi layanan tersebut dan kunci API / OAuth Client ID. Langkah umum:</p><ol style="padding-left:20px;line-height:1.9;font-size:14px"><li>Buat proyek di dashboard penyedia (mis. console.cloud.google.com).</li><li>Aktifkan layanan dan buat kredensial API/OAuth.</li><li>Simpan kunci di pengaturan environment (jangan di kode publik).</li><li>Hubungkan tombol aksi ke API tersebut.</li></ol><p class="small muted">Karena website ini statis, kunci rahasia tidak boleh ditanam di sini. Gunakan backend perantara atau BaaS.</p></div>`
  })));
  root.querySelector('[data-supabase]').addEventListener('click', () => Util.modal({
    title: 'Panduan online (Supabase + GitHub Pages)',
    wide: true,
    body: `<div class="stack small" style="line-height:1.8">
      <p><strong>Tujuan:</strong> semua orang bisa buka link yang sama dan datanya tersinkron.</p>
      <ol style="padding-left:20px">
        <li>Buka <strong>supabase.com</strong> → buat project (gratis).</li>
        <li>Masuk ke <strong>SQL Editor</strong> lalu jalankan SQL ini (sama dengan <code>supabase/setup-store.sql</code>):
          <pre style="white-space:pre-wrap;background:var(--surface-2);padding:10px;border-radius:10px;margin-top:6px">create table if not exists public.elfzwolf_store (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.elfzwolf_store enable row level security;
drop policy if exists "elfzwolf_store_select" on public.elfzwolf_store;
create policy "elfzwolf_store_select" on public.elfzwolf_store for select using (true);
drop policy if exists "elfzwolf_store_insert" on public.elfzwolf_store;
create policy "elfzwolf_store_insert" on public.elfzwolf_store for insert with check (true);
drop policy if exists "elfzwolf_store_update" on public.elfzwolf_store;
create policy "elfzwolf_store_update" on public.elfzwolf_store for update using (true) with check (true);</pre>
        </li>
        <li>Di Supabase: <strong>Project Settings → API</strong>. Salin <em>Project URL</em> dan <em>anon public key</em>.</li>
        <li>Tempel di kolom di atas, lalu klik <strong>Simpan & sambungkan</strong>. (Atau edit <code>js/config.js</code>.)</li>
        <li>Upload/push proyek ini ke GitHub, lalu aktifkan <strong>GitHub Pages</strong> (Settings → Pages → Deploy from branch). Bagikan link Pages-nya ke kelas.</li>
      </ol>
      <p class="muted">Catatan: aturan di atas bersifat terbuka agar mudah dipakai kelas. Untuk keamanan lebih ketat, pakai Supabase Auth + policy per pengguna.</p>
    </div>`
  }));
  const saveSupa = root.querySelector('[data-save-supa]');
  if (saveSupa) saveSupa.addEventListener('click', async () => {
    const url = root.querySelector('#cfg-supa-url').value.trim().replace(/\/+$/, '');
    const key = root.querySelector('#cfg-supa-key').value.trim();
    if (!url || !key) { Util.toast('Isi URL dan anon key dulu.', 'error'); return; }
    window.APP_CONFIG = Object.assign(window.APP_CONFIG || {}, { SUPABASE_URL: url, SUPABASE_ANON_KEY: key, SUPABASE_TABLE: (window.APP_CONFIG && APP_CONFIG.SUPABASE_TABLE) || 'elfzwolf_store', SUPABASE_ROW_ID: (window.APP_CONFIG && APP_CONFIG.SUPABASE_ROW_ID) || 'kelas-xi-elfzwolf' });
    try { localStorage.setItem('elfzwolf_remote_cfg', JSON.stringify({ SUPABASE_URL: url, SUPABASE_ANON_KEY: key })); } catch (e) {}
    try {
      const existing = await Store.load();
      if (existing && existing.ok && existing.empty) {
        await DB.pushRemote();
        Util.toast('Tersambung. Data lokal dipublikasikan ke server.', 'success');
      } else if (existing && existing.ok && existing.data) {
        await DB.pullRemote();
        Util.toast('Tersambung. Data dari server dimuat.', 'success');
      } else {
        Util.toast('Tersimpan, tapi gagal memeriksa server. Cek URL/key/tabel.', 'error');
      }
      App.refresh();
    } catch (e) {
      if (e && e.reason === 'table-missing') Util.toast('Tabel elfzwolf_store belum ada. Jalankan supabase/setup-store.sql di SQL Editor.', 'error', 5000);
      else Util.toast('Gagal menyambung: ' + (e.message || e), 'error');
      App.refresh();
    }
  });
  const syncNow = root.querySelector('[data-sync-now]');
  if (syncNow) syncNow.addEventListener('click', async () => {
    syncNow.disabled = true;
    const res = await App.syncRemote(false, true);
    syncNow.disabled = false;
    if (!res || !res.ok) return;
  });
  const copyCfg = root.querySelector('[data-copy-cfg]');
  if (copyCfg) copyCfg.addEventListener('click', async () => {
    const url = (root.querySelector('#cfg-supa-url').value || '').trim();
    const key = (root.querySelector('#cfg-supa-key').value || '').trim();
    const text = `window.APP_CONFIG = { SUPABASE_URL: '${url}', SUPABASE_ANON_KEY: '${key}', SUPABASE_TABLE: 'elfzwolf_store', SUPABASE_ROW_ID: 'kelas-xi-elfzwolf' };`;
    try { await navigator.clipboard.writeText(text); Util.toast('Config disalin. Tempel ke js/config.js.', 'success'); }
    catch (e) { Util.download('config.js', text, 'text/javascript'); Util.toast('Config diunduh sebagai file.', 'success'); }
  });
  const copyLink = root.querySelector('[data-copy-link]');
  if (copyLink) copyLink.addEventListener('click', async () => {
    const link = location.href.split('#')[0];
    try { await navigator.clipboard.writeText(link); Util.toast('Link disalin.', 'success'); }
    catch (e) { Util.toast(link, 'info', 5000); }
  });
  root.querySelector('[data-domain]').addEventListener('click', () => Util.modal({
    title: 'Domain kustom',
    body: `<div class="stack"><p class="small">Jika memakai GitHub Pages, kamu bisa menambahkan domain sendiri:</p><ol style="padding-left:20px;line-height:1.9;font-size:14px"><li>Beli domain (mis. elfzwolf.sch.id) dari registrar.</li><li>Buat berkas CNAME berisi domainmu di repo.</li><li>Atur DNS (CNAME ke <code>username.github.io</code>).</li><li>Aktifkan HTTPS di pengaturan Pages.</li></ol></div>`
  }));

  /* AI chatbot local */
  const aiScroll = root.querySelector('#ai-scroll');
  const addBubble = (who, text, me) => {
    const d = document.createElement('div'); d.className = 'bubble' + (me ? ' me' : '');
    d.innerHTML = (me ? '' : `<div class="b-author">${who}</div>`) + Util.highlight(Util.esc(text).replace(/\n/g, '<br>'));
    aiScroll.appendChild(d); aiScroll.scrollTop = aiScroll.scrollHeight;
  };
  root.querySelector('#ai-form').addEventListener('submit', (e) => {
    e.preventDefault(); const inp = e.target.querySelector('input'); const q = inp.value.trim(); if (!q) return;
    addBubble('', q, true); inp.value = '';
    setTimeout(() => addBubble('Asisten ELFZWOLF', answerStudy(q)), 350);
  });
  root.querySelector('[data-sum]').addEventListener('click', () => {
    const text = root.querySelector('#ai-sum-in').value.trim();
    if (text.length < 40) { Util.toast('Tempel materi yang lebih panjang (min 40 karakter).', 'error'); return; }
    const out = root.querySelector('#ai-sum-out'); out.style.display = 'block';
    out.innerHTML = `<strong>Rangkuman:</strong><br>${Util.esc(summarize(text)).replace(/\n/g, '<br>')}`;
  });
  root.querySelector('[data-mkq]').addEventListener('click', () => {
    const text = root.querySelector('#ai-q-in').value.trim();
    if (text.length < 40) { Util.toast('Tempel materi yang lebih panjang dulu.', 'error'); return; }
    root.querySelector('#ai-q-out').style.display = 'block';
    root.querySelector('#ai-q-out').innerHTML = makeQuestions(text);
  });
  root.querySelector('#info-form').addEventListener('submit', (e) => {
    e.preventDefault(); const inp = e.target.querySelector('input'); const q = inp.value.trim(); if (!q) return;
    const out = root.querySelector('#info-out'); out.style.display = 'block';
    out.innerHTML = Util.esc(answerClass(q, ci)).replace(/\n/g, '<br>'); inp.value = '';
  });
};

/* lógica local do "IA" */
function answerStudy(q) {
  const s = q.toLowerCase();
  if (/fokus|konsentrasi|gampang bosan/.test(s)) return 'Coba teknik Pomodoro: belajar 25 menit lalu istirahat 5 menit. Jauhkan HP, siapkan air minum, dan tentukan satu target kecil tiap sesi.';
  if (/matematika|mtk/.test(s)) return 'Untuk matematika: pahami konsep dulu, lalu kerjakan 5 soal mudah, 3 soal sedang, 1 soal tantangan. Tulis ulang langkah yang salah, jangan hanya melihat jawaban.';
  if (/fisika/.test(s)) return 'Fisika lebih mudah dengan rumus + satuan + contoh. Hafalkan rumus sambil memahami artinya, lalu kerjakan soal cerita. Tanyakan di grup Fisika.';
  if (/tidur|begadang|lelah|capek/.test(s)) return 'Tidur cukup 7–8 jam. Belajar larut malam kurang efektif. Coba belajar lebih awal, lalu tidur tepat waktu sebelum ujian.';
  if (/ujian|ulangan|tes/.test(s)) return 'Persiapan ujian: buat ringkasan 1 halaman, latihan soal, dan ulangi materi dengan cara menjelaskan ke teman. Istirahat cukup dan sarapan.';
  if (/malas|males|semangat/.test(s)) return 'Mulai dari tugas terkecil selama 5 menit saja. Sering kali semangat muncul setelah kita mulai. Ajak teman belajar bareng biar lebih seru.';
  if (/hafalan|hafal|ingat/.test(s)) return 'Gunakan pengulangan berjeda: ulangi hari ini, besok, lalu 3 hari lagi. Buat catatan warna dan hubungkan dengan hal yang kamu sukai.';
  if (/bahasa inggris|english/.test(s)) return 'Latih 10 kosakata baru per hari, tonton video dengan subtitle, dan coba tulis 3 kalimat memakai kata baru. Konsisten lebih penting daripada lama.';
  return 'Tips umum: tetapkan target kecil, belajar aktif (membuat ringkasan/soal), dan minta bantuan teman di forum. Tanyakan hal spesifik seperti "cara fokus" atau "tips matematika" untuk jawaban lebih tepat.';
}

function summarize(text) {
  const sentences = text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 25);
  if (!sentences.length) return text.slice(0, 240);
  const scored = sentences.map((s, i) => ({ s, i, score: s.split(' ').length + (i < 2 ? 6 : 0) }));
  const top = scored.sort((a, b) => b.score - a.score).slice(0, Math.min(4, sentences.length)).sort((a, b) => a.i - b.i);
  return top.map((x, i) => `${i + 1}. ${x.s}`).join('\n');
}

function makeQuestions(text) {
  const sentences = text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 30).slice(0, 5);
  if (!sentences.length) return '<div class="small muted">Materi terlalu pendek untuk dibuat soal.</div>';
  const questions = sentences.map((s, i) => {
    const words = s.split(' ');
    let target = '';
    for (let k = Math.floor(words.length / 2); k < words.length; k++) { if (words[k].length > 5 && /^[A-Za-zÀ-ÿ]+$/.test(words[k])) { target = words[k]; break; } }
    if (!target) target = words[words.length - 1];
    const blanked = s.replace(target, '______');
    return `<div class="small" style="padding:6px 0"><strong>${i + 1}.</strong> ${Util.esc(blanked)}<br><span class="muted">Kunci: ${Util.esc(target)}</span></div>`;
  });
  return `<div class="strong small" style="margin-bottom:6px">Soal isian:</div>${questions.join('')}<div class="small muted" style="margin-top:6px">Dibuat otomatis dari materi oleh AI lokal.</div>`;
}

function answerClass(q, ci) {
  const s = q.toLowerCase();
  if (/jadwal|pelajaran/.test(s)) {
    const day = Util.DAYS[new Date().getDay()];
    const sch = DB.get().schedule[day] || [];
    return sch.length ? `Jadwal ${day}:\n${sch.map((x) => `• ${x.time} — ${x.name} (${x.teacher})`).join('\n')}` : `Hari ${day} tidak ada jadwal pelajaran.`;
  }
  if (/wali kelas|wali/.test(s)) return `Wali kelas ${ci.fullName} adalah ${ci.waliKelas}.`;
  if (/ketua/.test(s)) return `Ketua kelas: ${ci.ketua}. Wakil: ${ci.wakil}.`;
  if (/jumlah siswa|berapa siswa|anggota/.test(s)) return `Kelas ${ci.fullName} beranggotakan ${DB.get().users.filter((x) => x.role === 'siswa').length} siswa.`;
  if (/ruang|kelas di mana|lokasi/.test(s)) return `Ruang kelas: ${ci.room} (${ci.floor || 'SMA N 1 Pemalang'}).`;
  if (/sekolah/.test(s)) return `Sekolah: ${ci.school}. Alamat: ${ci.schoolAddress || '-'}.`;
  if (/pengumuman|info terbaru|kabar/.test(s)) {
    const a = DB.get().announcements.filter((x) => !x.archived).sort((x, y) => new Date(y.createdAt) - new Date(x.createdAt))[0];
    return a ? `Pengumuman terbaru: "${a.title}" — ${a.body.slice(0, 140)}${a.body.length > 140 ? '…' : ''}` : 'Belum ada pengumuman.';
  }
  if (/motto|yel/.test(s)) return `Motto: "${ci.motto}". Yel: "${ci.yel}".`;
  if (/visi/.test(s)) return `Visi kelas: ${ci.vision}`;
  return `Aku bisa menjawab seputar jadwal, wali kelas, ketua, jumlah siswa, ruang, motto, visi, dan pengumuman terbaru. Coba tanya "jadwal hari ini".`;
}
