/* ================= ELFZWOLF — Comunidad: pengumuman, foro, galería, polling, saran, chat ================= */

const K = {
  who: (id) => DB.getUser(id),
  nameOf: (id) => { const u = DB.getUser(id); return u ? u.name : 'Pengguna'; },
  readFile: (file) => new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file);
  }),
  toggleLike: (arr, id) => { const i = arr.indexOf(id); if (i >= 0) arr.splice(i, 1); else arr.push(id); },
  reports: () => { const st = DB.get(); st.reports = st.reports || []; return st.reports; },
  commentsHtml: (comments) => {
    if (!comments || !comments.length) return `<div class="small muted" style="padding:4px 0">Belum ada komentar. Jadilah yang pertama!</div>`;
    return comments.map((c) => {
      const a = K.who(c.authorId);
      return `<div class="comment">
        ${Util.avatar(a || { name: '?' }, 32)}
        <div class="c-main">
          <div class="c-bubble"><div class="c-name">${Util.esc(a ? a.name : 'Pengguna')}${a && a.role !== 'siswa' ? ' ' + '<span class="badge badge-sky" style="font-size:10px">Guru</span>' : ''}</div><div>${Util.highlight(c.body)}</div></div>
          <div class="c-meta">${Util.timeAgo(c.createdAt)} · <button class="act" data-replybtn="${c.id}" style="padding:0;font-size:11.5px">Balas</button></div>
          ${c.replies && c.replies.length ? `<div class="replies">${c.replies.map((r) => { const ra = K.who(r.authorId); return `<div class="comment">${Util.avatar(ra || { name: '?' }, 26)}<div class="c-main"><div class="c-bubble"><div class="c-name">${Util.esc(ra ? ra.name : '?')}</div><div>${Util.highlight(r.body)}</div></div><div class="c-meta">${Util.timeAgo(r.createdAt)}</div></div></div>`; }).join('')}</div>` : ''}
          <div class="reply-slot hidden" data-replyslot="${c.id}"></div>
        </div>
      </div>`;
    }).join('');
  },
  wireComments: (scope, list, rerender) => {
    scope.querySelectorAll('[data-replybtn]').forEach((btn) => btn.addEventListener('click', () => {
      const cid = btn.dataset.replybtn;
      const slot = scope.querySelector(`[data-replyslot="${cid}"]`);
      if (!slot) return;
      slot.classList.remove('hidden');
      slot.innerHTML = `<div class="comment-form" style="margin-top:8px"><input class="input" placeholder="Balas komentar…"><button class="btn btn-primary btn-sm btn-icon" aria-label="Kirim balasan">${Util.icon('send', 15)}</button></div>`;
      const inp = slot.querySelector('input'); inp.focus();
      const send = () => {
        const v = inp.value.trim(); if (!v) return;
        const c = list.find((x) => x.id === cid);
        if (c) { c.replies = c.replies || []; c.replies.push({ id: Util.uid('r'), authorId: App.user().id, body: v, createdAt: new Date().toISOString() }); DB.save(); rerender(); }
      };
      slot.querySelector('button').addEventListener('click', send);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); send(); } });
    }));
  },
  reportPrompt: (kind, label) => {
    Util.modal({
      title: 'Laporkan konten', body: `<p class="muted small" style="margin-bottom:10px">Laporkan "${Util.esc(label)}" jika melanggar aturan kelas.</p>
      <div class="field"><label>Alasan</label><select class="select" id="rp-reason"><option>Spam / iklan</option><option>Konten tidak pantas</option><option>Ujaran kebencian</option><option>Informasi palsu</option><option>Lainnya</option></select></div>
      <div class="field" style="margin-top:10px"><label>Catatan (opsional)</label><input class="input" id="rp-note" placeholder="Detail tambahan"></div>`,
      footer: `<button class="btn" data-close>Batal</button><button class="btn btn-danger" data-ok>${Util.icon('flag', 16)} Kirim laporan</button>`,
      onMount: (el, close) => el.querySelector('[data-ok]').addEventListener('click', () => {
        K.reports().unshift({ id: Util.uid('rp'), kind, title: label, detail: el.querySelector('#rp-reason').value + ' — ' + (el.querySelector('#rp-note').value.trim() || '-'), reporterId: App.user().id, ts: new Date().toISOString(), status: 'baru' });
        DB.save(); DB.log('Melaporkan konten: ' + label); Util.toast('Laporan terkirim. Terima kasih.', 'success'); close();
      })
    });
  }
};

