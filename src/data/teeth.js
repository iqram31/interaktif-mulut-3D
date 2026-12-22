// Data gigi permanen berdasarkan notasi FDI (ISO 3950).
// Usia erupsi mengikuti bagan erupsi American Dental Association (MouthHealthy).

export const TOOTH_TYPES = {
  incisor: {
    label: 'Gigi Seri',
    latin: 'Insisivus',
    color: '#3f83f8',
    jumlah: 8,
    fungsi: 'Memotong dan menggigit makanan',
    desc: 'Empat di atas dan empat di bawah, tepat di bagian depan. Mahkotanya pipih seperti pahat dengan tepi tajam untuk memotong makanan. Gigi seri juga menopang bibir dan membantu pengucapan bunyi seperti "t", "d", "f", dan "s".',
  },
  canine: {
    label: 'Gigi Taring',
    latin: 'Kaninus',
    color: '#f59e0b',
    jumlah: 4,
    fungsi: 'Merobek dan mencabik makanan',
    desc: 'Satu di setiap sudut lengkung gigi. Memiliki satu tonjol runcing dan akar terpanjang di antara semua gigi, sehingga sangat kokoh. Taring juga memandu rahang saat bergeser ke samping.',
  },
  premolar: {
    label: 'Geraham Kecil',
    latin: 'Premolar',
    color: '#10b981',
    jumlah: 8,
    fungsi: 'Merobek sekaligus mulai menghaluskan makanan',
    desc: 'Dua di belakang setiap taring. Umumnya bertonjol dua (bukal dan lingual), menjadi peralihan antara taring yang merobek dan geraham besar yang menggiling. Premolar hanya ada pada gigi permanen — gigi susu tidak memilikinya.',
  },
  molar: {
    label: 'Geraham Besar',
    latin: 'Molar',
    color: '#a855f7',
    jumlah: 12,
    fungsi: 'Mengunyah dan menggiling makanan hingga halus',
    desc: 'Tiga di setiap ujung belakang rahang, termasuk gigi bungsu. Permukaan kunyahnya lebar dengan 4–5 tonjol dan alur (fisura) di antaranya. Alur inilah tempat sisa makanan paling mudah terselip dan lubang gigi paling sering bermula.',
  },
}

const POSITIONS = {
  1: { nama: 'Gigi seri sentral', latin: 'Insisivus sentral', type: 'incisor' },
  2: { nama: 'Gigi seri lateral', latin: 'Insisivus lateral', type: 'incisor' },
  3: { nama: 'Gigi taring', latin: 'Kaninus', type: 'canine' },
  4: { nama: 'Geraham kecil pertama', latin: 'Premolar pertama', type: 'premolar' },
  5: { nama: 'Geraham kecil kedua', latin: 'Premolar kedua', type: 'premolar' },
  6: { nama: 'Geraham besar pertama', latin: 'Molar pertama', type: 'molar' },
  7: { nama: 'Geraham besar kedua', latin: 'Molar kedua', type: 'molar' },
  8: { nama: 'Geraham bungsu', latin: 'Molar ketiga', type: 'molar' },
}

