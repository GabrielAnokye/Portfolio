import { useEffect, useState } from 'react'
import { boot as bootSfx } from '../lib/sound.js'

const LINES = [
  '> initializing orchestrator…',
  '> loading neural map [5 constellations]',
  '> calibrating bloom shaders ✓',
  '> connecting to gabriel.anokye',
  '> ready.'
]

export default function BootSequence({ onDone }) {
  const [shown, setShown] = useState([])
  const [done, setDone] = useState(false)

  useEffect(() => {
    bootSfx()
    let i = 0
    const id = setInterval(() => {
      setShown((s) => [...s, LINES[i]])
      i++
      if (i >= LINES.length) {
        clearInterval(id)
        setTimeout(() => {
          setDone(true)
          setTimeout(onDone, 600)
        }, 400)
      }
    }, 220)
    return () => clearInterval(id)
  }, [onDone])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black transition-opacity duration-500"
      style={{ opacity: done ? 0 : 1, pointerEvents: done ? 'none' : 'auto' }}
    >
      <div className="font-mono text-[12px] text-emerald-400/90 leading-relaxed">
        {shown.map((l, i) => (
          <div key={i}>
            {l}
            {i === shown.length - 1 && <span className="animate-pulse">█</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