/* ================= PENGUMUMAN ================= */
Views.announcements = (root) => {
  const u = App.user();
  const canPost = u.role === 'admin' || u.role === 'guru' || u.jabatan === 'Ketua Kelas';
  const canMod = u.role === 'admin' || u.role === 'guru';
  let cat = 'all', important = false, archived = false, q = '';

  root.innerHTML = `
    ${UI.pageHead('Pengumuman Kelas', 'Informasi resmi dari wali kelas, ketua kelas, dan administrator.', canPost ? `<button class="btn btn-primary" data-new>${Util.icon('plus', 18)} Buat Pengumuman</button>` : '', 'Informasi')}
    <div class="card card-pad" style="margin-bottom:18px">
      <div class="row wrap" style="gap:10px">
        <div class="input-icon" style="flex:1;min-width:200px">${Util.icon('search', 18)}<input class="input" id="an-search" placeholder="Cari pengumuman…"></div>
        <button class="chip ${important ? 'active' : ''}" data-imp>${Util.icon('pin', 14)} Penting</button>
        <button class="chip ${archived ? 'active' : ''}" data-arch>${Util.icon('book', 14)} Arsip</button>
      </div>
      <div class="chips" style="margin-top:12px" id="an-cats"></div>
    </div>
    <div class="stack" id="an-list"></div>`;
  if (canPost) root.querySelector('[data-new]').addEventListener('click', () => window.openAnnouncementForm());

  const paintCats = () => {
    const cats = [['all', 'Semua'], ...Object.entries(UI.AN_CATS)];
    root.querySelector('#an-cats').innerHTML = cats.map(([k, v]) => {
      const label = k === 'all' ? 'Semua' : (v.label || v);
      return `<button class="chip ${cat === k ? 'active' : ''}" data-cat="${k}">${label}</button>`;
    }).join('');
    root.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cat; paintCats(); paintList(); }));
  };

  root.querySelector('[data-imp]').addEventListener('click', (e) => { important = !important; e.currentTarget.classList.toggle('active', important); paintList(); });
  root.querySelector('[data-arch]').addEventListener('click', (e) => { archived = !archived; e.currentTarget.classList.toggle('active', archived); paintList(); });
  root.querySelector('#an-search').addEventListener('input', Util.debounce((e) => { q = e.target.value.trim().toLowerCase(); paintList(); }, 160));

  const paintList = () => {
    const st = DB.get();
    const now = Date.now();
    let list = st.announcements.filter((a) => a.archived === archived);
    const author = (a) => DB.getUser(a.authorId);
    const canSeeScheduled = (a) => canMod || (author(a) && author(a).id === u.id) || new Date(a.publishAt).getTime() <= now;
    if (archived === false) list = list.filter(canSeeScheduled);
    if (important) list = list.filter((a) => a.important);
    if (cat !== 'all') list = list.filter((a) => a.category === cat);
    if (q) list = list.filter((a) => (a.title + ' ' + a.body).toLowerCase().includes(q));
    list.sort((a, b) => (b.pinned - a.pinned) || (new Date(b.createdAt) - new Date(a.createdAt)));

    root.querySelector('#an-list').innerHTML = list.length ? list.map((a) => {
      const au = author(a);
      const mine = au && au.id === u.id;
      const canEdit = mine || canMod;
      const liked = a.likes.includes(u.id);
      const scheduled = new Date(a.publishAt).getTime() > now;
      const cCount = a.comments.length;
      return `<article class="card">
        <div class="post">
          <div class="post-head">
            ${Util.avatar(au || { name: '?' }, 44, au && au.online)}
            <div style="flex:1;min-width:0">
              <div class="p-name">${Util.esc(au ? au.name : 'Admin')} ${UI.roleBadge(a.authorRole || (au ? au.role : 'admin'))}</div>
              <div class="p-meta">${Util.fmtDateTime(a.createdAt)}${scheduled ? ' · <span class="badge badge-amber">Terjadwal ' + Util.fmtDateTime(a.publishAt) + '</span>' : ''}</div>
            </div>
            <div class="row" style="gap:6px">${a.pinned ? `<span class="badge badge-brand">${Util.icon('pin', 12)} Disematkan</span>` : ''}${a.important ? `<span class="badge badge-red">${Util.icon('megaphone', 12)} Penting</span>` : ''}</div>
          </div>
          <div class="row wrap" style="gap:6px;margin-top:10px">${UI.catBadge(a.category)}</div>
          <h2 style="font-size:18px;font-weight:800;margin:10px 0 6px">${Util.esc(a.title)}</h2>
          <div class="post-body">${Util.highlight(a.body)}</div>
          <div class="post-actions">
            <button class="act ${liked ? 'liked' : ''}" data-like="${a.id}">${Util.icon('heart', 17)} ${a.likes.length}</button>
            <button class="act" data-toggle-comments="${a.id}">${Util.icon('comment', 17)} ${cCount} komentar</button>
            ${canMod ? `<button class="act" data-pin="${a.id}">${Util.icon('pin', 17)} ${a.pinned ? 'Lepas pin' : 'Pin'}</button>` : ''}
            ${canEdit ? `<button class="act" data-edit="${a.id}">${Util.icon('edit', 17)} Edit</button>` : ''}
            ${canEdit ? `<button class="act" data-del="${a.id}">${Util.icon('trash', 17)} Hapus</button>` : ''}
            ${(mine || canMod) ? `<button class="act" data-archive="${a.id}">${Util.icon('book', 17)} ${a.archived ? 'Batal arsip' : 'Arsipkan'}</button>` : ''}
          </div>
          <div class="comments hidden" data-comments="${a.id}">
            <div data-clist="${a.id}">${K.commentsHtml(a.comments)}</div>
            <form class="comment-form" data-acform="${a.id}">${Util.avatar(u, 34)}<input class="input" placeholder="Tulis komentar…"><button class="btn btn-primary btn-icon" aria-label="Kirim">${Util.icon('send', 16)}</button></form>
          </div>
        </div>
      </article>`;
    }).join('') : `<div class="card">${UI.empty('megaphone', archived ? 'Arsip kosong' : 'Belum ada pengumuman', 'Pengumuman baru akan muncul di sini.')}</div>`;

    root.querySelectorAll('[data-like]').forEach((b) => b.addEventListener('click', () => { const a = DB.get().announcements.find((x) => x.id === b.dataset.like); K.toggleLike(a.likes, u.id); DB.save(); paintList(); }));
    root.querySelectorAll('[data-toggle-comments]').forEach((b) => b.addEventListener('click', () => {
      const box = root.querySelector(`[data-comments="${b.dataset.toggleComments}"]`); box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) { const inp = box.querySelector('input'); if (inp) inp.focus(); }
    }));
    root.querySelectorAll('[data-pin]').forEach((b) => b.addEventListener('click', () => { const a = DB.get().announcements.find((x) => x.id === b.dataset.pin); a.pinned = !a.pinned; DB.save(); paintList(); }));
    root.querySelectorAll('[data-archive]').forEach((b) => b.addEventListener('click', () => { const a = DB.get().announcements.find((x) => x.id === b.dataset.archive); a.archived = !a.archived; DB.save(); Util.toast(a.archived ? 'Dipindah ke arsip.' : 'Dikembalikan dari arsip.', 'info'); paintList(); }));
    root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => window.openAnnouncementForm(b.dataset.edit)));
    root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!await Util.confirmDialog('Hapus pengumuman?', 'Pengumuman akan dihapus permanen.', true)) return;
      const st = DB.get(); st.announcements = st.announcements.filter((x) => x.id !== b.dataset.del); DB.save(); DB.log('Menghapus pengumuman'); Util.toast('Pengumuman dihapus.', 'success'); paintList();
    }));
    root.querySelectorAll('[data-acform]').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault(); const inp = f.querySelector('input'); const v = inp.value.trim(); if (!v) return;
      const a = DB.get().announcements.find((x) => x.id === f.dataset.acform);
      a.comments.push({ id: Util.uid('c'), authorId: u.id, body: v, createdAt: new Date().toISOString(), likes: [], replies: [] });
      if (a.authorId !== u.id) DB.addNotification(`${u.name} mengomentari pengumuman "${a.title}"`, { type: 'comment', link: 'pengumuman' });
      DB.save(); inp.value = ''; paintList();
      const box = root.querySelector(`[data-comments="${a.id}"]`); if (box) box.classList.remove('hidden');
    }));
    K.wireComments(root.querySelector('#an-list'), list.flatMap((a) => a.comments), () => {
      const open = [...root.querySelectorAll('[data-comments]')].filter((b) => !b.classList.contains('hidden')).map((b) => b.dataset.comments);
      paintList(); open.forEach((id) => { const box = root.querySelector(`[data-comments="${id}"]`); if (box) box.classList.remove('hidden'); });
    });
  };
  paintCats(); paintList();
};

window.openAnnouncementForm = (id) => {
  const st = DB.get(); const u = App.user();
  const existing = id ? st.announcements.find((a) => a.id === id) : null;
  const canPin = u.role === 'admin' || u.role === 'guru';
  const cats = Object.entries(UI.AN_CATS).map(([k, v]) => `<option value="${k}" ${existing && existing.category === k ? 'selected' : ''}>${v.label}</option>`).join('');
  Util.modal({
    title: existing ? 'Edit pengumuman' : 'Buat pengumuman',
    wide: true,
    body: `<div class="stack">
      <div class="field"><label>Judul</label><input class="input" id="anf-title" value="${existing ? Util.esc(existing.title) : ''}" placeholder="Judul pengumuman"></div>
      <div class="field"><label>Isi pengumuman</label><textarea class="textarea" id="anf-body" style="min-height:130px" placeholder="Tulis isi pengumuman…">${existing ? Util.esc(existing.body) : ''}</textarea></div>
      <div class="grid g-2">
        <div class="field"><label>Kategori</label><select class="select" id="anf-cat">${cats}</select></div>
        <div class="field"><label>Jadwalkan publikasi (opsional)</label><input class="input" type="datetime-local" id="anf-sched" value="${existing && existing.publishAt ? new Date(existing.publishAt).toISOString().slice(0, 16) : ''}"></div>
      </div>
      <div class="row wrap" style="gap:16px">
        <label class="row small strong" style="gap:8px;cursor:pointer"><input type="checkbox" id="anf-imp" ${existing && existing.important ? 'checked' : ''}> Tandai penting</label>
        ${canPin ? `<label class="row small strong" style="gap:8px;cursor:pointer"><input type="checkbox" id="anf-pin" ${existing && existing.pinned ? 'checked' : ''}> Sematkan (pin) di atas</label>` : ''}
      </div>
    </div>`,
    footer: `<button class="btn" data-close>Batal</button><button class="btn btn-primary" data-save>${Util.icon('check', 17)} ${existing ? 'Simpan perubahan' : 'Terbitkan'}</button>`,
    onMount: (el, close) => el.querySelector('[data-save]').addEventListener('click', () => {
      const title = el.querySelector('#anf-title').value.trim();
      const body = el.querySelector('#anf-body').value.trim();
      if (title.length < 3 || body.length < 3) { Util.toast('Judul dan isi wajib diisi.', 'error'); return; }
      const sched = el.querySelector('#anf-sched').value;
      const publishAt = sched ? new Date(sched).toISOString() : new Date().toISOString();
      const data = { title, body, category: el.querySelector('#anf-cat').value, important: el.querySelector('#anf-imp').checked, pinned: canPin ? el.querySelector('#anf-pin').checked : false, publishAt };
      if (existing) {
        Object.assign(existing, data); DB.save(); DB.log('Mengedit pengumuman: ' + title);
        Util.toast('Pengumuman diperbarui.', 'success');
      } else {
        st.announcements.unshift({ id: Util.uid('a'), ...data, authorId: u.id, authorRole: u.role, archived: false, createdAt: new Date().toISOString(), likes: [], comments: [] });
        DB.save();
        if (new Date(publishAt).getTime() > Date.now()) Util.toast('Pengumuman dijadwalkan.', 'success');
        else { DB.addNotification('Pengumuman baru: ' + title, { type: 'megaphone', link: 'pengumuman' }); Util.toast('Pengumuman diterbitkan.', 'success'); }
        DB.log('Membuat pengumuman: ' + title);
      }
      close(); App.refresh();
    })
  });
};

