import { TEETH, TOOTH_TYPES, FDI_LIST } from './teeth.js'

// Soal pilihan ganda. `jawab` = indeks pilihan yang benar.
export const MCQ = [
  {
    tanya: 'Berapa jumlah gigi permanen pada orang dewasa, termasuk gigi bungsu?',
    pilihan: ['20', '28', '32', '36'],
    jawab: 2,
    bahas: 'Gigi permanen berjumlah 32: 8 gigi seri, 4 taring, 8 premolar, dan 12 molar. Gigi susu berjumlah 20.',
  },
  {
    tanya: 'Jaringan apakah yang paling keras di tubuh manusia?',
    pilihan: ['Tulang rahang', 'Email gigi', 'Dentin', 'Sementum'],
    jawab: 1,
    bahas: 'Email tersusun dari sekitar 96% mineral hidroksiapatit, lebih keras daripada tulang.',
  },
  {
    tanya: 'Mengapa email yang sudah berlubang tidak dapat tumbuh kembali?',
    pilihan: ['Karena tidak mengandung sel hidup', 'Karena terlalu tebal', 'Karena tertutup gusi', 'Karena tidak terkena air liur'],
    jawab: 0,
    bahas: 'Sel pembentuk email (ameloblas) hilang setelah gigi tumbuh, sehingga email tidak bisa memperbaiki diri.',
  },
  {
    tanya: 'Bagian gigi manakah yang berisi saraf dan pembuluh darah?',
    pilihan: ['Email', 'Dentin', 'Sementum', 'Pulpa'],
    jawab: 3,
    bahas: 'Pulpa berada di pusat gigi dan berlanjut ke saluran akar hingga ujung akar.',
  },
  {
    tanya: 'Apa fungsi utama gigi geraham besar (molar)?',
    pilihan: ['Memotong makanan', 'Merobek makanan', 'Menggiling makanan', 'Menahan lidah'],
    jawab: 2,
    bahas: 'Permukaan kunyah molar yang lebar dan bertonjol banyak berfungsi menggiling makanan sampai halus.',
  },
  {
    tanya: 'Gigi permanen manakah yang biasanya tumbuh paling awal, sekitar usia 6 tahun?',
    pilihan: ['Gigi taring', 'Geraham besar pertama', 'Geraham kecil pertama', 'Geraham bungsu'],
    jawab: 1,
    bahas: 'Molar pertama tumbuh di belakang deretan gigi susu tanpa menggantikan gigi apa pun.',
  },
  {
    tanya: 'Jenis gigi manakah yang TIDAK ada pada susunan gigi susu?',
    pilihan: ['Gigi seri', 'Gigi taring', 'Premolar', 'Molar'],
    jawab: 2,
    bahas: 'Gigi susu terdiri atas 8 seri, 4 taring, dan 8 molar. Premolar permanen kelak menggantikan molar susu.',
  },
  {
    tanya: 'Dalam notasi FDI, gigi nomor 36 adalah…',
    pilihan: ['Molar pertama bawah kiri', 'Molar pertama atas kanan', 'Premolar kedua bawah kiri', 'Taring bawah kanan'],
    jawab: 0,
    bahas: 'Angka pertama menunjukkan kuadran (3 = bawah kiri), angka kedua urutan gigi dari garis tengah (6 = molar pertama).',
  },
  {
    tanya: 'Apa yang menyebabkan gigi berlubang?',
    pilihan: ['Ulat gigi', 'Asam hasil olahan gula oleh bakteri plak', 'Air dingin', 'Kekurangan vitamin C'],
    jawab: 1,
    bahas: 'Bakteri plak mengubah gula menjadi asam yang melarutkan mineral email.',
  },
  {
    tanya: 'Berapa kali dan berapa lama menyikat gigi yang dianjurkan?',
    pilihan: ['1× sehari, 1 menit', '2× sehari, 2 menit', '3× sehari, 30 detik', 'Setiap habis makan, 5 menit'],
    jawab: 1,
    bahas: 'Dua kali sehari selama dua menit dengan pasta gigi berfluorida: pagi setelah sarapan dan malam sebelum tidur.',
  },
  {
    tanya: 'Kapan waktu menyikat gigi yang paling penting?',
    pilihan: ['Saat bangun tidur', 'Siang hari', 'Malam sebelum tidur', 'Sebelum sarapan'],
    jawab: 2,
    bahas: 'Saat tidur aliran air liur berkurang, sehingga bakteri lebih leluasa merusak gigi.',
  },
  {
    tanya: 'Gusi yang mudah berdarah saat disikat paling sering menandakan…',
    pilihan: ['Sikat gigi terlalu baru', 'Radang gusi (gingivitis)', 'Gigi akan tumbuh', 'Kelebihan fluorida'],
    jawab: 1,
    bahas: 'Gingivitis disebabkan penumpukan plak dan dapat pulih dengan pembersihan yang baik.',
  },
  {
    tanya: 'Apa yang menghubungkan akar gigi dengan tulang rahang?',
    pilihan: ['Email', 'Ligamen periodontal', 'Pulpa', 'Langit-langit'],
    jawab: 1,
    bahas: 'Serat kolagen ligamen periodontal menambatkan sementum ke tulang alveolar dan meredam tekanan kunyah.',
  },
  {
    tanya: 'Karang gigi yang sudah mengeras dapat dibersihkan dengan…',
    pilihan: ['Menyikat lebih keras', 'Berkumur air garam', 'Scaling oleh dokter gigi', 'Benang gigi'],
    jawab: 2,
    bahas: 'Karang gigi melekat kuat dan hanya dapat diangkat dengan alat khusus.',
  },
]

const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const TYPE_KEYS = Object.keys(TOOTH_TYPES)

// Soal "tebak gigi": satu gigi disorot pada model 3D.
const identifyQuestion = (fdi) => {
  const t = TEETH[fdi]
  return {
    jenis: 'identify',
    fdi,
    tanya: 'Gigi yang menyala pada model termasuk jenis apa?',
    pilihan: TYPE_KEYS.map((k) => `${TOOTH_TYPES[k].label} (${TOOTH_TYPES[k].latin})`),
    jawab: TYPE_KEYS.indexOf(t.type),
    bahas: `Itu gigi ${t.fdi}: ${t.namaLengkap}. ${TOOTH_TYPES[t.type].fungsi}.`,
  }
}

export const buildQuiz = () => {
  const mcq = shuffle(MCQ)
    .slice(0, 7)
    .map((q) => {
      const order = shuffle(q.pilihan.map((_, i) => i))
      return { jenis: 'mcq', tanya: q.tanya, pilihan: order.map((i) => q.pilihan[i]), jawab: order.indexOf(q.jawab), bahas: q.bahas }
    })
  // Satu gigi dari tiap jenis agar soal tebak gigi beragam.
  const picks = shuffle(TYPE_KEYS)
    .slice(0, 3)
    .map((k) => shuffle(FDI_LIST.filter((f) => TEETH[f].type === k))[0])
  return shuffle([...mcq, ...picks.map(identifyQuestion)])
}
