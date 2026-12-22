import { useState } from 'react'
import { Stage, CameraRig } from '../three/Stage.jsx'
import { SectionModel, useSection } from '../three/SectionModel.jsx'
import { SECTION_LAYERS, LAYER_BY_NODE } from '../data/layers.js'

function Scene({ wide, ...props }) {
  const section = useSection()
  return (
    <>
      <CameraRig position={wide ? [7.5, 2.6, 8] : [1.8, 0.9, 7.2]} target={wide ? [0, -0.2, -0.4] : [0, 0, 0]} minDistance={3} maxDistance={22} />
      <SectionModel section={section} {...props} />
    </>
  )
}

export default function Layers() {
  const [selected, setSelected] = useState(null)
  const [explode, setExplode] = useState(0)
  const layer = selected ? LAYER_BY_NODE[selected] : null

  return (
    <div className="view">
      <section className="stage">
        <Stage>
          <Scene wide={explode > 0.25} selected={selected} explode={explode} onSelect={setSelected} />
        </Stage>
        <div className="stage-bottom">
          <label className="slider">
            <span>Urai lapisan</span>
            <input type="range" min="0" max="1" step="0.01" value={explode} onChange={(e) => setExplode(Number(e.target.value))} />
          </label>
        </div>
        <p className="hint">Potongan memanjang gigi geraham bawah · klik lapisan untuk penjelasan</p>
      </section>

      <aside className="panel">
        {!layer && (
          <article className="info">
            <h2>Lapisan gigi</h2>
            <p className="lead">
              Setiap gigi terdiri atas <strong>mahkota</strong> yang tampak di atas gusi, <strong>leher</strong> di garis gusi, dan <strong>akar</strong> yang tertanam di tulang rahang. Bila dibelah, terlihat lapisan-lapisan berikut dari luar ke dalam.
            </p>
          </article>
        )}

        {layer && (
          <article className="info">
            <div className="info-head">
              <span className="swatch" style={{ background: layer.color }} />
              <div>
                <h2>{layer.nama}</h2>
                <p className="latin">{layer.latin}</p>
              </div>
            </div>
            <p className="lead">{layer.desc}</p>
            <ul className="bullets">
              {layer.fakta.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </article>
        )}

        <div className="layer-list">
          {SECTION_LAYERS.map((l) => (
            <button key={l.node} className={selected === l.node ? 'is-active' : ''} aria-pressed={selected === l.node} onClick={() => setSelected(selected === l.node ? null : l.node)}>
              <span className="swatch" style={{ background: l.color }} />
              <span>
                <strong>{l.nama}</strong>
                <small>{l.ringkas}</small>
              </span>
            </button>
          ))}
        </div>

      </aside>
    </div>
  )
}