/* ================= FORUM ================= */
Views.forum = (root) => {
  const u = App.user();
  const subjects = ['Semua', 'Umum', ...DB.get().users.filter((x) => x.role === 'guru' && x.subject).map((x) => x.subject)];
  let cat = 'Semua', q = '';

  root.innerHTML = `
    ${UI.pageHead('Forum Diskusi', 'Diskusikan pelajaran, bagikan foto/video/dokumen, dan saling bantu.', `<button class="btn btn-primary" data-new-post>${Util.icon('plus', 18)} Buat Postingan</button>`, 'Komunitas')}
    <div class="card card-pad stack" style="margin-bottom:18px">
      <div class="row" style="gap:12px;align-items:flex-start">
        ${Util.avatar(u, 42)}
        <div style="flex:1;min-width:0" class="stack">
          <textarea class="textarea" id="quick-post-body" placeholder="Bagikan info, tugas, foto, atau file ke kelas..." style="min-height:72px"></textarea>
          <div id="quick-post-file" class="small muted"></div>
          <div class="row wrap" style="justify-content:space-between;gap:8px">
            <div class="row" style="gap:8px;flex-wrap:wrap">
              <label class="btn btn-sm" style="cursor:pointer">${Util.icon('doc', 15)} Lampirkan file<input type="file" id="quick-post-input" accept="*/*" style="display:none"></label>
              <select class="select" id="quick-post-cat" style="width:auto;min-width:140px;padding:8px 10px">${subjects.filter((s)=>s!=='Semua').map((s) => `<option value="${Util.esc(s)}">${Util.esc(s)}</option>`).join('')}</select>
            </div>
            <button class="btn btn-primary btn-sm" data-quick-send>${Util.icon('send', 15)} Posting</button>
          </div>
        </div>
      </div>
    </div>
    <div class="card card-pad" style="margin-bottom:18px">
      <div class="input-icon" style="margin-bottom:12px">${Util.icon('search', 18)}<input class="input" id="forum-search" placeholder="Cari postingan…"></div>
      <div class="chips">${subjects.map((s) => `<button class="chip ${s === 'Semua' ? 'active' : ''}" data-fcat="${Util.esc(s)}">${Util.esc(s)}</button>`).join('')}</div>
    </div>
    <div class="stack" id="forum-list"></div>`;

  root.querySelector('[data-new-post]').addEventListener('click', () => openPostForm());
  let quickFile = null;
  const quickInput = root.querySelector('#quick-post-input');
  const quickInfo = root.querySelector('#quick-post-file');
  quickInput.addEventListener('change', () => {
    quickFile = quickInput.files[0] || null;
    if (!quickFile) { quickInfo.textContent = ''; return; }
    if (quickFile.size > 1.5 * 1024 * 1024) { Util.toast('File terlalu besar (maks 1,5 MB).', 'error'); quickInput.value=''; quickFile=null; quickInfo.textContent=''; return; }
    quickInfo.textContent = 'Lampiran: ' + quickFile.name;
  });
  root.querySelector('[data-quick-send]').addEventListener('click', async () => {
    const body = root.querySelector('#quick-post-body').value.trim();
    if (!body && !quickFile) { Util.toast('Tulis sesuatu atau lampirkan file.', 'error'); return; }
    let media = null;
    if (quickFile) {
      try {
        if (quickFile.type.startsWith('image/')) media = { type:'image', src: await Util.readImage(quickFile), name: quickFile.name };
        else media = { type: quickFile.type.startsWith('video/') ? 'video' : quickFile.type.startsWith('audio/') ? 'audio' : 'file', src: await K.readFile(quickFile), name: quickFile.name, mime: quickFile.type };
      } catch (e) { Util.toast('Gagal membaca file.', 'error'); return; }
    }
    const title = body ? (body.length > 52 ? body.slice(0,52).trim() + '…' : body) : (media ? ('Lampiran: ' + (media.name || 'file')) : 'Postingan');
    const st2 = DB.get();
    st2.posts.unshift({ id: Util.uid('p'), title, body: body || '(Lampiran file)', category: root.querySelector('#quick-post-cat').value || 'Umum', media, authorId: u.id, createdAt: new Date().toISOString(), likes: [], comments: [] });
    DB.save(); DB.log('Membuat postingan: ' + title); DB.addNotification(`${u.name} membuat postingan baru: ${title}`, { type: 'comment', link: 'forum' }); Util.toast('Postingan terkirim.', 'success');
    root.querySelector('#quick-post-body').value=''; quickInput.value=''; quickFile=null; quickInfo.textContent=''; paint();
  });

  const paint = () => {
    const st = DB.get();
    let list = st.posts.slice();
    if (cat !== 'Semua') list = list.filter((p) => p.category === cat);
    if (q) list = list.filter((p) => (p.title + ' ' + p.body).toLowerCase().includes(q));
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    root.querySelector('#forum-list').innerHTML = list.length ? list.map((p) => {
      const au = K.who(p.authorId); const mine = au && au.id === u.id; const liked = p.likes.includes(u.id);
      return `<article class="card"><div class="post">
        <div class="post-head">${Util.avatar(au || { name: '?' }, 44, au && au.online)}
          <div style="flex:1;min-width:0"><div class="p-name">${Util.esc(au ? au.name : 'Anonim')} ${au ? UI.roleBadge(au.role) : ''}</div><div class="p-meta">${Util.timeAgo(p.createdAt)} · <span class="badge badge-brand">${Util.esc(p.category)}</span></div></div>
          ${(mine || u.role === 'admin' || u.role === 'guru') ? `<button class="icon-btn btn-sm" data-del="${p.id}" aria-label="Hapus">${Util.icon('trash', 16)}</button>` : ''}
        </div>
        <h2 style="font-size:18px;font-weight:800;margin:10px 0 6px">${Util.esc(p.title)}</h2>
        <div class="post-body">${Util.highlight(p.body)}</div>
        ${p.media ? `<div class="post-media">${p.media.type === 'image' ? `<img src="${p.media.src}" alt="${Util.esc(p.media.name || 'Foto')}">` : p.media.type === 'video' ? `<video src="${p.media.src}" controls></video>` : p.media.type === 'audio' ? `<div style="padding:14px"><audio src="${p.media.src}" controls style="width:100%"></audio><div class="small muted" style="margin-top:8px">${Util.esc(p.media.name || 'Audio')}</div></div>` : `<div style="padding:14px"><a class="doc-link" href="${p.media.src}" download="${Util.esc(p.media.name || 'file')}" target="_blank" rel="noopener"><span class="doc-ic">${Util.icon('doc', 18)}</span><div><div class="strong small">${Util.esc(p.media.name || 'File')}</div><div class="small muted">Ketuk untuk mengunduh / membuka file</div></div></a></div>`}</div>` : ''}
        <div class="post-actions">
          <button class="act ${liked ? 'liked' : ''}" data-like="${p.id}">${Util.icon('heart', 17)} ${p.likes.length}</button>
          <button class="act" data-toggle-comments="${p.id}">${Util.icon('comment', 17)} ${p.comments.length} komentar</button>
          <button class="act" data-share-post="${p.id}">${Util.icon('share', 17)} Bagikan</button>
          ${(mine || u.role === 'admin') ? `<button class="act" data-editpost="${p.id}">${Util.icon('edit', 17)} Edit</button>` : ''}
          <button class="act" data-report="${p.id}" data-rep-label="${Util.esc(p.title)}">${Util.icon('flag', 17)} Laporkan</button>
        </div>
        <div class="comments hidden" data-comments="${p.id}">
          <div>${K.commentsHtml(p.comments)}</div>
          <form class="comment-form" data-fcform="${p.id}">${Util.avatar(u, 34)}<input class="input" placeholder="Tulis komentar… (gunakan @nama untuk mention)"><button class="btn btn-primary btn-icon" aria-label="Kirim">${Util.icon('send', 16)}</button></form>
        </div>
      </div></article>`;
    }).join('') : `<div class="card">${UI.empty('chat', 'Belum ada diskusi', 'Mulai diskusi pertama di kelas!')}</div>`;

    root.querySelectorAll('[data-like]').forEach((b) => b.addEventListener('click', () => { const p = DB.get().posts.find((x) => x.id === b.dataset.like); K.toggleLike(p.likes, u.id); DB.save(); paint(); }));
    root.querySelectorAll('[data-toggle-comments]').forEach((b) => b.addEventListener('click', () => { const box = root.querySelector(`[data-comments="${b.dataset.toggleComments}"]`); box.classList.toggle('hidden'); if (!box.classList.contains('hidden')) { const i = box.querySelector('input'); if (i) i.focus(); } }));
    root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => { if (await Util.confirmDialog('Hapus diskusi?', 'Postingan beserta komentarnya akan dihapus.', true)) { const st2 = DB.get(); st2.posts = st2.posts.filter((x) => x.id !== b.dataset.del); DB.save(); DB.log('Menghapus diskusi'); paint(); } }));
    root.querySelectorAll('[data-report]').forEach((b) => b.addEventListener('click', () => K.reportPrompt('forum', b.dataset.repLabel)));
    root.querySelectorAll('[data-editpost]').forEach((b) => b.addEventListener('click', () => openPostForm(b.dataset.editpost)));
    root.querySelectorAll('[data-share-post]').forEach((b) => b.addEventListener('click', async () => {
      const p = DB.get().posts.find((x) => x.id === b.dataset.sharePost); if (!p) return;
      const url = location.origin && location.origin !== 'null' ? (location.origin + location.pathname + '#/forum') : location.href;
      const text = `${p.title}\n\n${p.body}\n\n${url}`;
      try {
        if (navigator.share) { await navigator.share({ title: p.title, text: p.body, url }); return; }
        await navigator.clipboard.writeText(text); Util.toast('Tautan/teks diskusi disalin.', 'success');
      } catch (e) { try { await navigator.clipboard.writeText(text); Util.toast('Teks disalin.', 'success'); } catch (e2) { Util.toast('Tidak bisa membagikan otomatis.', 'error'); } }
    }));
    root.querySelectorAll('[data-fcat]').forEach((b) => b.addEventListener('click', () => { root.querySelectorAll('[data-fcat]').forEach((x) => x.classList.remove('active')); b.classList.add('active'); cat = b.dataset.fcat; paint(); }));
    root.querySelector('#forum-search').addEventListener('input', Util.debounce((e) => { q = e.target.value.trim().toLowerCase(); paint(); }, 160));
    root.querySelectorAll('[data-fcform]').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault(); const inp = f.querySelector('input'); const v = inp.value.trim(); if (!v) return;
      const p = DB.get().posts.find((x) => x.id === f.dataset.fcform);
      p.comments.push({ id: Util.uid('c'), authorId: u.id, body: v, createdAt: new Date().toISOString(), likes: [], replies: [] });
      if (p.authorId !== u.id) DB.addNotification(`${u.name} mengomentari diskusi "${p.title}"`, { type: 'comment', link: 'forum' });
      DB.save(); paint();
      const box = root.querySelector(`[data-comments="${p.id}"]`); if (box) box.classList.remove('hidden');
    }));
    K.wireComments(root.querySelector('#forum-list'), list.flatMap((p) => p.comments), () => {
      const open = [...root.querySelectorAll('[data-comments]')].filter((b) => !b.classList.contains('hidden')).map((b) => b.dataset.comments);
      paint(); open.forEach((id) => { const box = root.querySelector(`[data-comments="${id}"]`); if (box) box.classList.remove('hidden'); });
    });
  };
  paint();
};

