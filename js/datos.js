/* ================= ELFZWOLF — Capa de datos (localStorage) ================= */
const DB = (() => {
  const KEY = 'elfzwolf_db_v1';
  const NOW = Date.now();
  const H = 3600000, D = 86400000;

  const iso = (offsetMs) => new Date(NOW - offsetMs).toISOString();
  const dateStr = (offsetDays) => {
    const d = new Date(NOW + offsetDays * D);
    return d.toISOString().slice(0, 10);
  };

  const BADGES = [
    { id: 'rajin', name: 'Siswa Rajin', icon: 'star', desc: 'Konsisten mengerjakan tugas tepat waktu.', color: 'amber' },
    { id: 'aktif', name: 'Siswa Aktif', icon: 'sparkles', desc: 'Sering berpartisipasi di forum dan kegiatan.', color: 'brand' },
    { id: 'prestasi', name: 'Siswa Berprestasi', icon: 'trophy', desc: 'Meraih prestasi akademik maupun non-akademik.', color: 'green' },
    { id: 'kuis', name: 'Juara Kuis', icon: 'game', desc: 'Skor tertinggi di kuis pengetahuan umum.', color: 'sky' },
    { id: 'kolektor', name: 'Kolektor Poin', icon: 'chart', desc: 'Mengumpulkan poin keaktifan terbanyak.', color: 'rose' },
    { id: 'hadir', name: 'Kehadiran Penuh', icon: 'check', desc: 'Hadir tanpa absen selama satu semester.', color: 'green' }
  ];

  const students = [
    { id: 'u_haris', username: 'haris', password: 'siswa123', name: 'Haris Pratama', role: 'siswa', jabatan: 'Ketua Kelas', nis: '2411001', gender: 'L', email: 'haris@elfzwolf.sch.id', bio: 'Suka teknologi dan suka membantu teman belajar coding.', motto: 'Belajar hari ini, juara esok hari.', points: 980, badges: ['aktif', 'rajin'], online: true, avatar: null },
    { id: 'u_nabila', username: 'nabila', password: 'siswa123', name: 'Nabila Putri', role: 'siswa', jabatan: 'Wakil Ketua', nis: '2411002', gender: 'P', email: 'nabila@elfzwolf.sch.id', bio: 'Hobi menulis dan fotografi. Suka mengabadikan momen kelas.', motto: 'Setiap momen layak dikenang.', points: 1120, badges: ['aktif', 'prestasi'], online: true, avatar: null },
    { id: 'u_rizky', username: 'rizky', password: 'siswa123', name: 'Rizky Maulana', role: 'siswa', jabatan: 'Sekretaris', nis: '2411003', gender: 'L', email: 'rizky@elfzwolf.sch.id', bio: 'Rapi soal catatan, suka berdiskusi di forum.', motto: 'Detail kecil menentukan hasil besar.', points: 1340, badges: ['rajin', 'aktif', 'kolektor'], online: true, avatar: null },
    { id: 'u_salsa', username: 'salsa', password: 'siswa123', name: 'Salsabila Zahra', role: 'siswa', jabatan: 'Bendahara', nis: '2411004', gender: 'P', email: 'salsa@elfzwolf.sch.id', bio: 'Pencinta matematika dan seni musik.', motto: 'Seimbang antara logika dan rasa.', points: 1050, badges: ['rajin'], online: false, avatar: null },
    { id: 'u_dimas', username: 'dimas', password: 'siswa123', name: 'Dimas Saputra', role: 'siswa', jabatan: 'Anggota', nis: '2411005', gender: 'L', email: 'dimas@elfzwolf.sch.id', bio: 'Atlet futsal kelas dan suka game edukasi.', motto: 'Tetap semangat, jangan menyerah.', points: 760, badges: ['aktif'], online: false, avatar: null },
    { id: 'u_alya', username: 'alya', password: 'siswa123', name: 'Alya Rahmawati', role: 'siswa', jabatan: 'Anggota', nis: '2411006', gender: 'P', email: 'alya@elfzwolf.sch.id', bio: 'Suka kimia dan eksperimen kecil di rumah.', motto: 'Rasa ingin tahu adalah awal penemuan.', points: 890, badges: ['prestasi'], online: true, avatar: null },
    { id: 'u_fajar', username: 'fajar', password: 'siswa123', name: 'Fajar Nugroho', role: 'siswa', jabatan: 'Anggota', nis: '2411007', gender: 'L', email: 'fajar@elfzwolf.sch.id', bio: 'Suka sejarah dan cerita masa lalu.', motto: 'Masa lalu mengajarkan masa depan.', points: 720, badges: ['rajin'], online: false, avatar: null },
    { id: 'u_intan', username: 'intan', password: 'siswa123', name: 'Intan Permata', role: 'siswa', jabatan: 'Anggota', nis: '2411008', gender: 'P', email: 'intan@elfzwolf.sch.id', bio: 'Penyuka bahasa dan puisi.', motto: 'Kata-kata baik membawa kebaikan.', points: 840, badges: ['aktif'], online: true, avatar: null },
    { id: 'u_bagas', username: 'bagas', password: 'siswa123', name: 'Bagas Wicaksono', role: 'siswa', jabatan: 'Anggota', nis: '2411009', gender: 'L', email: 'bagas@elfzwolf.sch.id', bio: 'Suka fisika dan merakit alat sederhana.', motto: 'Coba dulu, gagal itu bagian belajar.', points: 690, badges: [], online: false, avatar: null },
    { id: 'u_citra', username: 'citra', password: 'siswa123', name: 'Citra Lestari', role: 'siswa', jabatan: 'Anggota', nis: '2411010', gender: 'P', email: 'citra@elfzwolf.sch.id', bio: 'Suka desain grafis dan ilustrasi.', motto: 'Kreativitas tanpa batas.', points: 920, badges: ['aktif', 'prestasi'], online: false, avatar: null },
    { id: 'u_eko', username: 'eko', password: 'siswa123', name: 'Eko Prasetyo', role: 'siswa', jabatan: 'Anggota', nis: '2411011', gender: 'L', email: 'eko@elfzwolf.sch.id', bio: 'Suka biologi dan alam bebas.', motto: 'Jaga alam, jaga masa depan.', points: 640, badges: [], online: false, avatar: null },
    { id: 'u_fitri', username: 'fitri', password: 'siswa123', name: 'Fitri Handayani', role: 'siswa', jabatan: 'Anggota', nis: '2411012', gender: 'P', email: 'fitri@elfzwolf.sch.id', bio: 'Suka memasak dan berorganisasi.', motto: 'Kerja sama kunci keberhasilan.', points: 810, badges: ['rajin'], online: true, avatar: null },
    { id: 'u_gilang', username: 'gilang', password: 'siswa123', name: 'Gilang Ramadhan', role: 'siswa', jabatan: 'Anggota', nis: '2411013', gender: 'L', email: 'gilang@elfzwolf.sch.id', bio: 'Suka basket dan musik.', motto: 'Berani tampil, berani menang.', points: 700, badges: ['aktif'], online: false, avatar: null },
    { id: 'u_hana', username: 'hana', password: 'siswa123', name: 'Hana Safitri', role: 'siswa', jabatan: 'Anggota', nis: '2411014', gender: 'P', email: 'hana@elfzwolf.sch.id', bio: 'Suka membaca novel dan bercerita.', motto: 'Buku adalah jendela dunia.', points: 960, badges: ['rajin', 'aktif'], online: false, avatar: null },
    { id: 'u_ilham', username: 'ilham', password: 'siswa123', name: 'Ilham Kurniawan', role: 'siswa', jabatan: 'Anggota', nis: '2411015', gender: 'L', email: 'ilham@elfzwolf.sch.id', bio: 'Suka pemrograman dan robotik.', motto: 'Kode adalah kekuatan baru.', points: 1280, badges: ['prestasi', 'kuis'], online: true, avatar: null },
    { id: 'u_jihan', username: 'jihan', password: 'siswa123', name: 'Jihan Aulia', role: 'siswa', jabatan: 'Anggota', nis: '2411016', gender: 'P', email: 'jihan@elfzwolf.sch.id', bio: 'Suka ekonomi dan berwirausaha kecil.', motto: 'Kreatif dan mandiri.', points: 780, badges: ['aktif'], online: false, avatar: null },
    { id: 'u_kevin', username: 'kevin', password: 'siswa123', name: 'Kevin Aditya', role: 'siswa', jabatan: 'Anggota', nis: '2411017', gender: 'L', email: 'kevin@elfzwolf.sch.id', bio: 'Suka bola dan konten kreatif.', motto: 'Sehat dulu, baru juara.', points: 660, badges: [], online: false, avatar: null },
    { id: 'u_luna', username: 'luna', password: 'siswa123', name: 'Luna Maharani', role: 'siswa', jabatan: 'Anggota', nis: '2411018', gender: 'P', email: 'luna@elfzwolf.sch.id', bio: 'Suka menyanyi dan tampil di panggung.', motto: 'Suara hati tak pernah salah.', points: 870, badges: ['prestasi'], online: true, avatar: null }
  ];

  const teachers = [
    { id: 'u_ratna', username: 'ratna', password: 'guru123', name: 'Ratna Kusumaningrum, S.Pd.', role: 'guru', jabatan: 'Wali Kelas XI ELFZWOLF', nis: 'G-2001', gender: 'P', email: 'ratna@smansapemalang.sch.id', subject: 'Matematika', bio: 'Wali kelas yang ramah dan suka mendorong siswa tampil percaya diri.', motto: 'Setiap siswa punya cara bersinar sendiri.', points: 0, badges: [], online: true, avatar: null },
    { id: 'u_budi', username: 'budi', password: 'guru123', name: 'Budi Santoso, S.Pd.', role: 'guru', jabatan: 'Guru Fisika', nis: 'G-2002', gender: 'L', email: 'budi@smansapemalang.sch.id', subject: 'Fisika', bio: 'Suka menjelaskan fisika lewat percobaan sederhana.', motto: 'Belajar sambil mencoba.', points: 0, badges: [], online: false, avatar: null },
    { id: 'u_sari', username: 'sari', password: 'guru123', name: 'Sari Wijayanti, S.Pd.', role: 'guru', jabatan: 'Guru Bahasa Indonesia', nis: 'G-2003', gender: 'P', email: 'sari@smansapemalang.sch.id', subject: 'Bahasa Indonesia', bio: 'Pencinta sastra yang suka diskusi di kelas.', motto: 'Bahasa mempersatukan.', points: 0, badges: [], online: true, avatar: null },
    { id: 'u_andi', username: 'andi', password: 'guru123', name: 'Andi Prasetya, M.Pd.', role: 'guru', jabatan: 'Guru Bahasa Inggris', nis: 'G-2004', gender: 'L', email: 'andi@smansapemalang.sch.id', subject: 'Bahasa Inggris', bio: 'Membuat Bahasa Inggris jadi menyenangkan.', motto: 'Practice makes perfect.', points: 0, badges: [], online: false, avatar: null },
    { id: 'u_dewi', username: 'dewi', password: 'guru123', name: 'Dewi Anggraini, S.Pd.', role: 'guru', jabatan: 'Guru Kimia', nis: 'G-2005', gender: 'P', email: 'dewi@smansapemalang.sch.id', subject: 'Kimia', bio: 'Suka eksperimen lab yang seru dan aman.', motto: 'Ikuti prosesnya, nikmati hasilnya.', points: 0, badges: [], online: false, avatar: null },
    { id: 'u_joko', username: 'joko', password: 'guru123', name: 'Joko Susilo, S.Pd.', role: 'guru', jabatan: 'Guru Sejarah', nis: 'G-2006', gender: 'L', email: 'joko@smansapemalang.sch.id', subject: 'Sejarah', bio: 'Bercerita sejarah seperti film.', motto: 'Jas merah, sekali berarti.', points: 0, badges: [], online: false, avatar: null }
  ];

  const admin = {
    id: 'u_admin', username: 'admin', password: 'admin123', name: 'Administrator Kelas', role: 'admin',
    jabatan: 'Administrator', nis: 'ADM-01', gender: '-', email: 'admin@elfzwolf.sch.id',
    bio: 'Mengelola seluruh konten dan pengguna website kelas.', motto: 'Rapi, aman, dan transparan.',
    points: 0, badges: [], online: true, avatar: null
  };

  const comments = (list) => list.map((c) => ({ id: Util.uid('c'), authorId: c[0], body: c[1], createdAt: c[2], likes: [], replies: (c[3] || []).map((r) => ({ id: Util.uid('r'), authorId: r[0], body: r[1], createdAt: r[2] })) }));

  const seed = () => ({
    version: 1,
    classInfo: {
      name: 'ELFZWOLF', level: 'XI', fullName: 'XI ELFZWOLF', school: 'SMA N 1 Pemalang',
      motto: 'Bersama tumbuh, bersama berprestasi.',
      yel: 'Elfzwolf! Satu hati, satu langkah, juara!',
      logo: 'imagenes/logo.svg', banner: 'imagenes/banner.svg',
      room: 'Gedung B · Ruang 11-A', floor: 'Lantai 2', schoolAddress: 'Jl. Kolonel Sugiono No. 1, Pemalang, Jawa Tengah',
      history: 'Kelas XI ELFZWOLF terbentuk pada tahun ajaran 2025/2026 dari siswa-siswi terpilih lintas minat. Nama "ELFZWOLF" lahir dari semangat kebersamaan — elf melambangkan kecerdikan dan wolf melambangkan kekompakan dalam satu kawanan. Sejak awal, kelas ini berkomitmen menjadi kelas yang aktif, kreatif, dan saling mendukung.',
      vision: 'Menjadi kelas yang unggul dalam prestasi, erat dalam kebersamaan, dan berakhlak mulia.',
      missions: [
        'Membangun kebiasaan belajar yang konsisten dan menyenangkan.',
        'Saling menghargai perbedaan dan memperkuat kerja sama tim.',
        'Aktif berkontribusi dalam kegiatan sekolah maupun masyarakat.',
        'Memanfaatkan teknologi secara positif untuk belajar.'
      ],
      philosophy: 'Logo ELFZWOLF menggabungkan bentuk perisai sebagai lambang tanggung jawab, kepala serigala sebagai simbol keberanian dan kesetiaan kawanan, serta warna ungu yang melambangkan kreativitas dan keanggunan.',
      achievements: [
        { title: 'Juara 1 Lomba Cerdas Cermat Tingkat Sekolah', year: '2025', level: 'Sekolah' },
        { title: 'Juara 2 Futsal Piala Kepala Sekolah', year: '2025', level: 'Sekolah' },
        { title: 'Juara 3 Lomba Poster Digital', year: '2025', level: 'Kabupaten' },
        { title: 'Kelas dengan Kebersihan Terbaik', year: '2025', level: 'Sekolah' }
      ],
      waliKelas: 'Ratna Kusumaningrum, S.Pd.',
      ketua: 'Haris Pratama', wakil: 'Nabila Putri',
      tagline: 'Satu kelas, seribu cerita.'
    },
    users: [...students, ...teachers, admin],
    session: null,
    loginHistory: [],
    badges: BADGES,
    schedule: {
      Senin: [
        { time: '07:00–08:30', name: 'Upacara & Pembinaan', teacher: 'Ratna Kusumaningrum, S.Pd.', room: 'Lapangan' },
        { time: '08:30–10:00', name: 'Matematika', teacher: 'Ratna Kusumaningrum, S.Pd.', room: '11-A' },
        { time: '10:15–11:45', name: 'Bahasa Indonesia', teacher: 'Sari Wijayanti, S.Pd.', room: '11-A' },
        { time: '12:30–14:00', name: 'Fisika', teacher: 'Budi Santoso, S.Pd.', room: 'Lab IPA' }
      ],
      Selasa: [
        { time: '07:00–08:30', name: 'Bahasa Inggris', teacher: 'Andi Prasetya, M.Pd.', room: '11-A' },
        { time: '08:30–10:00', name: 'Kimia', teacher: 'Dewi Anggraini, S.Pd.', room: 'Lab Kimia' },
        { time: '10:15–11:45', name: 'Sejarah', teacher: 'Joko Susilo, S.Pd.', room: '11-A' },
        { time: '12:30–14:00', name: 'Matematika Lanjut', teacher: 'Ratna Kusumaningrum, S.Pd.', room: '11-A' }
      ],
      Rabu: [
        { time: '07:00–08:30', name: 'Fisika', teacher: 'Budi Santoso, S.Pd.', room: 'Lab IPA' },
        { time: '08:30–10:00', name: 'Bahasa Indonesia', teacher: 'Sari Wijayanti, S.Pd.', room: '11-A' },
        { time: '10:15–11:45', name: 'Bahasa Inggris', teacher: 'Andi Prasetya, M.Pd.', room: '11-A' },
        { time: '12:30–14:00', name: 'Pendidikan Agama', teacher: 'Ratna Kusumaningrum, S.Pd.', room: '11-A' }
      ],
      Kamis: [
        { time: '07:00–08:30', name: 'Kimia', teacher: 'Dewi Anggraini, S.Pd.', room: 'Lab Kimia' },
        { time: '08:30–10:00', name: 'Sejarah', teacher: 'Joko Susilo, S.Pd.', room: '11-A' },
        { time: '10:15–11:45', name: 'Matematika', teacher: 'Ratna Kusumaningrum, S.Pd.', room: '11-A' },
        { time: '12:30–14:00', name: 'Seni Budaya', teacher: 'Sari Wijayanti, S.Pd.', room: 'Ruang Seni' }
      ],
      Jumat: [
        { time: '07:00–07:45', name: 'Literasi & Sholat Jumat', teacher: 'Ratna Kusumaningrum, S.Pd.', room: '11-A' },
        { time: '07:45–09:15', name: 'PJOK', teacher: 'Budi Santoso, S.Pd.', room: 'Lapangan' },
        { time: '09:30–11:00', name: 'Bahasa Inggris', teacher: 'Andi Prasetya, M.Pd.', room: '11-A' },
        { time: '11:00–11:45', name: 'Pengembangan Diri', teacher: 'Ratna Kusumaningrum, S.Pd.', room: '11-A' }
      ]
    },
    events: [
      { id: 'e1', date: dateStr(0), title: 'Kerja kelompok proyek Fisika', type: 'kegiatan' },
      { id: 'e2', date: dateStr(2), title: 'Ulangan harian Matematika', type: 'ujian' },
      { id: 'e3', date: dateStr(5), title: 'Batas pengumpulan esai Bahasa Indonesia', type: 'tugas' },
      { id: 'e4', date: dateStr(9), title: 'Study tour ke Yogyakarta', type: 'kegiatan' },
      { id: 'e5', date: dateStr(14), title: 'Rapat pengurus kelas', type: 'rapat' },
      { id: 'e6', date: dateStr(-3), title: 'Lomba kebersihan kelas', type: 'kegiatan' }
    ],
    announcements: [
      { id: 'a1', title: 'Persiapan Study Tour ke Yogyakarta', body: 'Halo ELFZWOLF! Study tour kelas akan dilaksanakan pada awal bulan depan. Mohon siapkan: (1) konfirmasi keikutsertaan ke bendahara, (2) uang muka sebelum tanggal 20, (3) fotokopi kartu pelajar. Detail rundown akan diumumkan menyusul. Kalau ada pertanyaan, tulis di kolom komentar ya!', category: 'kegiatan', authorId: 'u_ratna', authorRole: 'guru', pinned: true, important: true, archived: false, publishAt: iso(2 * D), createdAt: iso(2 * D), likes: ['u_haris', 'u_nabila', 'u_rizky', 'u_salsa'], comments: comments([['u_nabila', 'Siap Bu! Sudah saya catat tanggalnya. @salsa nanti aku koordinasi ya.', iso(1.6 * D), [['u_salsa', 'Oke Nab, aku tunggu di grup bendahara 😊', iso(1.5 * D)]]], ['u_dimas', 'Kalau boleh usul, rundown dibagikan H-3 biar bisa siapkan barang.', iso(1.2 * D)]]) },
      { id: 'a2', title: 'Jadwal Ulangan Harian Matematika', body: 'Ulangan harian Matematika (Bab Turunan) akan dilaksanakan hari Rabu. Materi: aturan turunan, turunan fungsi aljabar, dan aplikasi sederhana. Bawa alat tulis lengkap dan kalkulator ilmiah. Selamat belajar, jangan lupa istirahat cukup.', category: 'ujian', authorId: 'u_ratna', authorRole: 'guru', pinned: false, important: true, archived: false, publishAt: iso(5 * H), createdAt: iso(5 * H), likes: ['u_haris', 'u_alya', 'u_ilham'], comments: comments([['u_alya', 'Bu, boleh minta kisi-kisi singkatnya?', iso(4 * H), [['u_ratna', 'Nanti ibu share di grup mata pelajaran, ya. Fokus ke latihan soal 1–10 dulu.', iso(3.5 * H)]]]]) },
      { id: 'a3', title: 'Perubahan Jam Pelajaran Hari Jumat', body: 'Khusus Jumat besok, jam pelajaran dimajukan 15 menit karena ada kegiatan sekolah. Mohon datang lebih awal pukul 06.45. Terima kasih atas perhatiannya.', category: 'jadwal', authorId: 'u_admin', authorRole: 'admin', pinned: false, important: false, archived: false, publishAt: iso(26 * H), createdAt: iso(26 * H), likes: ['u_rizky', 'u_fitri'], comments: [] },
      { id: 'a4', title: 'Libur Nasional: Hari Besar', body: 'Diberitahukan bahwa hari Senin depan adalah libur nasional. Kegiatan belajar diliburkan dan masuk kembali seperti biasa pada hari berikutnya. Gunakan waktu untuk istirahat dan berkumpul bersama keluarga.', category: 'libur', authorId: 'u_admin', authorRole: 'admin', pinned: false, important: false, archived: false, publishAt: iso(3 * D), createdAt: iso(3 * D), likes: ['u_kevin', 'u_gilang'], comments: [] },
      { id: 'a5', title: 'Piket Kebersihan Minggu Ini', body: 'Halo teman-teman! Berikut jadwal piket kebersihan minggu ini. Yang bertugas mohon datang lebih awal dan pastikan kelas rapi sebelum pelajaran dimulai. Mari jaga kenyamanan kelas kita bersama. — Ketua Kelas', category: 'ketua-kelas', authorId: 'u_haris', authorRole: 'siswa', pinned: false, important: false, archived: false, publishAt: iso(8 * H), createdAt: iso(8 * H), likes: ['u_intan', 'u_hana', 'u_citra'], comments: comments([['u_intan', 'Siap ketua! 💪', iso(7 * H)]]) },
      { id: 'a6', title: 'Rapat Pengurus Kelas', body: 'Mengundang seluruh pengurus kelas untuk rapat persiapan study tour dan perpisahan. Hari Sabtu pukul 10.00 di kelas. Agenda: anggaran, konsumsi, dokumentasi, dan rundown acara.', category: 'wali-kelas', authorId: 'u_ratna', authorRole: 'guru', pinned: false, important: false, archived: false, publishAt: iso(4 * D), createdAt: iso(4 * D), likes: ['u_haris', 'u_nabila', 'u_rizky', 'u_salsa'], comments: [] },
      { id: 'a7', title: 'Pengingat: Kumpulkan Tugas Esai', body: 'Pengingat untuk seluruh siswa, batas pengumpulan esai Bahasa Indonesia diperpanjang sampai Kamis. Kirim melalui forum atau unggah di dokumen kelas. Jangan lupa cantumkan nama dan kelas.', category: 'umum', authorId: 'u_sari', authorRole: 'guru', pinned: false, important: false, archived: true, publishAt: iso(10 * D), createdAt: iso(10 * D), likes: ['u_hana'], comments: [] }
    ],
    posts: [
      { id: 'p1', title: 'Tips belajar Matematika tanpa stres', body: 'Halo semuanya! Aku mau share cara belajarku biar nggak stres waktu ulangan: 1) Belajar 25 menit, istirahat 5 menit (Pomodoro). 2) Kerjakan soal dari yang termudah dulu. 3) Kalau stuck, tulis pertanyaannya dan tanyakan di grup. 4) Tidur cukup, jangan begadang semalaman. Semoga membantu! @nabila @alya', category: 'Matematika', authorId: 'u_rizky', createdAt: iso(3 * H), likes: ['u_nabila', 'u_alya', 'u_haris', 'u_intan'], media: null, comments: comments([['u_alya', 'Pomodoro-nya aku coba ya, makasih tipsnya!', iso(2.5 * H)], ['u_nabila', 'No. 4 paling penting nih 😅', iso(2 * H), [['u_rizky', 'Betul, otak butuh istirahat juga!', iso(1.8 * H)]]]]) },
      { id: 'p2', title: 'Kelompok belajar Fisika — siapa ikut?', body: 'Rencananya kita bikin kelompok belajar Fisika tiap Rabu sepulang sekolah buat bahas latihan soal. Yang minat, tulis nama di komentar ya. Tempat sementara di kelas, kalau rame bisa pindah ke perpustakaan. @bagas @eko @ilham', category: 'Fisika', authorId: 'u_ilham', createdAt: iso(1 * D), likes: ['u_bagas', 'u_eko', 'u_dimas'], media: null, comments: comments([['u_bagas', 'Aku ikut! Aku bisa bawa alat peraga sederhana.', iso(0.9 * D)], ['u_eko', 'Ikut juga ya, sekalian belajar bareng.', iso(0.8 * D)]]) },
      { id: 'p3', title: 'Foto-foto study tour sudah diupload!', body: 'Teman-teman, foto-foto study tour sudah aku upload di Galeri → Album Study Tour. Silakan lihat dan kalau mau request foto tertentu, bilang aja. Jangan lupa komentar foto favoritmu!', category: 'Umum', authorId: 'u_nabila', createdAt: iso(2 * D), likes: ['u_citra', 'u_hana', 'u_salsa', 'u_dimas'], media: { type: 'image', src: 'imagenes/galeri/kegiatan-2.svg', name: 'study-tour.svg' }, comments: comments([['u_citra', 'Fotonya bagus-bagus semua! 😍', iso(1.9 * D)]]) },
      { id: 'p4', title: 'Rekomendasi film edukasi akhir pekan', body: 'Buat yang penasaran sama dunia sains, aku rekomendasi beberapa film dokumenter: "Our Planet" (alam), "The Social Dilemma" (teknologi), dan "A Beautiful Mind" (matematika). Cocok ditonton bareng keluarga. Ada rekomendasi lain? Share di komentar ya!', category: 'Umum', authorId: 'u_hana', createdAt: iso(1.4 * D), likes: ['u_intan', 'u_fajar'], media: null, comments: comments([['u_fajar', 'Aku tambah: "Oppenheimer" bagus buat belajar sejarah sains.', iso(1.3 * D)]]) }
    ],
    albums: [
      { id: 'al1', title: 'Kegiatan Kelas', category: 'Kegiatan', description: 'Momen kebersamaan kelas ELFZWOLF sehari-hari.', date: '2025-09-15', cover: 'imagenes/galeri/kegiatan-1.svg', photos: [
        { id: 'ph1', src: 'imagenes/galeri/kegiatan-1.svg', caption: 'Kerja kelompok sore hari', date: '2025-09-15', likes: ['u_nabila', 'u_rizky'], comments: comments([['u_nabila', 'Seru banget hari itu!', iso(20 * D)]]) },
        { id: 'ph2', src: 'imagenes/galeri/kegiatan-3.svg', caption: 'Belajar bareng di kelas', date: '2025-09-10', likes: ['u_haris'], comments: [] },
        { id: 'ph3', src: 'imagenes/galeri/kegiatan-5.svg', caption: 'Gedung sekolah tercinta', date: '2025-09-01', likes: [], comments: [] }
      ]},
      { id: 'al2', title: 'Study Tour', category: 'Study Tour', description: 'Perjalanan belajar dan bermain bersama ke Yogyakarta.', date: '2025-10-05', cover: 'imagenes/galeri/kegiatan-2.svg', photos: [
        { id: 'ph4', src: 'imagenes/galeri/kegiatan-2.svg', caption: 'Menyusuri pantai saat study tour', date: '2025-10-05', likes: ['u_citra', 'u_hana', 'u_salsa'], comments: comments([['u_salsa', 'Momen favoritku!', iso(9 * D)]]) },
        { id: 'ph5', src: 'imagenes/galeri/kegiatan-6.svg', caption: 'Kegiatan alam bersama', date: '2025-10-06', likes: ['u_eko'], comments: [] }
      ]},
      { id: 'al3', title: 'Perpisahan Kelas', category: 'Perpisahan', description: 'Kenangan manis di akhir tahun bersama.', date: '2025-12-01', cover: 'imagenes/galeri/kegiatan-4.svg', photos: [
        { id: 'ph6', src: 'imagenes/galeri/kegiatan-4.svg', caption: 'Panggung perpisahan kelas', date: '2025-12-01', likes: ['u_luna', 'u_nabila'], comments: comments([['u_luna', 'Sedih tapi bahagia 💜', iso(2 * D)]]) }
      ]},
      { id: 'al4', title: 'Kegiatan Sekolah', category: 'Kegiatan Sekolah', description: 'Acara dan lomba yang diikuti kelas kita.', date: '2025-08-20', cover: 'imagenes/galeri/kegiatan-5.svg', photos: [
        { id: 'ph7', src: 'imagenes/galeri/kegiatan-5.svg', caption: 'Upacara bendera hari Senin', date: '2025-08-20', likes: [], comments: [] },
        { id: 'ph8', src: 'imagenes/galeri/kegiatan-1.svg', caption: 'Persiapan lomba kelas', date: '2025-08-18', likes: ['u_dimas'], comments: [] }
      ]}
    ],
    polls: [
      { id: 'po1', question: 'Desain jaket kelas mana yang kamu pilih?', description: 'Pilih satu desain favoritmu untuk jaket angkatan ELFZWOLF.', options: [
        { id: 'o1', text: 'Desain A — Minimalis ungu', votes: ['u_haris', 'u_nabila', 'u_rizky', 'u_salsa', 'u_alya'] },
        { id: 'o2', text: 'Desain B — Serigala geometris', votes: ['u_dimas', 'u_ilham', 'u_citra'] },
        { id: 'o3', text: 'Desain C — Varsity klasik', votes: ['u_hana', 'u_intan'] }
      ], authorId: 'u_rizky', multiple: false, createdAt: iso(2 * D), closed: false },
      { id: 'po2', question: 'Tujuan study tour tahun ini?', description: 'Voting untuk menentukan destinasi study tour kelas.', options: [
        { id: 'o4', text: 'Yogyakarta', votes: ['u_haris', 'u_nabila', 'u_rizky', 'u_salsa', 'u_hana', 'u_citra'] },
        { id: 'o5', text: 'Bandung', votes: ['u_dimas', 'u_ilham', 'u_eko'] },
        { id: 'o6', text: 'Bali', votes: ['u_luna', 'u_jihan'] }
      ], authorId: 'u_salsa', multiple: false, createdAt: iso(4 * D), closed: false }
    ],
    suggestions: [
      { id: 's1', text: 'Sebaiknya kelas menambah jadwal belajar bersama seminggu dua kali sebelum ujian.', authorId: 'u_alya', anonymous: false, createdAt: iso(1 * D), status: 'baru' },
      { id: 's2', text: 'Tolong tambahkan tempat sampah kecil di dekat pintu biar lebih rapi.', authorId: null, anonymous: true, createdAt: iso(3 * D), status: 'dibaca' }
    ],
    chats: {
      rooms: [
        { id: 'cr1', name: 'Grup Kelas XI ELFZWOLF', type: 'group', memberIds: [...students.map(s => s.id), 'u_ratna'], icon: 'users', messages: [
          { id: 'm1', authorId: 'u_haris', text: 'Selamat pagi semua! Jangan lupa piket hari ini ya 😊', ts: iso(6 * H) },
          { id: 'm2', authorId: 'u_nabila', text: 'Pagi! Siap ketua. Aku bawa lap dan penggaris.', ts: iso(5.8 * H) },
          { id: 'm3', authorId: 'u_rizky', text: 'Btw tugas esai sudah pada kumpul belum?', ts: iso(5.5 * H) },
          { id: 'm4', authorId: 'u_salsa', text: 'Aku baru mau kirim sore ini, masih dirapikan.', ts: iso(5.2 * H) }
        ]},
        { id: 'cr2', name: 'Grup Matematika', type: 'group', memberIds: ['u_ratna', 'u_haris', 'u_nabila', 'u_rizky', 'u_salsa', 'u_alya', 'u_ilham'], icon: 'book', messages: [
          { id: 'm5', authorId: 'u_ratna', text: 'Selamat pagi, untuk latihan turunan silakan buka halaman 45 ya. Yang sudah selesai boleh dibahas di sini.', ts: iso(1.2 * D) },
          { id: 'm6', authorId: 'u_alya', text: 'Bu, untuk nomor 3 yang fungsi pecahan, penyebutnya diturunkan juga?', ts: iso(1.1 * D) },
          { id: 'm7', authorId: 'u_ratna', text: 'Menggunakan aturan hasil bagi (quotient rule), ya. Kalau masih bingung, kita bahas besok di kelas.', ts: iso(1.05 * D) }
        ]},
        { id: 'cr3', name: 'Ratna Kusumaningrum, S.Pd.', type: 'private', memberIds: ['u_ratna', 'u_haris'], icon: 'user', messages: [
          { id: 'm8', authorId: 'u_ratna', text: 'Haris, tolong bantu ingatkan teman-teman soal pembayaran study tour, ya.', ts: iso(2 * D) },
          { id: 'm9', authorId: 'u_haris', text: 'Siap Bu, nanti saya bagikan di grup kelas.', ts: iso(1.9 * D) }
        ]},
        { id: 'cr4', name: 'Grup Fisika', type: 'group', memberIds: ['u_budi', 'u_haris', 'u_ilham', 'u_bagas', 'u_eko', 'u_dimas'], icon: 'book', messages: [
          { id: 'm10', authorId: 'u_budi', text: 'Jangan lupa bawa laporan praktikum hari Kamis ya. Kalau ada kendala, tanyakan.', ts: iso(10 * H) }
        ]}
      ]
    },
    notifications: [
      { id: 'n1', userId: null, text: 'Pengumuman baru: Persiapan Study Tour ke Yogyakarta', type: 'megaphone', ts: iso(2 * D), read: false, link: 'pengumuman' },
      { id: 'n2', userId: null, text: 'Rizky membalas komentar di post "Tips belajar Matematika"', type: 'comment', ts: iso(1.8 * H), read: false, link: 'forum' },
      { id: 'n3', userId: null, text: 'Polling baru: Desain jaket kelas mana yang kamu pilih?', type: 'poll', ts: iso(2 * D), read: true, link: 'polling' }
    ],
    activities: [
      { id: 'ac1', userId: 'u_haris', action: 'Menulis pengumuman "Piket Kebersihan Minggu Ini"', ts: iso(8 * H) },
      { id: 'ac2', userId: 'u_rizky', action: 'Membuat polling "Desain jaket kelas"', ts: iso(2 * D) },
      { id: 'ac3', userId: 'u_nabila', action: 'Mengunggah album "Study Tour"', ts: iso(9 * D) }
    ],
    quiz: [
      { id: 'q1', q: 'Planet terdekat dengan Matahari adalah…', options: ['Venus', 'Merkurius', 'Bumi', 'Mars'], answer: 1 },
      { id: 'q2', q: 'Ibukota negara Jepang adalah…', options: ['Osaka', 'Kyoto', 'Tokyo', 'Nagoya'], answer: 2 },
      { id: 'q3', q: 'Hasil dari 12 × 12 adalah…', options: ['124', '144', '132', '154'], answer: 1 },
      { id: 'q4', q: 'Rumus kimia air adalah…', options: ['CO₂', 'H₂O', 'O₂', 'NaCl'], answer: 1 },
      { id: 'q5', q: 'Proklamasi Kemerdekaan Indonesia dibacakan pada tahun…', options: ['1942', '1945', '1949', '1950'], answer: 1 },
      { id: 'q6', q: 'Satuan gaya dalam SI adalah…', options: ['Joule', 'Watt', 'Newton', 'Pascal'], answer: 2 },
      { id: 'q7', q: 'Penulis novel "Laskar Pelangi" adalah…', options: ['Andrea Hirata', 'Tere Liye', 'Pramoedya', 'Habiburrahman'], answer: 0 },
      { id: 'q8', q: 'Lambang unsur kimia untuk emas adalah…', options: ['Ag', 'Au', 'Fe', 'Cu'], answer: 1 }
    ],
    imageQuiz: [
      { id: 'iq1', clue: '🌋🏝️🐉', options: ['Bali', 'Komodo', 'Raja Ampat', 'Danau Toba'], answer: 1 },
      { id: 'iq2', clue: '📚🏫🎓', options: ['Perpustakaan', 'Sekolah', 'Rumah', 'Kantor'], answer: 1 },
      { id: 'iq3', clue: '🌞🌻🌱', options: ['Musim panas', 'Musim hujan', 'Musim gugur', 'Musim semi'], answer: 3 },
      { id: 'iq4', clue: '🦅🇮🇩', options: ['Garuda', 'Elang', 'Merpati', 'Rajawali'], answer: 0 }
    ],
    challenges: [
      { id: 'ch1', title: 'Baca 1 bab buku pelajaran', desc: 'Baca minimal satu bab dan tulis 3 poin penting.', points: 30, deadline: dateStr(3), type: 'belajar' },
      { id: 'ch2', title: 'Bantu teman memahami materi', desc: 'Jelaskan satu materi ke teman dan catat topiknya.', points: 40, deadline: dateStr(5), type: 'sosial' },
      { id: 'ch3', title: 'Selesaikan semua tugas minggu ini', desc: 'Kumpulkan seluruh tugas tepat waktu.', points: 50, deadline: dateStr(6), type: 'tugas' },
      { id: 'ch4', title: 'Ikut diskusi di forum', desc: 'Beri satu komentar atau jawaban bermanfaat di forum.', points: 20, deadline: dateStr(2), type: 'sosial' }
    ],
    wheel: ['Presentasi kelompok', 'Kuis kilat', 'Ice breaking', 'Kerja kelompok', 'Bebas tugas 10 menit', 'Nyanyi bersama', 'Tebak gambar', 'Diskusi ringan'],
    progress: {},
    stats: { visits: 1, startedAt: new Date(NOW).toISOString() }
  });

  const load = () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1) return parsed;
      }
    } catch (e) { /* ignore */ }
    const fresh = seed();
    try { localStorage.setItem(KEY, JSON.stringify(fresh)); } catch (e) { /* ignore */ }
    return fresh;
  };

  const DIRTY_KEY = 'elfzwolf_dirty_v1';
  const hasCached = (() => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } })();
  let state = load();
  let remoteTimer = null;
  let lastRemotePush = 0;
  let applyingRemote = false;

  const REMOTE_TS_KEY = 'elfzwolf_remote_ts_v1';
  const isDirty = () => { try { return localStorage.getItem(DIRTY_KEY) === '1'; } catch (e) { return false; } };
  const setDirty = (v) => { try { if (v) localStorage.setItem(DIRTY_KEY, '1'); else localStorage.removeItem(DIRTY_KEY); } catch (e) {} };
  const getRemoteTs = () => { try { return localStorage.getItem(REMOTE_TS_KEY) || ''; } catch (e) { return ''; } };
  const setRemoteTs = (ts) => { try { if (ts) localStorage.setItem(REMOTE_TS_KEY, String(ts)); } catch (e) {} };

  const save = (opts = {}) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      Util.toast('Penyimpanan penuh — data mungkin tidak tersimpan. Hapus media besar.', 'error', 4200);
      return false;
    }
    if (!opts.localOnly && !applyingRemote) {
      setDirty(true);
      scheduleRemotePush();
    }
    return true;
  };

  const scheduleRemotePush = () => {
    if (!window.Store || !Store.enabled) return;
    clearTimeout(remoteTimer);
    remoteTimer = setTimeout(() => { pushRemote(); }, 350);
  };

  const pushRemote = async () => {
    if (!window.Store || !Store.enabled) return { ok: false, reason: 'not-configured' };
    try {
      const res = await Store.save(state);
      lastRemotePush = Date.now();
      setDirty(false);
      if (res && res.updatedAt) setRemoteTs(res.updatedAt);
      return { ok: true, updatedAt: res && res.updatedAt };
    } catch (e) {
      console.warn('Remote save failed', e);
      return { ok: false, error: e, reason: e && e.reason || 'remote-error' };
    }
  };

  const signature = (value) => JSON.stringify(Object.assign({}, value, { session: null }));

  const applyRemote = (remote, updatedAt) => {
    if (!remote || typeof remote !== 'object' || !Array.isArray(remote.users) || !remote.classInfo) return { ok: false, reason: 'invalid' };
    const before = signature(state);
    const localSession = state.session;
    clearTimeout(remoteTimer);
    applyingRemote = true;
    try {
      state = remote;
      state.version = 1;
      state.session = localSession;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
      setDirty(false);
      if (updatedAt) setRemoteTs(updatedAt);
    } finally {
      applyingRemote = false;
    }
    return { ok: true, data: state, updatedAt, changed: before !== signature(state) };
  };

  const pullRemote = async () => {
    if (!window.Store || !Store.enabled) return { ok: false, reason: 'not-configured' };
    const res = await Store.load();
    if (!res.ok) return res;
    if (res.empty || !res.data) return { ok: true, empty: true };
    return applyRemote(res.data, res.updatedAt);
  };

  const getUser = (id) => state.users.find((u) => u.id === id) || null;
  const user = () => (state.session ? getUser(state.session) : null);
  const setSession = (id) => {
    state.session = id;
    const u = getUser(id);
    if (u) {
      const ts = new Date().toISOString();
      state.loginHistory.unshift({ userId: id, name: u.name, ts });
      state.loginHistory = state.loginHistory.slice(0, 30);
      state.activities.unshift({ id: Util.uid('ac'), userId: id, action: 'Masuk ke website', ts });
      state.activities = state.activities.slice(0, 100);
    }
    save();
  };
  const logout = () => {
    const u = user();
    if (u) {
      u.online = false;
      state.activities.unshift({ id: Util.uid('ac'), userId: u.id, action: 'Keluar dari website', ts: new Date().toISOString() });
      state.activities = state.activities.slice(0, 100);
    }
    state.session = null;
    save({ localOnly: !u });
  };

  const addNotification = (text, opts = {}) => {
    state.notifications.unshift({ id: Util.uid('n'), userId: opts.userId || null, text, type: opts.type || 'bell', ts: new Date().toISOString(), read: false, link: opts.link || '' });
    state.notifications = state.notifications.slice(0, 40);
    save();
  };
  const log = (action, userId) => {
    state.activities.unshift({ id: Util.uid('ac'), userId: userId || (state.session || 'u_admin'), action, ts: new Date().toISOString() });
    state.activities = state.activities.slice(0, 100);
    save();
  };
  const progressFor = (userId) => {
    if (!state.progress[userId]) state.progress[userId] = { challenges: [], quizBest: 0, imageQuizBest: 0 };
    return state.progress[userId];
  };
  const levelOf = (points) => Math.max(1, Math.floor(points / 250) + 1);
  const levelName = (lv) => ['Pemula', 'Pelajar', 'Penjelajah', 'Mahir', 'Ahli', 'Legenda'][Math.min(lv - 1, 5)];

  const reset = () => { state = seed(); save(); };

  const exportData = () => JSON.stringify(state, null, 2);

  const importData = (obj) => {
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.users) || !obj.classInfo) {
      throw new Error('Berkas cadangan tidak valid.');
    }
    state = obj;
    state.version = 1;
    save();
  };

  return { get: () => state, save, seed, reset, getUser, user, setSession, logout, addNotification, log, progressFor, levelOf, levelName, exportData, importData, pullRemote, pushRemote, applyRemote, getRemoteTs, hasPending: isDirty, hasCached, KEY };
})();
window.DB = DB;
