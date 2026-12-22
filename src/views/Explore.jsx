import { useMemo, useState } from 'react'
import { Stage, CameraRig } from '../three/Stage.jsx'
import { MouthModel, useMouth } from '../three/MouthModel.jsx'
import { TEETH, TOOTH_TYPES, CHART_UPPER, CHART_LOWER } from '../data/teeth.js'
import { PARTS, LAYER_TOGGLES } from '../data/parts.js'

const VIEWS = {
  front: { label: 'Depan', dir: [0, 0.6, 27], hideJaw: null },
  side: { label: 'Samping', dir: [25, 1.5, 7], hideJaw: null },
  upper: { label: 'Rahang atas', dir: [0, -23, 5], hideJaw: 'lower' },
  lower: { label: 'Rahang bawah', dir: [0, 23, 5], hideJaw: 'upper' },
}

function Scene({ view, ...props }) {
  const mouth = useMouth()
  const c = mouth.center
  const v = VIEWS[view]
  return (
    <>
      <CameraRig position={[c.x + v.dir[0], c.y + v.dir[1], c.z + v.dir[2]]} target={[c.x, c.y, c.z]} />
      <MouthModel mouth={mouth} hideJaw={v.hideJaw} {...props} />
    </>
  )
}

function ToothChart({ selected, onSelect, focusType }) {
  const row = (ids) => (
    <div className="chart-row">
      {ids.map((fdi, i) => {
        const t = TEETH[fdi]
        const active = selected === `tooth:${fdi}`
        const dim = focusType && t.type !== focusType
        return (
          <button
            key={fdi}
            className={`chart-tooth${active ? ' is-active' : ''}${dim ? ' is-dim' : ''}${i === 8 ? ' is-mid' : ''}`}
            style={{ '--type': TOOTH_TYPES[t.type].color }}
            onClick={() => onSelect(active ? null : `tooth:${fdi}`)}
            title={t.namaLengkap}
            aria-label={`Gigi ${fdi}, ${t.namaLengkap}`}
            aria-pressed={active}
          >
            {fdi}
          </button>
        )
      })}
    </div>
  )
  return (
    <div className="chart" role="group" aria-label="Bagan gigi notasi FDI">
      <div className="chart-sides">
        <span>Kanan pasien</span>
        <span>Kiri pasien</span>
      </div>
      {row(CHART_UPPER)}
      {row(CHART_LOWER)}
    </div>
  )
}

function ToothInfo({ fdi }) {
  const t = TEETH[fdi]
  const type = TOOTH_TYPES[t.type]
  return (
    <article className="info">
      <div className="info-head">
        <span className="fdi-badge" style={{ '--type': type.color }}>
          {t.fdi}
        </span>
        <div>
          <h2>{t.namaLengkap[0].toUpperCase() + t.namaLengkap.slice(1)}</h2>
          <p className="latin">{t.latin} · {t.lokasi}</p>
        </div>
      </div>
      <p className="lead">{t.catatan}</p>
      <dl className="specs">
        <div>
          <dt>Jenis</dt>
          <dd>{type.label}</dd>
        </div>
        <div>
          <dt>Fungsi</dt>
          <dd>{type.fungsi}</dd>
        </div>
        <div>
          <dt>Tumbuh pada usia</dt>
          <dd>{t.erupsi}</dd>
        </div>
        <div>
          <dt>Akar</dt>
          <dd>{t.akar}</dd>
        </div>
        <div>
          <dt>Bentuk mahkota</dt>
          <dd>{t.tonjol}</dd>
        </div>
      </dl>
      <p className="note">
        <strong>Membaca nomor {t.fdi}:</strong> angka {t.kuadran} = kuadran {t.lokasi.toLowerCase()}, angka {t.posisi} = gigi ke-{t.posisi} dihitung dari garis tengah.
      </p>
    </article>
  )
}