function openPostForm(id) {
  const st = DB.get(); const u = App.user();
  const existing = id ? st.posts.find((p) => p.id === id) : null;
  const subjects = ['Umum', ...st.users.filter((x) => x.role === 'guru' && x.subject).map((x) => x.subject)];
  Util.modal({
    title: existing ? 'Edit diskusi' : 'Buat diskusi',
    wide: true,
    body: `<div class="stack">
      <div class="field"><label>Judul</label><input class="input" id="pf-title" value="${existing ? Util.esc(existing.title) : ''}" placeholder="Judul diskusi"></div>
      <div class="field"><label>Isi</label><textarea class="textarea" id="pf-body" style="min-height:110px" placeholder="Tulis pertanyaan atau pendapatmu…">${existing ? Util.esc(existing.body) : ''}</textarea></div>
      <div class="field"><label>Kategori / mata pelajaran</label><select class="select" id="pf-cat">${subjects.map((s) => `<option ${existing && existing.category === s ? 'selected' : ''}>${Util.esc(s)}</option>`).join('')}</select></div>
      <div class="field"><label>Lampiran (foto/video/dokumen/file apa saja)</label><input class="input" type="file" id="pf-file" accept="*/*">
        <div class="small muted">Gambar dikompres otomatis. File lain maks 1,5 MB (batas penyimpanan aman). Untuk file besar, pakai link Google Drive.</div></div>
    </div>`,
    footer: `<button class="btn" data-close>Batal</button><button class="btn btn-primary" data-save>${Util.icon('send', 16)} ${existing ? 'Simpan' : 'Posting'}</button>`,
    onMount: (el, close) => el.querySelector('[data-save]').addEventListener('click', async () => {
      const title = el.querySelector('#pf-title').value.trim();
      const body = el.querySelector('#pf-body').value.trim();
      let media = existing ? existing.media : null;
      const file = el.querySelector('#pf-file').files[0];
      if (title.length < 3) { Util.toast('Judul minimal 3 karakter.', 'error'); return; }
      if (!body && !file && !media) { Util.toast('Isi teks atau lampirkan file.', 'error'); return; }
      if (file) {
        try {
          if (file.type.startsWith('image/')) media = { type: 'image', src: await Util.readImage(file), name: file.name };
          else if (file.size > 1.5 * 1024 * 1024) { Util.toast('File terlalu besar (maks 1,5 MB). Untuk file besar pakai link Drive.', 'error'); return; }
          else media = { type: file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : 'file', src: await K.readFile(file), name: file.name, mime: file.type };
        } catch (err) { Util.toast('Gagal membaca file.', 'error'); return; }
      }
      const data = { title, body, category: el.querySelector('#pf-cat').value, media };
      if (existing) { Object.assign(existing, data); DB.log('Mengedit diskusi: ' + title); Util.toast('Diskusi diperbarui.', 'success'); }
      else { st.posts.unshift({ id: Util.uid('p'), ...data, authorId: u.id, createdAt: new Date().toISOString(), likes: [], comments: [] }); DB.log('Membuat diskusi: ' + title); DB.addNotification(`${u.name} memulai diskusi baru: ${title}`, { type: 'comment', link: 'forum' }); Util.toast('Diskusi diposting.', 'success'); }
      DB.save(); close(); App.refresh();
    })
  });
}

/* ================= GALERI ================= */
Views.gallery = (root, param) => {
  const st = DB.get(); const u = App.user();
  const canManage = u.role === 'admin' || u.role === 'guru' || ['Ketua Kelas', 'Wakil Ketua', 'Sekretaris'].includes(u.jabatan);
  const album = param ? st.albums.find((a) => a.id === param) : null;

  if (!album) {
    let cat = 'Semua';
    const cats = ['Semua', ...new Set(st.albums.map((a) => a.category))];
    root.innerHTML = `
      ${UI.pageHead('Galeri Kelas', 'Album kegiatan, study tour, perpisahan, dan momen kebersamaan.', canManage ? `<button class="btn btn-primary" data-new-album>${Util.icon('plus', 18)} Buat Album</button>` : '', 'Dokumentasi')}
      <div class="chips" style="margin-bottom:18px" id="gal-cats">${cats.map((c) => `<button class="chip ${c === 'Semua' ? 'active' : ''}" data-gcat="${Util.esc(c)}">${Util.esc(c)}</button>`).join('')}</div>
      <div class="grid g-3" id="album-grid"></div>`;
    if (canManage) root.querySelector('[data-new-album]').addEventListener('click', openAlbumForm);
    const paint = () => {
      const list = st.albums.filter((a) => cat === 'Semua' || a.category === cat);
      root.querySelector('#album-grid').innerHTML = list.length ? list.map((a) => `<div class="card album-card" data-album="${a.id}">
        <div class="album-cover" style="background-image:url('${a.cover}')">
          <div class="ac-inner">${Util.icon('gallery', 34)}<div class="strong" style="font-size:16px;margin-top:4px">${Util.esc(a.title)}</div><div class="small" style="opacity:.9">${a.photos.length} foto</div></div>
        </div>
        <div class="card-pad" style="padding:14px 16px"><div class="row" style="justify-content:space-between"><span class="badge badge-brand">${Util.esc(a.category)}</span><span class="small muted">${Util.fmtDate(a.date)}</span></div><p class="small muted" style="margin-top:8px">${Util.esc(a.description || '')}</p></div>
      </div>`).join('') : `<div style="grid-column:1/-1">${UI.empty('gallery', 'Belum ada album')}</div>`;
      root.querySelectorAll('[data-album]').forEach((el) => el.addEventListener('click', () => App.go('galeri/' + el.dataset.album)));
    };
    root.querySelectorAll('[data-gcat]').forEach((b) => b.addEventListener('click', () => { root.querySelectorAll('[data-gcat]').forEach((x) => x.classList.remove('active')); b.classList.add('active'); cat = b.dataset.gcat; paint(); }));
    paint();
    return;
  }

  root.innerHTML = `
    <div class="row" style="margin-bottom:16px"><button class="btn btn-sm" data-back>${Util.icon('chevronLeft', 16)} Semua album</button></div>
    ${UI.pageHead(Util.esc(album.title), Util.esc(album.description || ''), `${canManage ? `<button class="btn btn-primary" data-upload>${Util.icon('camera', 17)} Unggah Foto</button>` : ''}<button class="btn" data-slides>${Util.icon('play', 17)} Slideshow</button>`, album.category)}
    <div class="card card-pad" style="margin-bottom:18px"><div class="row wrap" style="justify-content:space-between"><span class="small muted">${Util.icon('calendar', 15)} ${Util.fmtDate(album.date)} · ${album.photos.length} foto</span>${canManage ? `<button class="btn btn-sm btn-danger" data-del-album>${Util.icon('trash', 15)} Hapus album</button>` : ''}</div></div>
    <div class="gallery-grid" id="photo-grid"></div>`;

  root.querySelector('[data-back]').addEventListener('click', () => App.go('galeri'));
  if (canManage) {
    root.querySelector('[data-upload]').addEventListener('click', () => openPhotoUpload(album));
    root.querySelector('[data-del-album]').addEventListener('click', async () => { if (await Util.confirmDialog('Hapus album?', 'Album dan semua fotonya akan dihapus.', true)) { st.albums = st.albums.filter((a) => a.id !== album.id); DB.save(); DB.log('Menghapus album'); App.go('galeri'); } });
  }
  root.querySelector('[data-slides]').addEventListener('click', () => { if (album.photos.length) openLightbox(album.id, 0, true); else Util.toast('Album belum ada foto.', 'info'); });

  const grid = root.querySelector('#photo-grid');
  grid.innerHTML = album.photos.length ? album.photos.map((ph, i) => `<div class="photo" data-photo="${i}"><img src="${ph.src}" alt="${Util.esc(ph.caption || 'Foto kelas')}" loading="lazy"><div class="ph-cap">${Util.esc(ph.caption || '')}</div></div>`).join('') : `<div style="grid-column:1/-1">${UI.empty('camera', 'Belum ada foto', 'Unggah foto kegiatan kelas.')}</div>`;
  grid.querySelectorAll('[data-photo]').forEach((el) => el.addEventListener('click', () => openLightbox(album.id, Number(el.dataset.photo))));
};

