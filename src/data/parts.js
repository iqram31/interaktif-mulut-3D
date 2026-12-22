// Bagian rongga mulut selain gigi. `nodes` = nama node pada mouth.glb.

export const PARTS = {
  lip: {
    nodes: ['Lip_Upper', 'Lip_Lower'],
    nama: 'Bibir',
    latin: 'Labium oris',
    color: '#d9736b',
    ringkas: 'Gerbang rongga mulut',
    desc: 'Lipatan otot (orbicularis oris) yang dilapisi kulit di luar dan mukosa di dalam. Warna merahnya berasal dari pembuluh darah yang tampak melalui kulit tipis tanpa kelenjar keringat.',
    fungsi: [
      'Menutup mulut agar makanan dan air liur tidak keluar',
      'Membentuk bunyi bicara seperti "b", "p", dan "m"',
      'Sangat peka terhadap sentuhan dan suhu',
    ],
  },
  gum: {
    nodes: ['Gum_Upper', 'Gum_Lower'],
    nama: 'Gusi',
    latin: 'Gingiva',
    color: '#ef8f8a',
    ringkas: 'Jaringan pelindung leher gigi',
    desc: 'Jaringan lunak yang menutupi tulang rahang dan memeluk leher setiap gigi. Gusi sehat berwarna merah muda, kenyal, dan tidak mudah berdarah. Di antara gusi dan gigi terdapat celah dangkal (sulkus gingiva) sedalam 1–3 mm.',
    fungsi: [
      'Menyegel akar gigi dan tulang dari bakteri',
      'Menahan tekanan gesekan saat mengunyah',
      'Menjadi penanda kesehatan: gusi merah, bengkak, dan mudah berdarah adalah tanda radang (gingivitis)',
    ],
  },
  palate: {
    nodes: ['Palate'],
    nama: 'Langit-langit',
    latin: 'Palatum durum & palatum molle',
    color: '#e8a39b',
    ringkas: 'Atap rongga mulut',
    desc: 'Dua pertiga depan adalah langit-langit keras yang bertulang, dengan lipatan-lipatan kecil (rugae) di belakang gigi seri. Sepertiga belakang adalah langit-langit lunak yang berotot dan dapat bergerak.',
    fungsi: [
      'Memisahkan rongga mulut dari rongga hidung',
      'Menjadi landasan lidah untuk menekan dan melumat makanan',
      'Langit-langit lunak terangkat saat menelan agar makanan tidak masuk ke hidung',
    ],
  },
  uvula: {
    nodes: ['Uvula'],
    nama: 'Anak tekak',
    latin: 'Uvula',
    color: '#e0736f',
    ringkas: 'Tonjolan kecil di ujung langit-langit lunak',
    desc: 'Tonjolan jaringan berbentuk tetesan yang menggantung di garis tengah tepi belakang langit-langit lunak. Berisi otot kecil dan banyak kelenjar ludah.',
    fungsi: [
      'Bersama langit-langit lunak menutup jalan ke hidung saat menelan',
      'Menghasilkan ludah encer untuk melembapkan tenggorokan',
      'Berperan dalam pembentukan beberapa bunyi bahasa',
    ],
  },
  tongue: {
    nodes: ['Tongue'],
    nama: 'Lidah',
    latin: 'Lingua',
    color: '#e4626a',
    ringkas: 'Organ otot pengecap dan penggerak makanan',
    desc: 'Organ yang tersusun dari delapan otot dan ditutupi ribuan tonjolan kecil (papila). Sebagian papila mengandung kuncup pengecap yang mengenali rasa manis, asin, asam, pahit, dan umami. Seluruh permukaan lidah dapat merasakan semua rasa — "peta rasa lidah" adalah mitos.',
    fungsi: [
      'Mengecap rasa makanan',
      'Mengaduk makanan dengan air liur dan mendorongnya ke tenggorokan',
      'Membentuk hampir semua bunyi bicara',
      'Permukaannya menampung bakteri, sehingga perlu ikut dibersihkan',
    ],
  },
  floor: {
    nodes: ['FloorOfMouth'],
    nama: 'Dasar mulut',
    latin: 'Diaphragma oris',
    color: '#c9545c',
    ringkas: 'Lantai rongga mulut di bawah lidah',
    desc: 'Lapisan mukosa tipis di bawah lidah. Di sini bermuara saluran kelenjar ludah bawah rahang (submandibula) dan bawah lidah (sublingual). Bersama kelenjar parotis di pipi, kelenjar-kelenjar ini menghasilkan sekitar 0,5–1,5 liter air liur per hari.',
    fungsi: [
      'Tempat muara kelenjar ludah',
      'Air liur menetralkan asam, membasuh sisa makanan, dan membawa mineral untuk memperbaiki email',
      'Mukosanya tipis sehingga obat tertentu cepat terserap di bawah lidah',
    ],
  },
  throat: {
    nodes: ['Throat'],
    nama: 'Tenggorokan & amandel',
    latin: 'Orofaring & tonsila palatina',
    color: '#a83f48',
    ringkas: 'Pintu belakang rongga mulut',
    desc: 'Bagian belakang rongga mulut yang menghubungkan mulut dengan kerongkongan dan saluran napas. Di kedua sisinya terdapat amandel (tonsil), yaitu kumpulan jaringan limfoid.',
    fungsi: [
      'Jalur makanan menuju kerongkongan dan udara menuju paru-paru',
      'Amandel adalah bagian dari sistem kekebalan yang menghadang kuman yang masuk lewat mulut',
    ],
  },
}

export const PART_BY_NODE = {}
for (const [key, part] of Object.entries(PARTS)) {
  for (const n of part.nodes) PART_BY_NODE[n] = key
}

// Lapisan yang bisa ditampilkan/disembunyikan pada tampilan jelajah.
export const LAYER_TOGGLES = [
  { key: 'lip', label: 'Bibir' },
  { key: 'gum', label: 'Gusi' },
  { key: 'tongue', label: 'Lidah' },
  { key: 'palate', label: 'Langit-langit', extra: ['uvula', 'throat'] },
]
