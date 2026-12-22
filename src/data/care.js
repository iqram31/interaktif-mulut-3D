// Langkah menyikat gigi (teknik Bass termodifikasi, sesuai anjuran ADA) dan kebiasaan perawatan.
// `anim` dipakai komponen Toothbrush untuk menentukan gerakan sikat pada model 3D.

export const BRUSH_STEPS = [
  {
    key: 'outer',
    judul: 'Permukaan luar',
    durasi: '± 30 detik',
    anim: { jaw: 'upper', side: 'outer' },
    teks: 'Letakkan sikat miring 45° ke arah garis gusi. Gerakkan maju-mundur pendek dan lembut selebar satu gigi, lalu sapukan menjauhi gusi. Kerjakan berurutan dari geraham kanan hingga geraham kiri, rahang atas lalu rahang bawah.',
    tips: 'Tekanan cukup ringan — bulu sikat yang sampai mekar berarti terlalu keras.',
  },
  {
    key: 'inner',
    judul: 'Permukaan dalam',
    durasi: '± 30 detik',
    anim: { jaw: 'lower', side: 'inner' },
    teks: 'Ulangi gerakan yang sama pada sisi gigi yang menghadap lidah dan langit-langit. Bagian ini paling sering terlewat, padahal karang gigi paling mudah terbentuk di sisi dalam gigi depan bawah.',
    tips: 'Tetap arahkan bulu sikat 45° ke garis gusi.',
  },
  {
    key: 'front',
    judul: 'Sisi dalam gigi depan',
    durasi: '± 15 detik',
    anim: { jaw: 'upper', side: 'front' },
    teks: 'Tegakkan sikat secara vertikal. Gunakan ujung kepala sikat dan gerakkan naik-turun beberapa kali pada bagian dalam gigi seri atas dan bawah.',
    tips: 'Lengkung rahang depan sempit, sehingga sikat tidak muat jika dipegang mendatar.',
  },
  {
    key: 'chew',
    judul: 'Permukaan kunyah',
    durasi: '± 30 detik',
    anim: { jaw: 'lower', side: 'chew' },
    teks: 'Letakkan sikat mendatar di atas permukaan kunyah geraham. Gosok maju-mundur pendek agar bulu sikat masuk ke alur dan ceruk tempat sisa makanan terselip.',
    tips: 'Alur geraham adalah tempat lubang gigi paling sering bermula.',
  },
  {
    key: 'tongue',
    judul: 'Lidah',
    durasi: '± 15 detik',
    anim: { side: 'tongue' },
    teks: 'Sikat permukaan lidah dengan lembut dari belakang ke depan untuk mengangkat lapisan bakteri penyebab bau mulut.',
    tips: 'Setelah selesai, ludahkan busa pasta gigi dan jangan berkumur berlebihan agar fluorida tetap menempel di gigi.',
  },
]

export const HABITS = [
  {
    judul: 'Sikat gigi 2× sehari selama 2 menit',
    teks: 'Pagi setelah sarapan dan malam sebelum tidur. Menyikat sebelum tidur paling penting karena aliran air liur berkurang saat tidur.',
  },
  {
    judul: 'Gunakan pasta gigi berfluorida',
    teks: 'WHO menganjurkan pasta gigi dengan kadar fluorida 1.000–1.500 ppm. Fluorida memperkuat email dan membantu memulihkan lubang yang masih sangat dini.',
  },
  {
    judul: 'Bersihkan sela gigi setiap hari',
    teks: 'Bulu sikat tidak menjangkau sela gigi. Gunakan benang gigi atau sikat interdental sekali sehari.',
  },
  {
    judul: 'Batasi gula',
    teks: 'Bakteri plak mengubah gula menjadi asam yang melarutkan email. WHO menyarankan gula bebas kurang dari 10% asupan energi harian — lebih baik lagi di bawah 5%. Frekuensi ngemil manis lebih berpengaruh daripada jumlahnya.',
  },
  {
    judul: 'Ganti sikat tiap 3–4 bulan',
    teks: 'Pilih sikat berbulu lembut dengan kepala kecil. Ganti lebih cepat bila bulunya sudah mekar.',
  },
  {
    judul: 'Periksa ke dokter gigi tiap 6 bulan',
    teks: 'Lubang dan radang gusi tahap awal tidak terasa sakit. Pemeriksaan rutin menemukannya selagi masih mudah ditangani.',
  },
  {
    judul: 'Hindari rokok dan tembakau',
    teks: 'Tembakau adalah faktor risiko utama penyakit gusi dan kanker mulut.',
  },
]