function openAlbumForm() {
  Util.modal({
    title: 'Buat album', body: `<div class="stack">
      <div class="field"><label>Judul album</label><input class="input" id="alb-title" placeholder="mis. Study Tour Bali"></div>
      <div class="field"><label>Kategori</label><select class="select" id="alb-cat"><option>Kegiatan</option><option>Study Tour</option><option>Perpisahan</option><option>Kegiatan Sekolah</option><option>Lainnya</option></select></div>
      <div class="field"><label>Deskripsi</label><textarea class="textarea" id="alb-desc" style="min-height:70px"></textarea></div>
      <div class="field"><label>Tanggal dokumentasi</label><input class="input" type="date" id="alb-date" value="${new Date().toISOString().slice(0, 10)}"></div>
      <div class="field"><label>Foto sampul (opsional)</label><input class="input" type="file" id="alb-cover" accept="image/*"></div>
    </div>`,
    footer: `<button class="btn" data-close>Batal</button><button class="btn btn-primary" data-save>${Util.icon('check', 16)} Buat</button>`,
    onMount: (el, close) => el.querySelector('[data-save]').addEventListener('click', async () => {
      const title = el.querySelector('#alb-title').value.trim(); if (!title) { Util.toast('Judul album wajib.', 'error'); return; }
      let cover = 'imagenes/galeri/kegiatan-1.svg';
      const f = el.querySelector('#alb-cover').files[0];
      if (f) { try { cover = await Util.readImage(f); } catch (e) {} }
      const st = DB.get();
      st.albums.unshift({ id: Util.uid('al'), title, category: el.querySelector('#alb-cat').value, description: el.querySelector('#alb-desc').value.trim(), date: el.querySelector('#alb-date').value, cover, photos: [] });
      DB.save(); DB.log('Membuat album: ' + title); Util.toast('Album dibuat.', 'success'); close(); App.go('galeri'); App.refresh();
    })
  });
}

function openPhotoUpload(album) {
  Util.modal({
    title: 'Unggah foto', body: `<div class="stack">
      <div class="field"><label>Pilih foto</label><input class="input" type="file" id="ph-file" accept="image/*" multiple></div>
      <div class="field"><label>Deskripsi foto</label><input class="input" id="ph-cap" placeholder="Ceritakan momen ini…"></div>
      <div class="field"><label>Tanggal dokumentasi</label><input class="input" type="date" id="ph-date" value="${album.date || new Date().toISOString().slice(0, 10)}"></div>
    </div>`,
    footer: `<button class="btn" data-close>Batal</button><button class="btn btn-primary" data-save>${Util.icon('camera', 16)} Unggah</button>`,
    onMount: (el, close) => el.querySelector('[data-save]').addEventListener('click', async () => {
      const files = [...el.querySelector('#ph-file').files];
      if (!files.length) { Util.toast('Pilih minimal satu foto.', 'error'); return; }
      const cap = el.querySelector('#ph-cap').value.trim(); const date = el.querySelector('#ph-date').value;
      try {
        for (const f of files) {
          const src = await Util.readImage(f);
          album.photos.unshift({ id: Util.uid('ph'), src, caption: cap, date, likes: [], comments: [] });
        }
        DB.save(); DB.log(`Mengunggah ${files.length} foto ke album ${album.title}`); Util.toast(`${files.length} foto diunggah.`, 'success'); close(); App.refresh();
      } catch (err) { Util.toast('Gagal memproses gambar.', 'error'); }
    })
  });
}

