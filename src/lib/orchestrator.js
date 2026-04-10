// Lightweight intent matcher with optional remote AI brain.
export function routeQuery(query, clusters) {
  const q = (query || '').toLowerCase().trim()
  if (!q) return null
  let best = null
  let bestScore = 0
  for (const c of clusters) {
    let score = 0
    for (const k of c.keywords) {
      if (q.includes(k)) score += k.length
    }
    if (q.includes(c.label.toLowerCase())) score += 5
    if (score > bestScore) {
      bestScore = score
      best = c.id
    }
  }
  return best
}

// Async brain: tries Cloudflare Worker AI first, falls back to keyword routing.
// Set VITE_WORKER_URL=https://your-worker.workers.dev in .env to enable.
export async function askOrchestrator(query, clusters) {
  const local = routeQuery(query, clusters)
  const url = import.meta.env.VITE_WORKER_URL
  if (!url) return { cluster: local, answer: null, source: 'local' }

  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    })
    if (!r.ok) throw new Error('worker error')
    const j = await r.json()
    return {
      cluster: j.cluster || local,
      answer: j.answer || null,
      source: 'remote'
    }
  } catch {
    return { cluster: local, answer: null, source: 'local' }
  }
}
