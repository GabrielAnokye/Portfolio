import { useState, useCallback, useEffect, useMemo } from 'react'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Scene from './components/Scene.jsx'
import Overlay from './components/Overlay.jsx'
import BootSequence from './components/BootSequence.jsx'
import data from './data/portfolio.json'
import { askOrchestrator } from './lib/orchestrator.js'
import { whoosh, click as clickSfx, shuffle as shuffleSfx } from './lib/sound.js'
import { fetchContributions, fetchProfile } from './lib/github.js'

export default function App() {
  const [focusId, setFocusIdRaw] = useState(null)
  const [booted, setBooted] = useState(false)
  const [thinking, setThinking] = useState(false)
  const [answer, setAnswer] = useState('')
  const [contribs, setContribs] = useState(null)
  const [ghProfile, setGhProfile] = useState(null)
  const [warping, setWarping] = useState(false)
  const { clusters, identity, learning } = data

  useEffect(() => {
    const user = identity.links.github.split('/').pop()
    fetchContributions(user).then(setContribs)
    fetchProfile(user).then(setGhProfile)
  }, [identity.links.github])

  const enrichedClusters = useMemo(
    () =>
      clusters.map((c) => {
        if (c.id !== 'opensource') return c
        return { ...c, contributions: contribs, liveStats: ghProfile }
      }),
    [clusters, contribs, ghProfile]
  )

  // Include learning keywords for orchestrator search
  const allSearchable = useMemo(() => {
    const learningCluster = {
      id: 'learning',
      label: learning.label,
      keywords: ['learning', 'current', 'focus', 'studying', 'rust', 'llm', 'webgpu', 'cuda', 'distributed']
    }
    return [...enrichedClusters, learningCluster]
  }, [enrichedClusters, learning])

  const onWarpStart = useCallback(() => setWarping(true), [])
  const onWarpEnd = useCallback(() => setWarping(false), [])

  const setFocusId = useCallback((id) => {
    setFocusIdRaw((prev) => {
      if (id !== prev) {
        if (id) whoosh()
        else clickSfx()
      }
      return id
    })
  }, [])

  const handleAsk = async (q) => {
    setThinking(true)
    setAnswer('')
    const res = await askOrchestrator(q, allSearchable)
    setThinking(false)
    if (res.cluster) {
      setFocusId(res.cluster)
      if (res.answer) setAnswer(res.answer)
      return true
    }
    return false
  }

  const shuffle = () => {
    shuffleSfx()
    const pool = [...enrichedClusters, { id: 'learning' }].filter((c) => c.id !== focusId)
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setFocusId(pick.id)
  }

  return (
    <ErrorBoundary>
      {!booted && <BootSequence onDone={() => setBooted(true)} />}
      <div
        role="application"
        aria-label="Agentic Constellation — an interactive 3D portfolio. Drag to orbit, click any glowing node to focus, press slash to search, S to shuffle, M to mute, Escape to close."
        className="fixed inset-0"
      >
        <Scene
          clusters={enrichedClusters}
          learning={learning}
          focusId={focusId}
          onSelect={setFocusId}
          warping={warping}
          onWarpStart={onWarpStart}
          onWarpEnd={onWarpEnd}
        />
      </div>
      <Overlay
        identity={identity}
        clusters={enrichedClusters}
        learning={learning}
        focusId={focusId}
        onFocus={setFocusId}
        onAsk={handleAsk}
        onShuffle={shuffle}
        thinking={thinking}
        answer={answer}
      />
    </ErrorBoundary>
  )
}
