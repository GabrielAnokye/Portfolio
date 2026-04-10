import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'

// Lines connecting all cluster centers + flowing dot particles along them.
export default function InterClusterLinks({ clusters, focusId }) {
  const segments = useMemo(() => {
    const out = []
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        out.push({
          a: clusters[i].position,
          b: clusters[j].position,
          colorA: clusters[i].color,
          colorB: clusters[j].color,
          ids: [clusters[i].id, clusters[j].id]
        })
      }
    }
    return out
  }, [clusters])

  return (
    <group>
      {segments.map((s, i) => (
        <Segment key={i} seg={s} dim={focusId && !s.ids.includes(focusId)} />
      ))}
    </group>
  )
}

function Segment({ seg, dim }) {
  const dotRef = useRef()
  const a = useMemo(() => new THREE.Vector3(...seg.a), [seg.a])
  const b = useMemo(() => new THREE.Vector3(...seg.b), [seg.b])

  useFrame((state) => {
    const t = (state.clock.elapsedTime * 0.25) % 1
    if (dotRef.current) {
      dotRef.current.position.lerpVectors(a, b, t)
    }
  })

  return (
    <group>
      <Line
        points={[seg.a, seg.b]}
        color={seg.colorA}
        lineWidth={0.8}
        dashed
        dashSize={0.4}
        gapSize={0.3}
        transparent
        opacity={dim ? 0.04 : 0.12}
      />
      <mesh ref={dotRef}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshBasicMaterial
          color={seg.colorB}
          transparent
          opacity={dim ? 0.2 : 1}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
