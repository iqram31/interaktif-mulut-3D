import { useMemo, useState } from 'react'
import { Stage, CameraRig } from '../three/Stage.jsx'
import { MouthModel, useMouth } from '../three/MouthModel.jsx'
import { Toothbrush } from '../three/Toothbrush.jsx'
import { BRUSH_STEPS, HABITS } from '../data/care.js'

// Sudut kamera dan rahang yang disembunyikan untuk tiap langkah.
const SHOTS = {
  outer: { dir: [10, -2, 25], hideJaw: null },
  inner: { dir: [0, 21, 11], hideJaw: 'upper' },
  front: { dir: [0, -9, -21], hideJaw: 'lower', hide: ['palate', 'uvula'] },
  chew: { dir: [0, 21, 11], hideJaw: 'upper' },
  tongue: { dir: [0, 19, 15], hideJaw: 'upper' },
}

function Scene({ step }) {
  const mouth = useMouth()
  const shot = SHOTS[step.key]
  const hidden = useMemo(() => new Set(['lip', ...(shot.hide || [])]), [shot])
  const c = mouth.center
  return (
    <>
      <CameraRig position={[c.x + shot.dir[0], c.y + shot.dir[1], c.z + shot.dir[2]]} target={[c.x, c.y, c.z]} />
      <MouthModel mouth={mouth} open={0.85} hidden={hidden} hideJaw={shot.hideJaw} interactive={false} lift={false} />
      <Toothbrush mouth={mouth} anim={step.anim} />
    </>
  )
}

export default function Care() {
  const [index, setIndex] = useState(0)
  const step = BRUSH_STEPS[index]

  return (
    <div className="view">
      <section className="stage">
        <Stage>
          <Scene step={step} />
        </Stage>
        <div className="stage-bottom">
          <button className="btn ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            ← Sebelumnya
          </button>
          <strong className="stage-label">
            Langkah {index + 1} dari {BRUSH_STEPS.length}: {step.judul}
          </strong>
          <button className="btn" disabled={index === BRUSH_STEPS.length - 1} onClick={() => setIndex(index + 1)}>
            Berikutnya →
          </button>
        </div>
        <p className="hint">Animasi gerakan sikat · seret untuk melihat dari sudut lain</p>
      </section>

      <aside className="panel">
        <article className="info">
          <h2>Cara menyikat gigi yang benar</h2>
          <p className="lead">Total sekitar 2 menit, dua kali sehari. Ikuti lima langkah berikut dan perhatikan gerakan sikat pada model.</p>
        </article>

        <ol className="stages">
          {BRUSH_STEPS.map((s, i) => (
            <li key={s.key}>
              <button className={i === index ? 'is-active' : ''} onClick={() => setIndex(i)}>
                <strong>
                  {i + 1}. {s.judul} <em>{s.durasi}</em>
                </strong>
                {i === index && (
                  <>
                    <span>{s.teks}</span>
                    <span className="tip">{s.tips}</span>
                  </>
                )}
              </button>
            </li>
          ))}
        </ol>

        <h3 className="section-title">Tujuh kebiasaan gigi sehat</h3>
        <div className="habits">
          {HABITS.map((h, i) => (
            <div key={h.judul} className="habit">
              <span className="num">{i + 1}</span>
              <div>
                <strong>{h.judul}</strong>
                <p>{h.teks}</p>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}
