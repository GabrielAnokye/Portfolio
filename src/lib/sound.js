// Cinematic synth — procedural audio via Web Audio API. Zero asset files.
let ctx
let muted = false

const get = () => {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

export const setMuted = (m) => { muted = m }
export const isMuted = () => muted

function tone({ type = 'sine', from, to, dur, gain = 0.08, delay = 0, pan = 0 }) {
  if (muted) return
  const c = get()
  const t = c.currentTime + delay
  const o = c.createOscillator()
  const g = c.createGain()
  const p = c.createStereoPanner()
  o.type = type
  o.frequency.setValueAtTime(from, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.03)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  p.pan.setValueAtTime(pan, t)
  o.connect(g).connect(p).connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}

function noise({ dur = 0.3, gain = 0.04, delay = 0, highpass = 4000 }) {
  if (muted) return
  const c = get()
  const t = c.currentTime + delay
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1)
  const src = c.createBufferSource()
  src.buffer = buf
  const hp = c.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = highpass
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(hp).connect(g).connect(c.destination)
  src.start(t)
  src.stop(t + dur + 0.05)
}

// --- WARP JUMP: cinematic sweep when flying between clusters ---
export const whoosh = () => {
  // Deep sub sweep (the "weight" of the jump)
  tone({ type: 'sine', from: 80, to: 30, dur: 0.9, gain: 0.14, pan: -0.3 })
  // Mid frequency sweep (the "whoosh" body)
  tone({ type: 'triangle', from: 600, to: 80, dur: 0.7, gain: 0.06, delay: 0.05, pan: 0.3 })
  // High shimmer tail
  tone({ type: 'sine', from: 2200, to: 400, dur: 0.5, gain: 0.025, delay: 0.1, pan: -0.5 })
  // Filtered noise burst (the "air" rushing past)
  noise({ dur: 0.6, gain: 0.035, delay: 0.02, highpass: 3000 })
  // Arrival resonance — gentle landing tone
  tone({ type: 'sine', from: 220, to: 220, dur: 0.4, gain: 0.05, delay: 0.7 })
  tone({ type: 'sine', from: 330, to: 330, dur: 0.35, gain: 0.03, delay: 0.75 })
}

// --- NODE HOVER: gentle crystalline ping ---
export const ping = () => {
  tone({ type: 'sine', from: 1200, to: 1600, dur: 0.08, gain: 0.025 })
  tone({ type: 'triangle', from: 2400, to: 2000, dur: 0.06, gain: 0.012, delay: 0.02 })
}

// --- UNFOCUS / ESC: soft descending release ---
export const click = () => {
  tone({ type: 'sine', from: 440, to: 220, dur: 0.15, gain: 0.04 })
  tone({ type: 'triangle', from: 660, to: 330, dur: 0.12, gain: 0.02, delay: 0.02 })
}

// --- BOOT SEQUENCE: ascending power-on chord ---
export const boot = () => {
  tone({ type: 'sine', from: 55, to: 220, dur: 0.8, gain: 0.07 })
  tone({ type: 'sine', from: 110, to: 330, dur: 0.7, gain: 0.05, delay: 0.1 })
  tone({ type: 'triangle', from: 165, to: 440, dur: 0.6, gain: 0.035, delay: 0.2 })
  tone({ type: 'sine', from: 220, to: 660, dur: 0.5, gain: 0.025, delay: 0.35 })
  noise({ dur: 0.4, gain: 0.015, delay: 0.05, highpass: 6000 })
}

// --- COPY / ACTION CONFIRM: crisp two-note chime ---
export const confirm = () => {
  tone({ type: 'sine', from: 880, to: 880, dur: 0.1, gain: 0.04 })
  tone({ type: 'sine', from: 1320, to: 1320, dur: 0.12, gain: 0.035, delay: 0.1 })
}

// --- SHUFFLE: playful randomized scatter ---
export const shuffle = () => {
  const notes = [440, 554, 660, 880]
  notes.forEach((f, i) => {
    tone({
      type: 'triangle',
      from: f,
      to: f * 1.02,
      dur: 0.08,
      gain: 0.03,
      delay: i * 0.06,
      pan: (i / notes.length) * 2 - 1
    })
  })
  noise({ dur: 0.15, gain: 0.015, delay: 0.05, highpass: 5000 })
}

// --- ERROR / NO MATCH: low dissonant buzz ---
export const error = () => {
  tone({ type: 'sawtooth', from: 150, to: 120, dur: 0.2, gain: 0.04 })
  tone({ type: 'sawtooth', from: 157, to: 125, dur: 0.2, gain: 0.03, delay: 0.01 })
}
