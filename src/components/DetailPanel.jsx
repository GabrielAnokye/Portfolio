import { AnimatePresence, motion } from 'framer-motion'

const panelVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
  },
  exit: { opacity: 0, x: -40, transition: { duration: 0.25 } }
}

const childVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.12 + i * 0.05, duration: 0.35, ease: 'easeOut' }
  })
}

export default function DetailPanel({ cluster, onClose }) {
  return (
    <AnimatePresence mode="wait">
      {cluster && (
        <motion.aside
          key={cluster.id}
          role="dialog"
          aria-modal="false"
          aria-label={`${cluster.label} project details`}
          tabIndex={-1}
          className="pointer-events-auto absolute left-8 top-[200px] bottom-[170px] w-[min(400px,38vw)] overflow-y-auto glass rounded-2xl p-6 shadow-2xl z-20"
          style={{
            borderLeft: `2px solid ${cluster.color}`,
            boxShadow: `0 0 60px ${cluster.color}22, 0 20px 60px rgba(0,0,0,0.6)`
          }}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {/* Header */}
          <motion.div
            className="flex items-start justify-between gap-4 mb-2"
            variants={childVariants}
            custom={0}
            initial="hidden"
            animate="visible"
          >
            <div>
              <div
                className="text-[10px] uppercase tracking-[0.3em] mono"
                style={{ color: cluster.color }}
              >
                {cluster.label}
              </div>
              <div className="text-2xl font-light mt-1 tracking-tight">
                {cluster.central.label}
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close detail panel"
              className="text-white/40 hover:text-white text-[10px] uppercase tracking-widest mono border border-white/15 rounded px-2 py-1"
            >
              esc
            </button>
          </motion.div>

          <motion.div
            className="text-xs text-white/60 italic mb-5"
            variants={childVariants}
            custom={1}
            initial="hidden"
            animate="visible"
          >
            {cluster.tagline}
          </motion.div>

          {/* Live GitHub stats */}
          {cluster.id === 'opensource' && (
            <motion.div
              className="grid grid-cols-3 gap-2 mb-5"
              variants={childVariants}
              custom={1.5}
              initial="hidden"
              animate="visible"
            >
              {[
                {
                  k: 'contribs',
                  v: cluster.contributions?.total?.toLocaleString() ?? '—',
                  sub: 'past year'
                },
                {
                  k: 'repos',
                  v: cluster.liveStats?.publicRepos ?? '—',
                  sub: 'public'
                },
                {
                  k: 'followers',
                  v: cluster.liveStats?.followers ?? '—',
                  sub: 'github'
                }
              ].map((s, i) => (
                <div
                  key={i}
                  className="rounded-lg p-2 text-center border"
                  style={{
                    background: `${cluster.color}08`,
                    borderColor: `${cluster.color}33`
                  }}
                >
                  <div
                    className="text-lg font-light"
                    style={{ color: cluster.color }}
                  >
                    {s.v}
                  </div>
                  <div className="text-[9px] uppercase tracking-wider text-white/40 mt-0.5 mono">
                    {s.k}
                  </div>
                  <div className="text-[8px] text-white/30 mono">{s.sub}</div>
                </div>
              ))}
              <div className="col-span-3 text-[9px] text-white/35 mono text-center mt-1">
                {cluster.contributions
                  ? '● live from github · synced now'
                  : '○ loading live data…'}
              </div>
            </motion.div>
          )}

          {/* Projects */}
          {cluster.projects.map((p, pi) => (
            <motion.div
              key={pi}
              className="mb-6 last:mb-0"
              variants={childVariants}
              custom={2 + pi}
              initial="hidden"
              animate="visible"
            >
              <div className="text-sm font-medium text-white leading-tight">
                {p.name}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-white/40 mt-1 mono">
                {p.date}
              </div>

              {p.summary && (
                <p className="text-[12px] leading-relaxed text-white/75 mt-2">
                  {p.summary}
                </p>
              )}

              {/* Tech stack pills */}
              {p.stack && Array.isArray(p.stack) && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {p.stack.map((s, j) => (
                    <span
                      key={j}
                      className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 text-white/70 mono"
                      style={{
                        background: `${cluster.color}11`,
                        borderColor: `${cluster.color}33`
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}

              {/* Bullets */}
              <ul className="space-y-1.5 mt-3">
                {p.bullets.map((b, j) => (
                  <li
                    key={j}
                    className="text-[11px] leading-relaxed text-white/70 pl-3 relative"
                  >
                    <span
                      className="absolute left-0 top-[6px] w-1 h-1 rounded-full"
                      style={{ background: cluster.color }}
                    />
                    {b}
                  </li>
                ))}
              </ul>

              {/* Action buttons */}
              {(p.repo || p.demo) && (
                <div className="flex gap-2 mt-3">
                  {p.repo && (
                    <a
                      href={p.repo}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full border border-white/15 hover:bg-white/10 transition"
                      style={{ borderColor: `${cluster.color}55` }}
                    >
                      source ↗
                    </a>
                  )}
                  {p.demo && (
                    <a
                      href={p.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full transition"
                      style={{
                        background: cluster.color,
                        color: '#0a0a14',
                        fontWeight: 600
                      }}
                    >
                      live demo →
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
