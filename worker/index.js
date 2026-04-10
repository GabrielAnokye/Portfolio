// Cloudflare Worker — orchestrator brain.
// Deploy with `wrangler deploy`. Bind Workers AI as `AI` in wrangler.toml.
// This is a stub — wire it to /api/ask from the frontend later.

const SYSTEM = `You are the orchestrator for Gabriel Anokye's portfolio.
Given a recruiter query, respond with JSON: { "cluster": "orchestration"|"product"|"foundation"|null, "answer": string }.
Pick the cluster whose work best answers the query.`

export default {
  async fetch(req, env) {
    if (req.method !== 'POST') return new Response('POST only', { status: 405 })
    const { query } = await req.json()
    if (!query) return Response.json({ cluster: null, answer: '' })

    try {
      const out = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: query }
        ]
      })
      // Best-effort JSON parse
      let parsed = { cluster: null, answer: out.response || '' }
      try {
        const m = (out.response || '').match(/\{[\s\S]*\}/)
        if (m) parsed = JSON.parse(m[0])
      } catch {}
      return Response.json(parsed, {
        headers: { 'Access-Control-Allow-Origin': '*' }
      })
    } catch (e) {
      return Response.json({ cluster: null, answer: String(e) }, { status: 500 })
    }
  }
}
