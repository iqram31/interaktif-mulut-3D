# Mulut & Gigi 3D — Pembelajaran Interaktif

Media pembelajaran interaktif 3D tentang anatomi rongga mulut dan gigi manusia, berbahasa Indonesia.

**Demo:** https://iqram31.github.io/interaktif-mulut-3D/

## Isi materi

| Halaman | Isi |
| --- | --- |
| **Jelajah Mulut** | Model 3D mulut dengan 32 gigi permanen. Klik gigi untuk melihat nama, nomor FDI, fungsi, usia tumbuh, jumlah akar, dan bentuk mahkotanya. Buka-tutup rahang, tampilkan/sembunyikan bibir, gusi, lidah, dan langit-langit, serta sorot gigi per jenis. |
| **Lapisan Gigi** | Potongan memanjang gigi geraham: email, dentin, pulpa, saraf dan pembuluh darah, sementum, ligamen periodontal, gusi, dan tulang alveolar. Lapisan dapat diurai. |
| **Masalah Gigi** | Tahapan gigi berlubang dari bercak putih sampai abses, plak dan karang gigi, radang gusi, periodontitis, dan gigi sensitif — divisualkan pada model potongan gigi. |
| **Perawatan** | Animasi lima langkah menyikat gigi dan tujuh kebiasaan menjaga kesehatan gigi. |
| **Kuis** | 10 soal acak: pilihan ganda dan tebak jenis gigi pada model 3D. |
| **Referensi** | Sumber materi (WHO, Kemenkes RI, ADA, Cleveland Clinic, MSD Manual, dan lainnya). |

## Teknologi

- [React](https://react.dev) + [Vite](https://vite.dev)
- [three.js](https://threejs.org) melalui [@react-three/fiber](https://r3f.docs.pmnd.rs) dan [@react-three/drei](https://drei.docs.pmnd.rs)
- Model 3D berformat glTF (`public/models/*.glb`) yang dibangun secara prosedural oleh `scripts/build-models.mjs`

## Menjalankan

```bash
npm install
npm run dev        # server pengembangan
npm run build      # build produksi ke dist/
npm run models     # membangun ulang model 3D
npm run deploy     # build lalu terbitkan dist/ ke cabang gh-pages
```

## Struktur

```
public/models/     model 3D (mouth.glb, tooth-section.glb) dan dokumentasi nodenya
scripts/           pembangkit dan pemeriksa model 3D
src/data/          materi: gigi, bagian mulut, lapisan, masalah, perawatan, kuis, referensi
src/three/         komponen 3D: kanvas, model mulut, model potongan gigi, sikat gigi
src/views/         halaman-halaman materi
```

## Catatan

Model disederhanakan untuk keperluan edukasi dan bukan acuan klinis. Materi tidak menggantikan pemeriksaan atau saran dokter gigi.