function PartInfo({ id }) {
  const part = PARTS[id]
  return (
    <article className="info">
      <div className="info-head">
        <span className="swatch" style={{ background: part.color }} />
        <div>
          <h2>{part.nama}</h2>
          <p className="latin">{part.latin}</p>
        </div>
      </div>
      <p className="lead">{part.desc}</p>
      <h3>Fungsi</h3>
      <ul className="bullets">
        {part.fungsi.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </article>
  )
}

export default function Explore() {
  const [open, setOpen] = useState(0.7)
  const [hidden, setHidden] = useState(() => new Set(['lip']))
  const [selected, setSelected] = useState(null)
  const [focusType, setFocusType] = useState(null)
  const [view, setView] = useState('front')

  const hiddenSet = useMemo(() => hidden, [hidden])
  const toggle = (item) => {
    const next = new Set(hidden)
    const keys = [item.key, ...(item.extra || [])]
    const on = next.has(item.key)
    keys.forEach((k) => (on ? next.delete(k) : next.add(k)))
    setHidden(next)
  }

  const [kind, id] = selected ? selected.split(':') : []

  return (
    <div className="view">
      <section className="stage">
        <Stage>
          <Scene view={view} open={open} hidden={hiddenSet} selected={selected} focusType={focusType} colorByType={false} onSelect={setSelected} />
        </Stage>
        <div className="stage-top">
          <div className="seg" role="group" aria-label="Sudut pandang">
            {Object.entries(VIEWS).map(([k, v]) => (
              <button key={k} className={view === k ? 'is-active' : ''} onClick={() => setView(k)}>
                {v.label}
              </button>
            ))}
          </div>
        </div>
        <div className="stage-bottom">
          <label className="slider">
            <span>Buka mulut</span>
            <input type="range" min="0" max="1" step="0.01" value={open} onChange={(e) => setOpen(Number(e.target.value))} />
          </label>
          <div className="chips" role="group" aria-label="Tampilkan bagian">
            {LAYER_TOGGLES.map((item) => (
              <button key={item.key} className={`chip${hidden.has(item.key) ? '' : ' is-on'}`} aria-pressed={!hidden.has(item.key)} onClick={() => toggle(item)}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <p className="hint">Seret untuk memutar · gulir untuk memperbesar · klik gigi atau bagian mulut</p>
      </section>

      <aside className="panel">
        <ToothChart selected={selected} onSelect={setSelected} focusType={focusType} />

        {kind === 'tooth' && <ToothInfo fdi={id} />}
        {kind === 'part' && <PartInfo id={id} />}
        {selected && (
          <button className="link-btn" onClick={() => setSelected(null)}>
            ← Kembali ke ringkasan
          </button>
        )}

        {!selected && (
          <>
            <article className="info">
              <h2>Rongga mulut</h2>
              <p className="lead">
                Mulut adalah pintu masuk sistem pencernaan sekaligus alat bicara. Orang dewasa memiliki 32 gigi permanen yang tertanam pada dua rahang, dikelilingi gusi, lidah, langit-langit, dan bibir. Klik gigi mana pun pada model atau bagan di atas untuk mempelajarinya.
              </p>
            </article>

            <h3 className="section-title">Empat jenis gigi</h3>
            <div className="types">
              {Object.entries(TOOTH_TYPES).map(([k, t]) => (
                <button key={k} className={`type-card${focusType === k ? ' is-active' : ''}`} style={{ '--type': t.color }} aria-pressed={focusType === k} onClick={() => setFocusType(focusType === k ? null : k)}>
                  <span className="type-dot" />
                  <span className="type-body">
                    <strong>
                      {t.label} <em>· {t.jumlah} gigi</em>
                    </strong>
                    <span>{t.fungsi}</span>
                    {focusType === k && <span className="type-desc">{t.desc}</span>}
                  </span>
                </button>
              ))}
            </div>

            <h3 className="section-title">Bagian mulut lainnya</h3>
            <div className="part-list">
              {Object.entries(PARTS).map(([k, p]) => (
                <button key={k} onClick={() => setSelected(`part:${k}`)}>
                  <span className="swatch" style={{ background: p.color }} />
                  <span>
                    <strong>{p.nama}</strong>
                    <small>{p.ringkas}</small>
                  </span>
                </button>
              ))}
            </div>

            <article className="info callout">
              <h3>Gigi susu dan gigi permanen</h3>
              <p>
                Manusia memiliki dua set gigi. <strong>20 gigi susu</strong> mulai tumbuh sekitar usia 6 bulan dan lengkap pada usia 2,5–3 tahun. Sejak usia sekitar 6 tahun gigi susu tanggal satu per satu dan digantikan <strong>32 gigi permanen</strong>, yang lengkap ketika gigi bungsu tumbuh pada usia 17–21 tahun.
              </p>
            </article>
          </>
        )}
      </aside>
    </div>
  )
}
