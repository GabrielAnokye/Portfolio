import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

const _v3 = new THREE.Vector3()

const CORE_BASELINE = 0.85
const DEPTH_FLOOR = 0.15
const LERP = 0.06

// Fallback mock if the live API hasn't returned yet.
function mockCells() {
  const arr = []
  for (let x = 0; x < 26; x++) {
    for (let y = 0; y < 7; y++) {
      const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
      const v = Math.max(0.05, (seed - Math.floor(seed)) * 0.9 + Math.sin(x * 0.4) * 0.2)
      arr.push({ x, y, v: Math.min(1, v) })
    }
  }
  return { cells: arr, cols: 26, total: null }
}

export default function GithubCluster({ cluster, focused, anyFocused, onSelect }) {
  const dim = anyFocused && !focused
  const groupRef = useRef()
  const labelRef = useRef()
  const { camera } = useThree()

  const data = useMemo(() => {
    if (cluster.contributions?.cells?.length) return cluster.contributions
    return mockCells()
  }, [cluster.contributions])

  const { cells, cols, total } = data
  const spacing = 0.15
  const rawWidth = Math.max(1, (cols - 1) * spacing)
  const targetWidth = 5.0
  const gridScale = Math.min(1, targetWidth / rawWidth)
  const offsetX = (cols - 1) / 2

  const gridRef = useRef()

  useFrame((state, dt) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y += dt * (focused ? 0.04 : 0.08)
    const t = state.clock.elapsedTime

    // Depth-based core label fading
    if (labelRef.current) {
      groupRef.current.getWorldPosition(_v3)
      const dist = camera.position.distanceTo(_v3)
      const df = THREE.MathUtils.clamp(1 - (dist - 5) / 22, DEPTH_FLOOR, 1)
      const targetOp = dim ? 0.4 : CORE_BASELINE * df
      const cur = parseFloat(labelRef.current.style.opacity) || 0
      labelRef.current.style.opacity = cur + (targetOp - cur) * LERP
    }

    // wave pulse across the grid cells
    if (gridRef.current) {
      gridRef.current.children.forEach((m) => {
        if (m.isMesh && m.userData.baseV != null) {
          const wave = Math.sin(t * 1.5 - m.userData.x * 0.3) * 0.5 + 0.5
          m.scale.z = 1 + m.userData.baseV * wave * 1.8
        }
      })
    }
  })

  return (
    <group
      position={cluster.position}
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(cluster.id)
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      <group ref={gridRef} scale={[gridScale, gridScale, gridScale]}>
      {cells.map((c, i) => (
        <mesh
          key={i}
          position={[(c.x - offsetX) * spacing, (c.y - 3) * spacing, 0]}
          userData={{ baseV: c.v, x: c.x }}
        >
          <boxGeometry args={[0.11, 0.11, 0.11]} />
          <meshStandardMaterial
            color={cluster.color}
            emissive={cluster.color}
            emissiveIntensity={(dim ? 0.2 : 1.4) * (0.25 + c.v * 1.5)}
            toneMapped={false}
          />
        </mesh>
      ))}
      </group>

      <Html sprite center position={[0, 1.4, 0]} zIndexRange={[100, 0]}>
        <div
          ref={labelRef}
          style={{
            fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
            fontSize: '14px',
            fontWeight: 600,
            color: dim ? 'rgba(230,230,240,0.4)' : '#fff',
            background: 'rgba(5,5,16,0.55)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            padding: '3px 10px',
            borderRadius: '6px',
            border: '1px solid rgba(255,255,255,0.08)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            textShadow: '0 0 10px rgba(0,0,0,0.95)',
            opacity: CORE_BASELINE,
            textAlign: 'center'
          }}
        >
          {cluster.central.label}
          {total != null && (
            <div
              style={{
                fontSize: '10px',
                fontWeight: 400,
                color: cluster.color,
                letterSpacing: '0.1em',
                marginTop: '2px',
                fontFamily: "'JetBrains Mono', monospace"
              }}
            >
              {total.toLocaleString()} contribs · past year
            </div>
          )}
        </div>
      </Html>

      <mesh>
        <sphereGeometry args={[3.6, 32, 32]} />
        <meshBasicMaterial
          color={cluster.color}
          transparent
          opacity={dim ? 0.01 : 0.04}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
