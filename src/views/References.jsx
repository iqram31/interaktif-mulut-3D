import { FACTS, REFERENCES } from '../data/references.js'

export default function References() {
  return (
    <div className="page">
      <header className="page-head">
        <h1>Tentang &amp; referensi</h1>
        <p>
          Media pembelajaran interaktif tentang anatomi rongga mulut, jenis dan lapisan gigi, masalah gigi yang umum, serta cara merawatnya. Seluruh materi dirangkum dari sumber kesehatan tepercaya di bawah ini.
        </p>
      </header>

      <div className="facts">
        {FACTS.map((f) => (
          <div key={f.angka} className="fact">
            <strong>{f.angka}</strong>
            <p>{f.teks}</p>
            <small>{f.sumber}</small>
          </div>
        ))}
      </div>

      {REFERENCES.map((g) => (
        <section key={g.kelompok} className="refs">
          <h2>{g.kelompok}</h2>
          <ul>
            {g.items.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noreferrer">
                  {r.judul}
                </a>
                <span>{r.penerbit}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="refs">
        <h2>Tentang model 3D</h2>
        <p>
          Model mulut (32 gigi dengan akar, gusi, lidah, langit-langit, bibir) dan model potongan gigi dibuat secara prosedural oleh skrip <code>scripts/build-models.mjs</code>. Bentuknya disederhanakan untuk keperluan edukasi dan bukan acuan klinis.
        </p>
        <p className="disclaimer">Materi ini untuk edukasi dan tidak menggantikan pemeriksaan atau saran dokter gigi.</p>
      </section>
    </div>
  )
}
