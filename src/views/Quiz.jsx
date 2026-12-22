import { useMemo, useState } from 'react'
import { Stage, CameraRig } from '../three/Stage.jsx'
import { MouthModel, useMouth } from '../three/MouthModel.jsx'
import { buildQuiz } from '../data/quiz.js'
import { TEETH } from '../data/teeth.js'

function Scene({ fdi }) {
  const mouth = useMouth()
  const hidden = useMemo(() => new Set(['lip']), [])
  const c = mouth.center
  // Arahkan kamera ke sisi rahang tempat gigi yang ditanyakan berada.
  const t = fdi ? TEETH[fdi] : null
  const dir = t ? [t.sisi === 'kiri' ? 8 : -8, t.rahang === 'upper' ? -7 : 8, 17] : [0, 1, 21]
  return (
    <>
      <CameraRig position={[c.x + dir[0], c.y + dir[1], c.z + dir[2]]} target={[c.x, c.y, c.z]} autoRotate={!fdi} />
      <MouthModel mouth={mouth} open={0.8} hidden={hidden} pulseFdi={fdi} interactive={false} lift={false} />
    </>
  )
}

const verdict = (score, total) => {
  const r = score / total
  if (r === 1) return 'Sempurna! Kamu menguasai anatomi mulut dan gigi.'
  if (r >= 0.8) return 'Hebat! Tinggal sedikit lagi menuju nilai sempurna.'
  if (r >= 0.5) return 'Lumayan. Coba jelajahi lagi model 3D-nya, lalu ulangi kuis.'
  return 'Jangan menyerah — pelajari kembali materinya dan coba lagi.'
}

export default function Quiz() {
  const [quiz, setQuiz] = useState(buildQuiz)
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [score, setScore] = useState(0)
  const done = index >= quiz.length
  const q = done ? null : quiz[index]

  const choose = (i) => {
    if (answer !== null) return
    setAnswer(i)
    if (i === q.jawab) setScore(score + 1)
  }
  const next = () => {
    setAnswer(null)
    setIndex(index + 1)
  }
  const restart = () => {
    setQuiz(buildQuiz())
    setIndex(0)
    setAnswer(null)
    setScore(0)
  }

  return (
    <div className="view">
      <section className="stage">
        <Stage>
          <Scene fdi={q?.jenis === 'identify' ? q.fdi : null} />
        </Stage>
        {q?.jenis === 'identify' && <p className="hint">Perhatikan gigi yang menyala jingga · seret untuk memutar model</p>}
      </section>

      <aside className="panel">
        {!done && (
          <>
            <div className="progress" aria-label={`Soal ${index + 1} dari ${quiz.length}`}>
              <div style={{ width: `${(index / quiz.length) * 100}%` }} />
            </div>
            <p className="quiz-meta">
              Soal {index + 1} dari {quiz.length} · Skor {score}
            </p>
            <article className="info">
              <h2 className="question">{q.tanya}</h2>
              <div className="options">
                {q.pilihan.map((p, i) => {
                  let cls = ''
                  if (answer !== null) {
                    if (i === q.jawab) cls = ' is-right'
                    else if (i === answer) cls = ' is-wrong'
                  }
                  return (
                    <button key={p} className={`option${cls}`} disabled={answer !== null} onClick={() => choose(i)}>
                      <span className="letter">{'ABCD'[i]}</span>
                      {p}
                    </button>
                  )
                })}
              </div>
              {answer !== null && (
                <div className={`feedback ${answer === q.jawab ? 'ok' : 'no'}`} role="status">
                  <strong>{answer === q.jawab ? 'Benar!' : 'Belum tepat.'}</strong> {q.bahas}
                </div>
              )}
            </article>
            {answer !== null && (
              <button className="btn block" onClick={next}>
                {index === quiz.length - 1 ? 'Lihat hasil' : 'Soal berikutnya →'}
              </button>
            )}
          </>
        )}

        {done && (
          <article className="info result">
            <p className="score">
              {score}
              <span>/{quiz.length}</span>
            </p>
            <h2>{verdict(score, quiz.length)}</h2>
            <button className="btn block" onClick={restart}>
              Ulangi dengan soal baru
            </button>
          </article>
        )}
      </aside>
    </div>
  )
}