function openLightbox(albumId, index, autoSlide) {
  const u = App.user();
  let idx = index;
  const root = document.getElementById('modal-root');
  const back = document.createElement('div');
  back.className = 'modal-back';
  document.body.style.overflow = 'hidden';
  let timer = null;

  const draw = () => {
    const album = DB.get().albums.find((a) => a.id === albumId);
    if (!album || !album.photos.length) { close(); return; }
    const ph = album.photos[idx];
    const liked = ph.likes.includes(u.id);
    back.innerHTML = `<div style="width:100%;max-width:860px">
      <div class="lightbox" style="position:relative;background:transparent;padding:0">
        <button class="icon-btn lb-close" data-x aria-label="Tutup">${Util.icon('close', 20)}</button>
        ${idx > 0 ? `<button class="lb-nav lb-prev" data-prev aria-label="Sebelumnya">${Util.icon('chevronLeft', 22)}</button>` : ''}
        ${idx < album.photos.length - 1 ? `<button class="lb-nav lb-next" data-next aria-label="Berikutnya">${Util.icon('chevron', 22)}</button>` : ''}
        <div style="display:flex;flex-direction:column;align-items:center">
          <img src="${ph.src}" alt="${Util.esc(ph.caption || 'Foto')}" style="max-height:62vh">
          <div class="card" style="width:100%;max-width:640px;margin-top:12px;padding:16px">
            <div class="row" style="justify-content:space-between"><div class="strong">${Util.esc(ph.caption || 'Foto kelas')}</div><a class="btn btn-sm" href="${ph.src}" download="elfzwolf-${Util.slug(ph.caption || 'foto')}.jpg">${Util.icon('download', 15)} Unduh</a></div>
            <div class="small muted" style="margin:6px 0 10px">${Util.icon('calendar', 14)} ${Util.fmtDate(ph.date || album.date)} · ${idx + 1}/${album.photos.length}</div>
            <div class="row" style="gap:8px;margin-bottom:10px"><button class="act ${liked ? 'liked' : ''}" data-like>${Util.icon('heart', 16)} ${ph.likes.length}</button><span class="small muted">${ph.comments ? ph.comments.length : 0} komentar</span></div>
            <div style="max-height:150px;overflow:auto;display:grid;gap:8px">${K.commentsHtml(ph.comments || [])}</div>
            <form class="comment-form" data-cf style="margin-top:10px">${Util.avatar(u, 30)}<input class="input" placeholder="Komentar foto…"><button class="btn btn-primary btn-icon" aria-label="Kirim">${Util.icon('send', 15)}</button></form>
          </div>
        </div>
      </div></div>`;
    bind();
  };
  const bind = () => {
    const album = DB.get().albums.find((a) => a.id === albumId); const ph = album.photos[idx];
    back.querySelector('[data-x]').addEventListener('click', close);
    const p = back.querySelector('[data-prev]'); if (p) p.addEventListener('click', () => { idx--; draw(); });
    const n = back.querySelector('[data-next]'); if (n) n.addEventListener('click', () => { idx++; draw(); });
    back.querySelector('[data-like]').addEventListener('click', () => { K.toggleLike(ph.likes, u.id); DB.save(); draw(); });
    back.querySelector('[data-cf]').addEventListener('submit', (e) => { e.preventDefault(); const inp = e.target.querySelector('input'); const v = inp.value.trim(); if (!v) return; ph.comments = ph.comments || []; ph.comments.push({ id: Util.uid('c'), authorId: u.id, body: v, createdAt: new Date().toISOString(), likes: [], replies: [] }); DB.save(); draw(); });
  };
  const close = () => { if (timer) clearInterval(timer); back.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft' && idx > 0) { idx--; draw(); } if (e.key === 'ArrowRight') { const al = DB.get().albums.find((a) => a.id === albumId); if (idx < al.photos.length - 1) { idx++; draw(); } } };
  document.addEventListener('keydown', onKey);
  back.addEventListener('click', (e) => { if (e.target === back) close(); });
  root.appendChild(back); draw();
  if (autoSlide) timer = setInterval(() => { const al = DB.get().albums.find((a) => a.id === albumId); idx = (idx + 1) % al.photos.length; draw(); }, 3000);
}

/* ================= POLLING ================= */
Views.polls = (root) => {
  const st = DB.get(); const u = App.user();
  const canCreate = u.role === 'admin' || u.role === 'guru' || ['Ketua Kelas', 'Wakil Ketua'].includes(u.jabatan);

  const renderPoll = (p) => {
    const total = p.options.reduce((n, o) => n + o.votes.length, 0);
    const voted = p.options.some((o) => o.votes.includes(u.id));
    const author = K.who(p.authorId);
    return `<div class="card card-pad stack" data-poll="${p.id}">
      <div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="row wrap" style="gap:6px"><span class="badge badge-brand">Polling</span>${p.closed ? '<span class="badge badge-gray">Ditutup</span>' : '<span class="badge badge-green">Aktif</span>'}${p.multiple ? '<span class="badge badge-sky">Pilih banyak</span>' : ''}</div><h2 style="font-size:18px;font-weight:800;margin-top:8px">${Util.esc(p.question)}</h2>${p.description ? `<p class="muted small" style="margin-top:4px">${Util.esc(p.description)}</p>` : ''}<div class="small muted" style="margin-top:6px">oleh ${Util.esc(author ? author.name : 'Admin')} · ${Util.timeAgo(p.createdAt)} · ${total} suara</div></div>
      ${(u.role === 'admin' || p.authorId === u.id) ? `<button class="icon-btn btn-sm" data-delpoll="${p.id}" aria-label="Hapus polling">${Util.icon('trash', 16)}</button>` : ''}</div>
      <div class="stack" style="gap:8px" data-opts="${p.id}">
        ${p.options.map((o) => {
          const pct = total ? Math.round(o.votes.length / total * 100) : 0;
          const chosen = o.votes.includes(u.id);
          const showResult = p.closed || voted;
          return `<div class="poll-opt ${chosen ? 'voted' : ''}" data-opt="${o.id}" data-pid="${p.id}" style="cursor:${p.closed || voted ? 'default' : 'pointer'}">
            <span class="bar" style="width:${showResult ? pct : 0}%"></span>
            ${!p.closed && !voted ? `<span class="poll-radio"></span>` : ''}
            <span class="strong small">${Util.esc(o.text)}</span>
            ${showResult ? `<span class="pct">${pct}%</span>` : ''}
          </div>`;
        }).join('')}
      </div>
      ${!p.closed && !voted ? `<button class="btn btn-primary" data-vote="${p.id}">${Util.icon('check', 16)} Kirim suara</button>` : ''}
      ${(u.role === 'admin' || p.authorId === u.id) && !p.closed ? `<button class="btn btn-sm btn-ghost" data-close-poll="${p.id}" style="justify-self:start">Tutup voting</button>` : ''}
    </div>`;
  };

  root.innerHTML = `
    ${UI.pageHead('Polling & Voting', 'Ambil keputusan kelas bersama-sama secara adil dan transparan.', canCreate ? `<button class="btn btn-primary" data-new-poll>${Util.icon('plus', 18)} Buat Polling</button>` : '', 'Partisipasi')}
    <div class="grid g-2" id="poll-list"></div>`;
  if (canCreate) root.querySelector('[data-new-poll]').addEventListener('click', openPollForm);

  const selection = {};
  const paint = () => {
    const list = DB.get().polls.slice().reverse();
    root.querySelector('#poll-list').innerHTML = list.length ? list.map(renderPoll).join('') : `<div style="grid-column:1/-1">${UI.empty('poll', 'Belum ada polling')}</div>`;
    root.querySelectorAll('[data-opt]').forEach((el) => el.addEventListener('click', () => {
      const p = DB.get().polls.find((x) => x.id === el.dataset.pid);
      if (p.closed || p.options.some((o) => o.votes.includes(u.id))) return;
      const oid = el.dataset.opt;
      if (!selection[p.id]) selection[p.id] = [];
      if (p.multiple) { if (selection[p.id].includes(oid)) selection[p.id] = selection[p.id].filter((x) => x !== oid); else selection[p.id].push(oid); }
      else selection[p.id] = [oid];
      root.querySelectorAll(`[data-pid="${p.id}"]`).forEach((o) => o.classList.toggle('voted', selection[p.id].includes(o.dataset.opt)));
    }));
    root.querySelectorAll('[data-vote]').forEach((b) => b.addEventListener('click', () => {
      const pid = b.dataset.vote; const sel = selection[pid] || [];
      if (!sel.length) { Util.toast('Pilih salah satu opsi dulu.', 'info'); return; }
      const p = DB.get().polls.find((x) => x.id === pid);
      sel.forEach((oid) => { const o = p.options.find((x) => x.id === oid); if (o) o.votes.push(u.id); });
      DB.save(); DB.log('Memberi suara pada polling: ' + p.question); Util.toast('Suara terkirim. Terima kasih!', 'success'); paint();
    }));
    root.querySelectorAll('[data-close-poll]').forEach((b) => b.addEventListener('click', async () => { if (await Util.confirmDialog('Tutup voting?', 'Peserta tidak bisa lagi memberi suara.', false)) { const p = DB.get().polls.find((x) => x.id === b.dataset.closePoll); p.closed = true; DB.save(); paint(); } }));
    root.querySelectorAll('[data-delpoll]').forEach((b) => b.addEventListener('click', async () => { if (await Util.confirmDialog('Hapus polling?', 'Data suara akan hilang.', true)) { const st2 = DB.get(); st2.polls = st2.polls.filter((x) => x.id !== b.dataset.delpoll); DB.save(); paint(); } }));
  };
  paint();
};

function openPollForm() {
  Util.modal({
    title: 'Buat polling', wide: true,
    body: `<div class="stack">
      <div class="field"><label>Pertanyaan</label><input class="input" id="po-q" placeholder="mis. Tujuan study tour?"></div>
      <div class="field"><label>Deskripsi (opsional)</label><input class="input" id="po-d" placeholder="Penjelasan singkat"></div>
      <div class="field"><label>Pilihan jawaban</label><div id="po-opts" class="stack" style="gap:8px"></div><button class="btn btn-sm btn-soft" data-add-opt style="margin-top:8px;justify-self:start">${Util.icon('plus', 15)} Tambah pilihan</button></div>
      <label class="row small strong" style="gap:8px;cursor:pointer"><input type="checkbox" id="po-multi"> Izinkan memilih lebih dari satu</label>
    </div>`,
    footer: `<button class="btn" data-close>Batal</button><button class="btn btn-primary" data-save>${Util.icon('check', 16)} Buat polling</button>`,
    onMount: (el, close) => {
      const box = el.querySelector('#po-opts');
      const addOpt = () => { const d = document.createElement('input'); d.className = 'input'; d.placeholder = 'Pilihan ' + (box.children.length + 1); box.appendChild(d); };
      addOpt(); addOpt();
      el.querySelector('[data-add-opt]').addEventListener('click', addOpt);
      el.querySelector('[data-save]').addEventListener('click', () => {
        const q = el.querySelector('#po-q').value.trim();
        const opts = [...box.querySelectorAll('input')].map((i) => i.value.trim()).filter(Boolean);
        if (!q || opts.length < 2) { Util.toast('Isi pertanyaan dan minimal 2 pilihan.', 'error'); return; }
        const st = DB.get();
        st.polls.push({ id: Util.uid('po'), question: q, description: el.querySelector('#po-d').value.trim(), options: opts.map((t) => ({ id: Util.uid('o'), text: t, votes: [] })), authorId: App.user().id, multiple: el.querySelector('#po-multi').checked, createdAt: new Date().toISOString(), closed: false });
        DB.save(); DB.log('Membuat polling: ' + q); DB.addNotification('Polling baru: ' + q, { type: 'poll', link: 'polling' }); Util.toast('Polling dibuat.', 'success'); close(); App.refresh();
      });
    }
  });
}

/* ================= KOTAK SARAN ================= */
Views.suggestions = (root) => {
  const st = DB.get(); const u = App.user(); const isAdmin = u.role === 'admin';
  root.innerHTML = `
    ${UI.pageHead('Kotak Saran Digital', 'Sampaikan ide, masukan, atau kritik membangun untuk kelas — bisa anonim.', '', 'Aspirasi')}
    <div class="grid g-2">
      <div class="card card-pad stack">
        <h3>${Util.icon('mail', 18)} Kirim saran</h3>
        <div class="field"><label>Saran / masukan</label><textarea class="textarea" id="sg-text" placeholder="Tulis saranmu untuk kelas…"></textarea></div>
        <label class="row small strong" style="gap:8px;cursor:pointer"><input type="checkbox" id="sg-anon"> Kirim sebagai anonim</label>
        <button class="btn btn-primary" data-send-sg>${Util.icon('send', 16)} Kirim saran</button>
      </div>
      <div class="card">
        <div class="card-head"><h3>${Util.icon('mail', 18)} ${isAdmin ? 'Semua saran' : 'Saran saya'}</h3><span class="badge badge-gray">${st.suggestions.length}</span></div>
        <div class="list" id="sg-list"></div>
      </div>
    </div>`;

  const paint = () => {
    const list = DB.get().suggestions.filter((s) => isAdmin || s.authorId === u.id);
    root.querySelector('#sg-list').innerHTML = list.length ? list.map((s) => `<div class="list-item" style="align-items:flex-start"><span class="stat-ic ${s.status === 'selesai' ? 'ic-green' : s.status === 'dibaca' ? 'ic-sky' : 'ic-amber'}" style="width:36px;height:36px">${Util.icon('mail', 16)}</span>
      <div class="li-main"><div class="li-title" style="white-space:normal">${Util.esc(s.text)}</div><div class="li-sub">${s.anonymous ? 'Anonim' : Util.esc(K.nameOf(s.authorId))} · ${Util.timeAgo(s.createdAt)}${isAdmin ? ' · ' + s.status : ''}</div>
      ${isAdmin ? `<div class="row" style="gap:6px;margin-top:6px"><select class="select" data-status="${s.id}" style="width:auto;padding:5px 10px;font-size:12px"><option value="baru" ${s.status === 'baru' ? 'selected' : ''}>Baru</option><option value="dibaca" ${s.status === 'dibaca' ? 'selected' : ''}>Dibaca</option><option value="selesai" ${s.status === 'selesai' ? 'selected' : ''}>Selesai</option></select><button class="act" data-delsg="${s.id}" style="color:var(--danger)">${Util.icon('trash', 14)} Hapus</button></div>` : ''}</div>
    </div>`).join('') : `<div class="empty" style="padding:30px">${Util.icon('mail', 40)}<h4>Belum ada saran</h4></div>`;
    if (isAdmin) {
      root.querySelectorAll('[data-status]').forEach((sel) => sel.addEventListener('change', () => { const s = DB.get().suggestions.find((x) => x.id === sel.dataset.status); s.status = sel.value; DB.save(); Util.toast('Status diperbarui.', 'success'); }));
      root.querySelectorAll('[data-delsg]').forEach((b) => b.addEventListener('click', () => { const st2 = DB.get(); st2.suggestions = st2.suggestions.filter((x) => x.id !== b.dataset.delsg); DB.save(); paint(); }));
    }
  };
  paint();
  root.querySelector('[data-send-sg]').addEventListener('click', () => {
    const text = root.querySelector('#sg-text').value.trim();
    if (text.length < 5) { Util.toast('Tulis saran minimal 5 karakter.', 'error'); return; }
    const anon = root.querySelector('#sg-anon').checked;
    DB.get().suggestions.unshift({ id: Util.uid('s'), text, authorId: u.id, anonymous: anon, createdAt: new Date().toISOString(), status: 'baru' });
    DB.save(); DB.log('Mengirim saran'); Util.toast('Saran terkirim. Terima kasih!', 'success'); root.querySelector('#sg-text').value = ''; root.querySelector('#sg-anon').checked = false; paint();
  });
};

/* ================= CHAT ================= */
Views.chat = (root) => {
  const st = DB.get(); const u = App.user();
  const rooms = st.chats.rooms;
  if (u.role === 'siswa') {
    const main = rooms.find((r) => r.id === 'cr1');
    if (main && !main.memberIds.includes(u.id)) main.memberIds.push(u.id);
  }
  const myRooms = rooms.filter((r) => r.memberIds.includes(u.id) || r.type === 'group' && r.id === 'cr1');
  let active = myRooms[0] ? myRooms[0].id : null;
  if (window.__pendingChatWith) { active = ensurePrivate(window.__pendingChatWith); window.__pendingChatWith = null; }

  const stRemote = window.Store ? Store.status : 'not-configured';
  const chatBannerBg = stRemote === 'connected' ? 'rgba(16,185,129,.10)' : stRemote === 'table-missing' ? 'rgba(245,158,11,.12)' : 'var(--violet-soft)';
  const chatBannerIc = stRemote === 'connected' ? 'ic-green' : stRemote === 'table-missing' ? 'ic-amber' : 'ic-brand';
  const chatBannerTitle = stRemote === 'connected' ? 'Mode online aktif.' : stRemote === 'table-missing' ? 'Tabel Supabase belum dibuat.' : (window.Store && Store.enabled) ? 'Sinkronisasi siap.' : 'Mode lokal (perangkat ini).';
  const chatBannerMsg = stRemote === 'connected'
    ? 'Pesan/file akan tersinkron lewat Supabase. Pastikan semua orang membuka link web yang sama.'
    : stRemote === 'table-missing'
      ? 'Config Supabase sudah aktif, tinggal jalankan supabase/setup-store.sql di Supabase SQL Editor agar chat tersinkron antar perangkat.'
      : (window.Store && Store.enabled)
        ? 'Config Supabase sudah terisi. Pesan akan tersinkron otomatis saat server siap.'
        : 'Pesan tersimpan di perangkatmu. Supaya bisa dipakai orang lain, isi Supabase di Integrasi & AI lalu publish ke GitHub Pages.';

  root.innerHTML = `
    ${UI.pageHead('Chat', 'Pesan pribadi, grup kelas, dan grup mata pelajaran.', `<button class="btn" data-newchat>${Util.icon('user', 17)} Chat dengan guru</button>`, 'Pesan')}
    <div class="card card-pad" style="margin-bottom:14px;background:${chatBannerBg};border-color:transparent"><div class="row" style="gap:10px"><span class="stat-ic ${chatBannerIc}" style="width:36px;height:36px">${Util.icon(stRemote === 'connected' ? 'check' : 'sparkles', 18)}</span><div class="small"><strong>${chatBannerTitle}</strong> ${chatBannerMsg}</div></div></div>
    <div class="chat-layout" id="chat-layout">
      <div class="chat-list">
        <div class="chat-list-head"><div class="input-icon">${Util.icon('search', 16)}<input class="input" id="chat-search" placeholder="Cari percakapan…" style="padding-top:8px;padding-bottom:8px"></div></div>
        <div class="chat-list-scroll" id="room-list"></div>
      </div>
      <div class="chat-window" id="chat-window"></div>
    </div>`;

  const layout = root.querySelector('#chat-layout');
  const paintList = () => {
    const q = (root.querySelector('#chat-search').value || '').toLowerCase();
    const list = myRooms.filter((r) => r.name.toLowerCase().includes(q));
    root.querySelector('#room-list').innerHTML = list.map((r) => {
      const last = r.messages[r.messages.length - 1];
      const isPrivate = r.type === 'private';
      const other = isPrivate ? r.memberIds.map((id) => K.who(id)).find((x) => x && x.id !== u.id) : null;
      const av = isPrivate ? Util.avatar(other || u, 42, other && other.online) : `<span class="stat-ic ic-brand" style="width:42px;height:42px">${Util.icon(r.icon || 'users', 20)}</span>`;
      const prev = last ? ((last.authorId === u.id ? 'Kamu: ' : '') + (last.text ? Util.esc(last.text) : (last.media ? '[File] ' + Util.esc(last.media.name || 'Lampiran') : ''))) : 'Belum ada pesan';
      return `<div class="chat-item ${r.id === active ? 'active' : ''}" data-room="${r.id}">${av}
        <div class="ci-main"><div class="ci-name">${Util.esc(r.name)}${isPrivate && other ? `<span class="dot-online" style="width:7px;height:7px"></span>` : ''}</div><div class="ci-prev">${prev}</div></div></div>`;
    }).join('') || `<div class="empty" style="padding:30px">${Util.icon('chat', 40)}<h4>Belum ada chat</h4></div>`;
    root.querySelectorAll('[data-room]').forEach((el) => el.addEventListener('click', () => { active = el.dataset.room; layout.classList.add('view-chat'); paintList(); paintWindow(); }));
  };

  const renderMsg = (m, me) => {
    const mine = m.authorId === me.id;
    const media = m.media ? (
      m.media.type === 'image' ? `<div class="chat-media"><img src="${m.media.src}" alt="${Util.esc(m.media.name || 'Foto')}" loading="lazy"></div>` :
      m.media.type === 'video' ? `<div class="chat-media"><video src="${m.media.src}" controls preload="metadata"></video></div>` :
      m.media.type === 'audio' ? `<div class="chat-media"><audio src="${m.media.src}" controls preload="metadata" style="width:100%"></audio></div>` :
      `<a class="doc-link chat-doc" href="${m.media.src}" download="${Util.esc(m.media.name || 'file')}" target="_blank" rel="noopener"><span class="doc-ic">${Util.icon('doc', 18)}</span><div style="min-width:0"><div class="strong small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${Util.esc(m.media.name || 'File')}</div><div class="small muted">Ketuk untuk unduh / buka</div></div></a>`
    ) : '';
    const text = m.text ? `<div class="b-text">${Util.highlight(m.text)}</div>` : '';
    return `<div class="bubble ${mine ? 'me' : ''}">${!mine ? `<div class="b-author">${Util.esc(K.nameOf(m.authorId))}</div>` : ''}${media}${text}<div class="b-time">${Util.fmtTime(m.ts)}</div></div>`;
  };

  const paintWindow = () => {
    const room = rooms.find((r) => r.id === active);
    const win = root.querySelector('#chat-window');
    if (!room) { win.innerHTML = `<div class="empty" style="margin:auto">${Util.icon('chat', 46)}<h4>Pilih percakapan</h4></div>`; return; }
    const isPrivate = room.type === 'private';
    const other = isPrivate ? room.memberIds.map((id) => K.who(id)).find((x) => x && x.id !== u.id) : null;
    win.innerHTML = `<div class="chat-top"><button class="icon-btn btn-sm" data-backchat style="display:none" aria-label="Kembali">${Util.icon('chevronLeft', 18)}</button>
      ${isPrivate ? Util.avatar(other || u, 38, other && other.online) : `<span class="stat-ic ic-brand" style="width:38px;height:38px">${Util.icon(room.icon || 'users', 18)}</span>`}
      <div style="flex:1"><div class="strong">${Util.esc(room.name)}</div><div class="small muted">${isPrivate ? (other && other.online ? 'Online' : 'Terakhir dilihat baru saja') : room.memberIds.length + ' anggota'}</div></div></div>
      <div class="chat-scroll" id="chat-scroll">${room.messages.map((m) => renderMsg(m, u)).join('') || `<div class="empty" style="margin:auto">${Util.icon('chat', 40)}<h4>Mulai percakapan</h4><div class="small">Kirim pesan pertama atau lampirkan file.</div></div>`}</div>
      <div class="chat-compose">
        <div id="chat-file-preview" class="chat-file-preview hidden"></div>
        <form class="chat-input" data-chatform>
          ${Util.avatar(u, 34)}
          <label class="icon-btn btn-sm" style="cursor:pointer;flex:none" aria-label="Lampirkan file" title="Lampirkan file apa saja">
            ${Util.icon('doc', 18)}<input type="file" id="chat-file" style="display:none" accept="*/*">
          </label>
          <input class="input" placeholder="Tulis pesan atau keterangan file…" autocomplete="off">
          <button class="btn btn-primary btn-icon" aria-label="Kirim">${Util.icon('send', 17)}</button>
        </form>
      </div>`;
    const back = win.querySelector('[data-backchat]');
    if (back) { back.style.display = 'inline-grid'; back.addEventListener('click', () => { layout.classList.remove('view-chat'); }); }

    let pendingFile = null;
    const fileInp = win.querySelector('#chat-file');
    const preview = win.querySelector('#chat-file-preview');
    const showPreview = (f) => {
      pendingFile = f;
      if (!f) { preview.classList.add('hidden'); preview.innerHTML = ''; return; }
      preview.classList.remove('hidden');
      const label = f.type.startsWith('image/') ? 'Foto' : f.type.startsWith('video/') ? 'Video' : f.type.startsWith('audio/') ? 'Audio' : 'Dokumen';
      preview.innerHTML = `<div class="file-pill"><span class="stat-ic ic-brand" style="width:28px;height:28px">${Util.icon('doc', 14)}</span><span class="small strong" style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${Util.esc(f.name)}</span><span class="small muted">${label}</span><button type="button" class="act" data-clear-file aria-label="Hapus lampiran">${Util.icon('close', 14)}</button></div>`;
      preview.querySelector('[data-clear-file]').addEventListener('click', () => { fileInp.value = ''; showPreview(null); });
    };
    fileInp.addEventListener('change', () => {
      const f = fileInp.files[0];
      if (!f) return showPreview(null);
      if (f.size > 1.5 * 1024 * 1024) { Util.toast('File terlalu besar (maks 1,5 MB). Kirim file lebih kecil atau foto.', 'error'); fileInp.value = ''; return; }
      showPreview(f);
    });

    win.querySelector('[data-chatform]').addEventListener('submit', async (e) => {
      e.preventDefault();
      const inp = e.target.querySelector('input');
      const v = inp.value.trim();
      if (!v && !pendingFile) return;
      let media = null;
      if (pendingFile) {
        try {
          if (pendingFile.type.startsWith('image/')) media = { type: 'image', src: await Util.readImage(pendingFile, 1280, 0.8), name: pendingFile.name };
          else media = { type: pendingFile.type.startsWith('video/') ? 'video' : pendingFile.type.startsWith('audio/') ? 'audio' : 'file', src: await K.readFile(pendingFile), name: pendingFile.name, mime: pendingFile.type };
        } catch (err) { Util.toast('Gagal membaca file.', 'error'); return; }
      }
      room.messages.push({ id: Util.uid('m'), authorId: u.id, text: v, media, ts: new Date().toISOString() });
      DB.save(); paintList(); paintWindow();
    });
    const sc = win.querySelector('#chat-scroll'); if (sc) sc.scrollTop = sc.scrollHeight;
  };

  function ensurePrivate(userId) {
    const existing = rooms.find((r) => r.type === 'private' && r.memberIds.includes(u.id) && r.memberIds.includes(userId));
    if (existing) return existing.id;
    const other = K.who(userId);
    const room = { id: Util.uid('cr'), name: other ? other.name : 'Chat pribadi', type: 'private', memberIds: [u.id, userId], icon: 'user', messages: [] };
    rooms.push(room); DB.save(); myRooms.push(room); return room.id;
  }

  root.querySelector('[data-newchat]').addEventListener('click', () => {
    const teachers = st.users.filter((x) => x.role === 'guru' || x.role === 'admin');
    Util.modal({
      title: 'Chat dengan guru', body: `<div class="list">${teachers.map((t) => `<div class="list-item" data-pick="${t.id}" style="cursor:pointer">${Util.avatar(t, 40, t.online)}<div class="li-main"><div class="li-title">${Util.esc(t.name)}</div><div class="li-sub">${Util.esc(t.subject || t.jabatan)}</div></div>${Util.icon('chevron', 16)}</div>`).join('')}</div>`,
      onMount: (el, close) => el.querySelectorAll('[data-pick]').forEach((p) => p.addEventListener('click', () => { active = ensurePrivate(p.dataset.pick); layout.classList.add('view-chat'); close(); paintList(); paintWindow(); }))
    });
  });
  root.querySelector('#chat-search').addEventListener('input', paintList);

  window.openChatWith = (userId) => { active = ensurePrivate(userId); layout.classList.add('view-chat'); paintList(); paintWindow(); };
  paintList(); paintWindow();
};
