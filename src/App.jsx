import { useEffect, useState } from 'react'
import Explore from './views/Explore.jsx'
import Layers from './views/Layers.jsx'
import Problems from './views/Problems.jsx'
import Care from './views/Care.jsx'
import Quiz from './views/Quiz.jsx'
import References from './views/References.jsx'

const TABS = [
  { key: 'jelajah', label: 'Jelajah Mulut', view: Explore },
  { key: 'lapisan', label: 'Lapisan Gigi', view: Layers },
  { key: 'masalah', label: 'Masalah Gigi', view: Problems },
  { key: 'perawatan', label: 'Perawatan', view: Care },
  { key: 'kuis', label: 'Kuis', view: Quiz },
  { key: 'referensi', label: 'Referensi', view: References },
]

const tabFromHash = () => {
  const key = window.location.hash.replace('#', '')
  return TABS.some((t) => t.key === key) ? key : 'jelajah'
}

export default function App() {
  const [tab, setTab] = useState(tabFromHash)

  useEffect(() => {
    const onHash = () => setTab(tabFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const View = TABS.find((t) => t.key === tab).view

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#jelajah">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 5c-3-2.4-9-2.2-10 3.2-.8 4.4 1.2 7.6 2 12.3.5 3 1 7 2.800 7 2.200 0 1.700-7.500 5.200-7.500s3 7.500 5.200 7.500c1.800 0 2.300-4 2.800-7 .8-4.700 2.800-7.900 2-12.300C25 2.800 19 2.600 16 5z" />
          </svg>
          <span>
            Mulut &amp; Gigi <b>3D</b>
          </span>
        </a>
        <nav className="tabs" aria-label="Materi">
          {TABS.map((t) => (
            <a key={t.key} href={`#${t.key}`} className={tab === t.key ? 'is-active' : ''} aria-current={tab === t.key ? 'page' : undefined}>
              {t.label}
            </a>
          ))}
        </nav>
      </header>
      <main key={tab}>
        <View />
      </main>
    </div>
  )
}
