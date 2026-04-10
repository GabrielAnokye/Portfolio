// Pulls real GitHub activity client-side. Uses two public, CORS-friendly APIs:
//   1. github-contributions-api.jogruber.de — contribution graph (no auth)
//   2. api.github.com/users/:user        — profile stats (60 req/hr unauth)

const timeout = (ms) => new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))

async function safeFetch(url, ms = 6000) {
  try {
    const r = await Promise.race([fetch(url), timeout(ms)])
    if (!r.ok) return null
    return await r.json()
  } catch {
    return null
  }
}

// Convert flat list of { date, count, level } into a [ { x, y, v, count, date } ] grid
// where x = week column, y = day of week (0 = Sunday).
function toGrid(contributions) {
  if (!contributions?.length) return []
  const cells = []
  let col = 0
  let prevDow = null
  for (const c of contributions) {
    const d = new Date(c.date)
    const dow = d.getUTCDay()
    if (prevDow !== null && dow <= prevDow) col++
    cells.push({
      x: col,
      y: dow,
      v: Math.min(1, (c.level ?? 0) / 4 + (c.count > 0 ? 0.1 : 0)),
      count: c.count,
      date: c.date
    })
    prevDow = dow
  }
  return cells
}

export async function fetchContributions(username) {
  const data = await safeFetch(
    `https://github-contributions-api.jogruber.de/v4/${username}?y=last`
  )
  if (!data?.contributions) return null
  const cells = toGrid(data.contributions)
  const cols = cells.length ? cells[cells.length - 1].x + 1 : 0
  return {
    cells,
    cols,
    total: data.total?.lastYear ?? 0
  }
}

export async function fetchProfile(username) {
  const data = await safeFetch(`https://api.github.com/users/${username}`)
  if (!data) return null
  return {
    publicRepos: data.public_repos,
    followers: data.followers,
    following: data.following,
    createdAt: data.created_at,
    avatar: data.avatar_url,
    bio: data.bio,
    name: data.name
  }
}