const DETAIL = {
  upper: {
    1: { erupsi: '7–8 tahun', akar: '1 akar', tonjol: 'Tepi insisal lurus', catatan: 'Gigi seri terlebar. Paling terlihat saat tersenyum dan paling sering cedera ketika terjatuh.' },
    2: { erupsi: '8–9 tahun', akar: '1 akar', tonjol: 'Tepi insisal membulat', catatan: 'Lebih kecil dari seri sentral. Bentuknya paling bervariasi — kadang kecil meruncing ("peg lateral") atau tidak tumbuh sama sekali.' },
    3: { erupsi: '11–12 tahun', akar: '1 akar (terpanjang)', tonjol: '1 tonjol runcing', catatan: 'Gigi terpanjang di dalam mulut. Karena tumbuh belakangan, sering kekurangan tempat sehingga tampak "gingsul".' },
    4: { erupsi: '10–11 tahun', akar: 'Umumnya 2 akar', tonjol: '2 tonjol', catatan: 'Satu-satunya premolar yang biasanya berakar dua (bukal dan palatal).' },
    5: { erupsi: '10–12 tahun', akar: '1 akar', tonjol: '2 tonjol', catatan: 'Kedua tonjolnya hampir sama tinggi, menggantikan geraham susu kedua.' },
    6: { erupsi: '6–7 tahun', akar: '3 akar', tonjol: '4 tonjol (+ tonjol Carabelli)', catatan: 'Gigi permanen pertama yang tumbuh, di belakang gigi susu tanpa menggantikan gigi apa pun — sering dikira gigi susu sehingga terabaikan.' },
    7: { erupsi: '12–13 tahun', akar: '3 akar', tonjol: '4 tonjol', catatan: 'Disebut juga "geraham 12 tahun". Akarnya lebih rapat dibanding molar pertama.' },
    8: { erupsi: '17–21 tahun', akar: 'Bervariasi, sering menyatu', tonjol: '3–4 tonjol', catatan: 'Gigi bungsu. Bentuk dan waktu tumbuhnya sangat bervariasi; pada sebagian orang tidak terbentuk sama sekali.' },
  },
  lower: {
    1: { erupsi: '6–7 tahun', akar: '1 akar', tonjol: 'Tepi insisal lurus', catatan: 'Gigi terkecil pada gigi permanen, dan biasanya gigi seri pertama yang tumbuh.' },
    2: { erupsi: '7–8 tahun', akar: '1 akar', tonjol: 'Tepi insisal lurus', catatan: 'Sedikit lebih lebar daripada seri sentral bawah.' },
    3: { erupsi: '9–10 tahun', akar: '1 akar', tonjol: '1 tonjol runcing', catatan: 'Tumbuh lebih awal daripada taring atas. Permukaan dalamnya dekat muara kelenjar ludah sehingga mudah terbentuk karang gigi.' },
    4: { erupsi: '10–12 tahun', akar: '1 akar', tonjol: '2 tonjol (lingual kecil)', catatan: 'Tonjol lingualnya kecil sehingga sekilas menyerupai taring.' },
    5: { erupsi: '11–12 tahun', akar: '1 akar', tonjol: '2–3 tonjol', catatan: 'Sering memiliki dua tonjol lingual sehingga total tiga tonjol.' },
    6: { erupsi: '6–7 tahun', akar: '2 akar', tonjol: '5 tonjol', catatan: 'Gigi permanen pertama yang muncul dan gigi yang paling sering berlubang, karena alurnya dalam dan tumbuh saat anak belum terampil menyikat gigi.' },
    7: { erupsi: '11–13 tahun', akar: '2 akar', tonjol: '4 tonjol', catatan: 'Alur permukaan kunyahnya membentuk tanda "+" yang khas.' },
    8: { erupsi: '17–21 tahun', akar: 'Bervariasi, sering menyatu', tonjol: '4–5 tonjol', catatan: 'Gigi bungsu bawah paling sering impaksi (terpendam/miring) karena rahang kekurangan ruang.' },
  },
}

const QUADRANTS = {
  1: { rahang: 'upper', label: 'Rahang atas kanan' },
  2: { rahang: 'upper', label: 'Rahang atas kiri' },
  3: { rahang: 'lower', label: 'Rahang bawah kiri' },
  4: { rahang: 'lower', label: 'Rahang bawah kanan' },
}

export const TEETH = {}
for (const q of [1, 2, 3, 4]) {
  for (let p = 1; p <= 8; p++) {
    const fdi = q * 10 + p
    const pos = POSITIONS[p]
    const quad = QUADRANTS[q]
    TEETH[fdi] = {
      fdi,
      node: `Tooth_${fdi}`,
      kuadran: q,
      posisi: p,
      rahang: quad.rahang,
      lokasi: quad.label,
      sisi: q === 1 || q === 4 ? 'kanan' : 'kiri',
      ...pos,
      ...DETAIL[quad.rahang][p],
      namaLengkap: `${pos.nama} ${quad.rahang === 'upper' ? 'atas' : 'bawah'} ${q === 1 || q === 4 ? 'kanan' : 'kiri'}`,
    }
  }
}

export const FDI_LIST = Object.keys(TEETH).map(Number)

// Urutan dari kanan pasien ke kiri pasien, untuk bagan gigi (odontogram).
export const CHART_UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28]
export const CHART_LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]

export const fdiFromNode = (name) => {
  const m = /^Tooth_(\d\d)$/.exec(name || '')
  return m ? Number(m[1]) : null
}
