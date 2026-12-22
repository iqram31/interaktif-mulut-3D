// Lapisan pada potongan memanjang gigi geraham. Kunci = nama node pada tooth-section.glb.
// Urutan dari luar ke dalam; `explode` = arah pemisahan saat lapisan diurai.

export const SECTION_LAYERS = [
  {
    node: 'Enamel',
    nama: 'Email',
    latin: 'Enamelum',
    color: '#f4f1e6',
    explode: [0, 0.8, 0],
    ringkas: 'Lapisan terluar mahkota, jaringan terkeras di tubuh',
    desc: 'Email menutupi seluruh mahkota gigi dan paling tebal di puncak tonjol. Sekitar 96% penyusunnya adalah mineral kristal hidroksiapatit, menjadikannya jaringan terkeras di tubuh manusia — lebih keras daripada tulang.',
    fakta: [
      'Tidak mengandung sel hidup, sehingga email yang sudah berlubang tidak dapat tumbuh kembali',
      'Dapat larut oleh asam dari bakteri plak (demineralisasi) dan diperkuat kembali oleh fluorida serta mineral air liur (remineralisasi)',
      'Agak tembus cahaya; warna gigi sebagian besar berasal dari dentin di bawahnya',
    ],
  },
  {
    node: 'Dentin',
    nama: 'Dentin',
    latin: 'Dentinum',
    color: '#ecd9a0',
    explode: [0, 0, 0],
    ringkas: 'Badan utama gigi, di bawah email dan sementum',
    desc: 'Dentin membentuk sebagian besar gigi. Berwarna kekuningan, lebih lunak daripada email tetapi lebih keras daripada tulang (sekitar 70% mineral). Di dalamnya terdapat jutaan saluran mikroskopis (tubulus dentin) yang berisi cairan dan terhubung ke pulpa.',
    fakta: [
      'Jika email terkikis atau gusi turun, rangsang panas, dingin, dan manis merambat lewat tubulus ke saraf — inilah gigi sensitif',
      'Dibentuk oleh sel odontoblas sepanjang hidup, sehingga dapat membentuk lapisan pelindung baru',
      'Lubang gigi menyebar jauh lebih cepat begitu menembus dentin',
    ],
  },
  {
    node: 'Pulp',
    nama: 'Pulpa',
    latin: 'Pulpa dentis',
    color: '#e0616b',
    explode: [0, 0, 0.9],
    ringkas: 'Ruang berisi saraf dan pembuluh darah',
    desc: 'Jaringan lunak di pusat gigi. Bagian di mahkota disebut kamar pulpa (dengan tanduk pulpa menjorok ke arah tonjol), dan lanjutannya di dalam akar disebut saluran akar.',
    fakta: [
      'Memberi nutrisi pada gigi dan membentuk dentin',
      'Sarafnya hanya mengenal satu sensasi: nyeri',
      'Jika bakteri mencapai pulpa, terjadi radang (pulpitis) yang sangat nyeri dan memerlukan perawatan saluran akar',
    ],
  },
  {
    node: 'NervesVessels',
    nama: 'Saraf & pembuluh darah',
    latin: 'Nervus, arteri, vena',
    color: '#f2c744',
    explode: [0, 0, 1.7],
    ringkas: 'Masuk melalui lubang di ujung akar',
    desc: 'Serabut saraf (kuning), arteri (merah), dan vena (biru) masuk ke gigi melalui lubang kecil di ujung akar yang disebut foramen apikal, lalu naik melalui saluran akar ke kamar pulpa.',
    fakta: [
      'Saraf gigi rahang bawah berasal dari nervus alveolaris inferior; rahang atas dari nervus alveolaris superior — keduanya cabang saraf trigeminus',
      'Karena lubang masuknya sempit, pulpa yang membengkak mudah tercekik suplai darahnya',
    ],
  },
  {
    node: 'Cementum',
    nama: 'Sementum',
    latin: 'Cementum',
    color: '#cfae78',
    explode: [0, -0.3, -0.7],
    ringkas: 'Lapisan tipis yang membungkus akar',
    desc: 'Jaringan mirip tulang yang melapisi permukaan akar, bertemu dengan email di leher gigi (batas sementum–email). Kandungan mineralnya sekitar 45–50%, lebih lunak daripada dentin.',
    fakta: [
      'Menjadi tempat tertanamnya serat ligamen periodontal',
      'Terus terbentuk perlahan sepanjang hidup',
      'Jika gusi turun, sementum terbuka dan mudah terkikis oleh sikat gigi',
    ],
  },
  {
    node: 'PeriodontalLigament',
    nama: 'Ligamen periodontal',
    latin: 'Ligamentum periodontale',
    color: '#d8a9c4',
    explode: [0, -0.6, -1.4],
    ringkas: 'Serat pengikat gigi ke tulang',
    desc: 'Lapisan serat kolagen setebal kurang lebih 0,2 mm yang menghubungkan sementum dengan tulang alveolar. Gigi sebenarnya tidak menyatu dengan tulang, melainkan "tergantung" pada serat-serat ini.',
    fakta: [
      'Bekerja sebagai peredam kejut saat mengunyah',
      'Sarafnya merasakan tekanan, sehingga kita bisa merasakan sehelai rambut di antara gigi',
      'Memungkinkan gigi digeser secara perlahan oleh kawat gigi (ortodonti)',
    ],
  },
  {
    node: 'Gingiva',
    nama: 'Gusi',
    latin: 'Gingiva',
    color: '#ef8f8a',
    explode: [0, 0, -2.1],
    ringkas: 'Jaringan lunak penutup leher gigi',
    desc: 'Gusi melekat erat pada leher gigi dan tulang di bawahnya. Tepinya membentuk celah dangkal bernama sulkus gingiva, sedalam 1–3 mm pada gusi sehat.',
    fakta: [
      'Plak yang menumpuk di sulkus menyebabkan gusi meradang (gingivitis)',
      'Gingivitis dapat pulih sepenuhnya dengan pembersihan yang baik',
      'Bila dibiarkan, radang merusak ligamen dan tulang (periodontitis)',
    ],
  },
  {
    node: 'AlveolarBone',
    nama: 'Tulang alveolar',
    latin: 'Processus alveolaris',
    color: '#e6d6b8',
    explode: [0, -0.9, -2.4],
    ringkas: 'Tulang rahang tempat gigi tertanam',
    desc: 'Bagian tulang rahang yang membentuk soket (alveolus) bagi setiap akar gigi. Bagian luarnya padat, bagian dalamnya berongga seperti spons dan berisi sumsum.',
    fakta: [
      'Terus dirombak dan dibentuk ulang mengikuti beban kunyah',
      'Menyusut setelah gigi dicabut karena kehilangan rangsangan',
      'Kerusakan tulang ini pada periodontitis membuat gigi goyang dan dapat tanggal',
    ],
  },
]

export const LAYER_BY_NODE = Object.fromEntries(SECTION_LAYERS.map((l) => [l.node, l]))
