import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import DetailPanel from './DetailPanel.jsx'
import { setMuted, isMuted, confirm, shuffle as shuffleSfx, error as errorSfx } from '../lib/sound.js'

const STATS = [
  { value: '2×', label: 'Meta SWE Intern' },
  { value: '3.90', label: 'GPA · Honors' },
  { value: '🏆', label: 'TreeHacks 2025' },
  { value: '<500ms', label: 'Voice latency' }
]

export default function Overlay({
  identity,
  clusters,
  learning,
  focusId,
  onFocus,
  onAsk,
  onShuffle,
  thinking,
  answer
}) {
  const [value, setValue] = useState('')
  const [time, setTime] = useState('')
  const [copied, setCopied] = useState(false)
  const [hint, setHint] = useState('')
  const [mutedState, setMutedState] = useState(isMuted())

  useEffect(() => {
    const tick = () =>
      setTime(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        })
      )
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onFocus(null)
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault()
        document.getElementById('cmd')?.focus()
      }
      if (e.key.toLowerCase() === 's' && document.activeElement.tagName !== 'INPUT') {
        onShuffle()
      }
      if (e.key.toLowerCase() === 'm' && document.activeElement.tagName !== 'INPUT') {
        toggleMute()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line
  }, [onFocus, onShuffle])

  const submit = async (e) => {
    e.preventDefault()
    if (!value.trim()) return
    const matched = await onAsk(value)
    if (!matched) {
      errorSfx()
      setHint("hmm, no match. try 'guru', 'meta', 'blink', 'github'")
      setTimeout(() => setHint(''), 2400)
    }
    setValue('')
  }

  const copyEmail = async () => {
    await navigator.clipboard.writeText(identity.email)
    confirm()
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const toggleMute = () => {
    const next = !isMuted()
    setMuted(next)
    setMutedState(next)
  }

  const focused = focusId === 'learning'
    ? {
        id: 'learning',
        label: learning.label,
        color: learning.color,
        tagline: 'Skills and topics I am actively deepening right now.',
        central: { label: 'Current Focus' },
        projects: [
          {
            name: 'Active Learning Queue',
            summary: 'Technologies and domains I am investing study time into.',
            stack: learning.items,
            date: '2026 — Active',
            bullets: learning.items.map((s) => `Deep-diving into ${s}.`)
          }
        ]
      }
    : clusters.find((c) => c.id === focusId)

  return (
    <div className="pointer-events-none fixed inset-0 z-10">
      {/* scanline overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.012) 0px, rgba(255,255,255,0.012) 1px, transparent 1px, transparent 3px)',
          mixBlendMode: 'overlay',
          pointerEvents: 'none'
        }}
        aria-hidden="true"
      />

      {/* Identity (top-left) */}
      <motion.section
        className="pointer-events-auto absolute top-6 left-8 max-w-xs"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        aria-label="Identity"
      >
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mono">
            online · {identity.location}
          </div>
        </div>
        <h1 className="text-2xl font-light tracking-tight mt-2">{identity.name}</h1>
        <div className="text-[11px] uppercase tracking-[0.3em] text-white/50 mt-1">
          {identity.title}
        </div>

        <nav className="flex flex-wrap gap-2 mt-4" aria-label="Contact actions">
          <button
            onClick={copyEmail}
            className="text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full glass hover:bg-white/10 transition mono"
          >
            {copied ? '✓ copied' : 'copy email'}
          </button>
          <a
            href="/resume.html"
            className="text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full glass hover:bg-white/10 transition mono"
          >
            resume →
          </a>
          <a
            href={`https://${identity.links.github}`}
            target="_blank"
            rel="noreferrer"
            className="text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full glass hover:bg-white/10 transition mono"
          >
            github ↗
          </a>
          <a
            href={`https://${identity.links.linkedin}`}
            target="_blank"
            rel="noreferrer"
            className="text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full glass hover:bg-white/10 transition mono"
          >
            linkedin ↗
          </a>
        </nav>
      </motion.section>

      {/* Academics (top-right) */}
      <motion.section
        className="pointer-events-auto absolute top-6 right-8 text-right"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3 }}
        aria-label="Academics"
      >
        <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 mono">
          {identity.education.school}
        </div>
        <div className="text-[11px] text-white/60 mt-1">{identity.education.degree}</div>
        <div className="text-[10px] text-white/40 mt-0.5 mono">
          GPA {identity.education.gpa} · {identity.education.graduation}
        </div>
        <div className="text-[10px] text-white/30 mt-2 mono">{time} CST</div>
        <div className="flex gap-2 justify-end mt-3">
          <button
            onClick={onShuffle}
            aria-label="Shuffle to a random cluster"
            title="Shuffle (S)"
            className="text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full glass hover:bg-white/10 transition mono"
          >
            ⇄ shuffle
          </button>
          <button
            onClick={toggleMute}
            aria-label={mutedState ? 'Unmute sound' : 'Mute sound'}
            title="Mute (M)"
            className="text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full glass hover:bg-white/10 transition mono"
          >
            {mutedState ? '🔇' : '🔊'}
          </button>
        </div>
      </motion.section>

      {/* Detail panel (centered modal) */}
      <DetailPanel cluster={focused} onClose={() => onFocus(null)} />

      {/* Legend (right edge, always visible) */}
      <motion.nav
        className="pointer-events-auto absolute top-1/2 right-8 -translate-y-1/2 flex flex-col gap-4 z-10"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        aria-label="Constellation navigation"
      >
        <div className="text-[9px] uppercase tracking-[0.3em] text-white/30 text-right mb-1 mono">
          Constellations
        </div>
        {clusters.map((c, i) => {
          const active = focusId === c.id
          return (
            <button
              key={c.id}
              onClick={() => onFocus(active ? null : c.id)}
              onMouseEnter={() => onFocus(c.id)}
              onFocus={() => onFocus(c.id)}
              aria-label={`Focus ${c.label} — ${c.central.label}`}
              className="group flex items-center gap-3 text-right"
            >
              <div className="flex flex-col items-end">
                <span
                  className={`text-xs uppercase tracking-[0.25em] transition ${
                    active ? 'text-white' : 'text-white/50 group-hover:text-white'
                  }`}
                >
                  {c.label}
                </span>
                <span className="text-[9px] text-white/30 mono">
                  0{i + 1} · {c.central.label}
                </span>
              </div>
              <span
                className="w-2.5 h-2.5 rounded-full transition"
                style={{
                  background: c.color,
                  boxShadow: active ? `0 0 18px ${c.color}` : `0 0 4px ${c.color}55`,
                  transform: active ? 'scale(1.4)' : 'scale(1)'
                }}
              />
            </button>
          )
        })}
        {/* Learning cluster */}
        <button
          onClick={() => onFocus(focusId === 'learning' ? null : 'learning')}
          onMouseEnter={() => onFocus('learning')}
          onFocus={() => onFocus('learning')}
          aria-label={`Focus ${learning.label}`}
          className="group flex items-center gap-3 text-right"
        >
          <div className="flex flex-col items-end">
            <span
              className={`text-xs uppercase tracking-[0.25em] transition ${
                focusId === 'learning' ? 'text-white' : 'text-white/50 group-hover:text-white'
              }`}
            >
              {learning.label}
            </span>
            <span className="text-[9px] text-white/30 mono">
              0{clusters.length + 1} · Active
            </span>
          </div>
          <span
            className="w-2.5 h-2.5 rounded-full transition animate-pulse"
            style={{
              background: learning.color,
              boxShadow: focusId === 'learning' ? `0 0 18px ${learning.color}` : `0 0 4px ${learning.color}55`,
              transform: focusId === 'learning' ? 'scale(1.4)' : 'scale(1)'
            }}
          />
        </button>
      </motion.nav>

      {/* Bottom block: stats row + search bar stacked */}
      <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
        {/* Stats row */}
        <motion.section
          className="pointer-events-auto flex gap-4 flex-wrap justify-center"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1, delayChildren: 0.5 } }
          }}
          aria-label="Quick stats"
        >
          {STATS.map((s, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
              }}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              className="glass rounded-lg px-4 py-2 text-center min-w-[120px]"
            >
              <div className="text-base font-light text-white">{s.value}</div>
              <div className="text-[9px] uppercase tracking-wider text-white/40 mt-0.5 mono">
                {s.label}
              </div>
            </motion.div>
          ))}
        </motion.section>

        {/* Search bar */}
        <motion.form
          onSubmit={submit}
          className="pointer-events-auto w-[min(640px,92vw)]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          aria-label="Orchestrator command prompt"
        >
          <label htmlFor="cmd" className="sr-only">
            Ask the orchestrator
          </label>
          <div className="glass rounded-full px-5 py-3 flex items-center gap-3 shadow-2xl">
            <span className="text-emerald-400/80 text-sm mono">
              {thinking ? <span className="inline-block animate-spin">◐</span> : '›'}
            </span>
            <input
              id="cmd"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={
                thinking
                  ? 'orchestrator thinking…'
                  : "Ask the orchestrator… 'show me Guru', 'Meta work', 'Blink AI', 'github'"
              }
              disabled={thinking}
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-white/30 disabled:opacity-60"
            />
            <kbd className="text-[9px] uppercase tracking-wider text-white/30 border border-white/15 rounded px-1.5 py-0.5 mono">
              /
            </kbd>
          </div>
          <div className="text-center text-[10px] uppercase tracking-[0.3em] mt-2 h-3 mono">
            {hint ? (
              <span className="text-amber-300/80">{hint}</span>
            ) : answer ? (
              <span className="text-emerald-300/80 normal-case tracking-normal">
                {answer}
              </span>
            ) : (
              <span className="text-white/30">
                click + drag to orbit · / search · s shuffle · m mute · esc close
              </span>
            )}
          </div>
        </motion.form>
      </div>
    </div>
  )
}
