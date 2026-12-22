// Masalah gigi dan mulut yang umum. `effect` menentukan visualisasi pada model potongan gigi.

export const CARIES_STAGES = [
  {
    judul: 'Gigi sehat',
    teks: 'Email utuh. Setiap kali makan, asam dari bakteri plak melarutkan sedikit mineral email, lalu air liur dan fluorida mengembalikannya. Selama keduanya seimbang, gigi tetap sehat.',
    effect: { decay: 0 },
  },
  {
    judul: 'Tahap 1 — Bercak putih',
    teks: 'Mineral email mulai hilang lebih cepat daripada kembalinya. Tampak bercak putih kusam seperti kapur. Belum ada lubang dan belum terasa sakit. Tahap ini masih dapat pulih dengan fluorida dan kebersihan mulut yang baik.',
    effect: { decay: 1 },
  },
  {
    judul: 'Tahap 2 — Lubang pada email',
    teks: 'Permukaan email runtuh dan terbentuk lubang kecil yang kecokelatan. Umumnya belum nyeri karena email tidak bersaraf. Lubang tidak bisa menutup sendiri dan perlu ditambal.',
    effect: { decay: 2 },
  },
  {
    judul: 'Tahap 3 — Mencapai dentin',
    teks: 'Dentin lebih lunak sehingga lubang melebar dengan cepat di bawah email. Gigi mulai ngilu terhadap makanan manis, dingin, atau panas.',
    effect: { decay: 3 },
  },
  {
    judul: 'Tahap 4 — Mencapai pulpa',
    teks: 'Bakteri masuk ke pulpa dan menimbulkan radang (pulpitis). Nyeri berdenyut, sering muncul spontan terutama malam hari. Diperlukan perawatan saluran akar untuk menyelamatkan gigi.',
    effect: { decay: 4, pulpInflamed: true },
  },
  {
    judul: 'Tahap 5 — Abses',
    teks: 'Pulpa mati dan infeksi keluar melalui ujung akar, membentuk kantong nanah (abses) di tulang. Dapat disertai bengkak dan demam. Ini kondisi serius yang harus segera ditangani dokter gigi.',
    effect: { decay: 4, pulpInflamed: true, abscess: true },
  },
]

export const PROBLEMS = [
  {
    key: 'caries',
    nama: 'Gigi berlubang',
    latin: 'Karies gigi',
    ringkas: 'Kerusakan jaringan keras gigi oleh asam bakteri',
    desc: 'Karies terjadi ketika bakteri pada plak mengubah gula menjadi asam yang melarutkan email, lalu dentin. Ini penyakit tidak menular yang paling umum di dunia. Geser tahapannya untuk melihat bagaimana lubang menjalar ke dalam gigi.',
    stages: true,
    cegah: ['Sikat gigi 2× sehari dengan pasta berfluorida', 'Kurangi frekuensi makanan dan minuman manis', 'Penutupan alur geraham (fissure sealant) pada anak', 'Periksa rutin agar lubang ditemukan saat masih kecil'],
  },
  {
    key: 'plaque',
    nama: 'Plak & karang gigi',
    latin: 'Plak dental & kalkulus',
    ringkas: 'Lapisan bakteri yang mengeras di garis gusi',
    desc: 'Plak adalah lapisan lengket tak berwarna berisi bakteri yang terus terbentuk di permukaan gigi. Jika tidak dibersihkan, dalam beberapa hari plak menyerap mineral dari air liur dan mengeras menjadi karang gigi (kalkulus) yang kasar dan kekuningan.',
    effect: { plaque: true },
    tanda: ['Gigi terasa kesat atau berlapis', 'Endapan kuning-kecokelatan di dekat gusi', 'Bau mulut'],
    cegah: ['Plak bisa dibersihkan dengan sikat dan benang gigi', 'Karang gigi tidak bisa disikat — harus dibersihkan dokter gigi (scaling)'],
  },
  {
    key: 'gingivitis',
    nama: 'Radang gusi',
    latin: 'Gingivitis',
    ringkas: 'Gusi merah, bengkak, dan mudah berdarah',
    desc: 'Plak yang menumpuk di tepi gusi memicu peradangan. Gusi menjadi merah, membengkak, dan berdarah saat disikat. Tulang dan ligamen belum rusak, sehingga gingivitis masih dapat pulih sepenuhnya.',
    effect: { plaque: true, gumInflamed: true },
    tanda: ['Gusi merah tua dan mengilap', 'Berdarah saat menyikat gigi', 'Biasanya tidak nyeri'],
    cegah: ['Tetap sikat bagian yang berdarah dengan lembut — berhenti menyikat justru memperburuk', 'Bersihkan sela gigi setiap hari', 'Scaling bila sudah ada karang gigi'],
  },
  {
    key: 'periodontitis',
    nama: 'Periodontitis',
    latin: 'Penyakit periodontal',
    ringkas: 'Kerusakan jaringan penyangga gigi',
    desc: 'Gingivitis yang dibiarkan dapat berlanjut merusak ligamen periodontal dan tulang alveolar. Gusi turun, terbentuk kantong di antara gusi dan gigi, dan akar terbuka. Tulang yang hilang tidak tumbuh kembali, sehingga gigi dapat goyang lalu tanggal.',
    effect: { plaque: true, gumInflamed: true, recession: 1 },
    tanda: ['Gusi turun sehingga gigi tampak lebih panjang', 'Gigi goyang atau bergeser', 'Bau mulut menetap', 'Nanah di tepi gusi'],
    cegah: ['Perawatan oleh dokter gigi untuk menghentikan kerusakan', 'Berhenti merokok — tembakau adalah faktor risiko utama', 'Kendalikan diabetes, yang memperberat penyakit gusi'],
  },
  {
    key: 'sensitive',
    nama: 'Gigi sensitif',
    latin: 'Hipersensitivitas dentin',
    ringkas: 'Ngilu singkat saat terkena dingin, panas, atau manis',
    desc: 'Terjadi ketika dentin terbuka — karena email terkikis atau gusi turun sehingga akar tidak lagi terlindungi. Rangsangan menggerakkan cairan dalam tubulus dentin dan memicu saraf pulpa.',
    effect: { recession: 0.6 },
    tanda: ['Ngilu tajam dan singkat, hilang begitu rangsangan hilang', 'Sering di leher gigi dekat gusi'],
    cegah: ['Sikat dengan tekanan ringan dan bulu lembut', 'Pasta gigi khusus gigi sensitif', 'Kurangi minuman asam; jangan langsung menyikat setelah meminumnya'],
  },
]
