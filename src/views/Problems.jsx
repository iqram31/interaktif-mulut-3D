import { useState } from 'react'
import { Stage, CameraRig } from '../three/Stage.jsx'
import { SectionModel, useSection } from '../three/SectionModel.jsx'
import { PROBLEMS, CARIES_STAGES } from '../data/problems.js'

function Scene({ effect }) {
  const section = useSection()
  return (
    <>
      <CameraRig position={[0.9, 1.0, 7.2]} target={[0, 0, 0]} minDistance={3} maxDistance={22} />
      <SectionModel section={section} effect={effect} interactive={false} />
    </>
  )
}

export default function Problems() {
  const [active, setActive] = useState('caries')
  const [stage, setStage] = useState(0)
  const problem = PROBLEMS.find((p) => p.key === active)
  const st = CARIES_STAGES[stage]
  const effect = problem.stages ? st.effect : problem.effect

  return (
    <div className="view">
      <section className="stage">
        <Stage>
          <Scene effect={effect} />
        </Stage>
        {problem.stages && (
          <div className="stage-bottom">
            <label className="slider wide">
              <span>Tahap karies</span>
              <input type="range" min="0" max={CARIES_STAGES.length - 1} step="1" value={stage} onChange={(e) => setStage(Number(e.target.value))} />
            </label>
            <strong className="stage-label">{st.judul}</strong>
          </div>
        )}
        <p className="hint">Ilustrasi pada potongan gigi geraham · seret untuk memutar</p>
      </section>

      <aside className="panel">
        <div className="tabs-inline" role="tablist" aria-label="Masalah gigi dan mulut">
          {PROBLEMS.map((p) => (
            <button key={p.key} role="tab" aria-selected={active === p.key} className={active === p.key ? 'is-active' : ''} onClick={() => setActive(p.key)}>
              {p.nama}
            </button>
          ))}
        </div>

        <article className="info">
          <h2>{problem.nama}</h2>
          <p className="latin">{problem.latin} · {problem.ringkas}</p>
          <p className="lead">{problem.desc}</p>
        </article>

        {problem.stages && (
          <ol className="stages">
            {CARIES_STAGES.map((s, i) => (
              <li key={s.judul}>
                <button className={i === stage ? 'is-active' : ''} onClick={() => setStage(i)}>
                  <strong>{s.judul}</strong>
                  {i === stage && <span>{s.teks}</span>}
                </button>
              </li>
            ))}
          </ol>
        )}

        {problem.tanda && (
          <article className="info">
            <h3>Tanda dan gejala</h3>
            <ul className="bullets">
              {problem.tanda.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </article>
        )}

        <article className="info callout">
          <h3>Pencegahan dan penanganan</h3>
          <ul className="bullets">
            {problem.cegah.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </article>

        <p className="disclaimer">Materi ini untuk edukasi dan tidak menggantikan pemeriksaan oleh dokter gigi.</p>
      </aside>
    </div>
  )
}
