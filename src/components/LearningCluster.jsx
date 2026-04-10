import { useRef, useMemo, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

const _v3 = new THREE.Vector3()

const CORE_BASELINE = 0.85
const SAT_BASELINE = 0.35
const SAT_ACTIVE = 1.0
const SAT_DIM = 0.2
const DEPTH_FLOOR = 0.15
const LERP = 0.06

function depthFade(camera, worldPos) {
  const dist = camera.position.distanceTo(worldPos)
  return THREE.MathUtils.clamp(1 - (dist - 5) / 22, DEPTH_FLOOR, 1)
}

function FadingLabel({ position, children, style, groupRef, isCentral, active }) {
  const labelRef = useRef()
  const { camera } = useThree()

  useFrame(() => {
    if (!labelRef.current || !groupRef?.current) return
    groupRef.current.getWorldPosition(_v3)
    _v3.x += position[0]
    _v3.y += position[1]
    _v3.z += position[2]
    const df = depthFade(camera, _v3)

    let targetOp
    if (isCentral) {
      targetOp = style._dim ? 0.4 : CORE_BASELINE * df
    } else {
      const isActive = active
      const raw = isActive ? SAT_ACTIVE : SAT_BASELINE
      targetOp = style._dim ? SAT_DIM : raw * Math.max(df, SAT_BASELINE)
    }

    const cur = parseFloat(labelRef.current.style.opacity) || 0
    labelRef.current.style.opacity = cur + (targetOp - cur) * LERP

    // Scale bloom for satellites on active
    if (!isCentral) {
      const targetScale = active ? 'scale(1.06)' : 'scale(1)'
      labelRef.current.style.transform = targetScale
    }
  })

  const initOp = isCentral ? CORE_BASELINE : SAT_BASELINE

  return (
    <Html sprite center position={position} zIndexRange={[100, 0]}>
      <div
        ref={labelRef}
        style={{
          ...style,
          opacity: initOp,
          transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1)'
        }}
      >
        {children}
      </div>
    </Html>
  )
}

export default function LearningCluster({ data, focused, anyFocused, onSelect }) {
  const dim = anyFocused && !focused
  const groupRef = useRef()
  const coreRef = useRef()
  const [hovered, setHovered] = useState(false)

  const satelliteActive = hovered || focused

  const nodes = useMemo(
    () =>
      data.items.map((item, i) => {
        const angle = (i / data.items.length) * Math.PI * 2
        return {
          label: item,
          pos: [Math.cos(angle) * 1.6, Math.sin(angle) * 1.0, Math.sin(angle * 0.7) * 0.5]
        }
      }),
    [data.items]
  )

  useFrame((state, dt) => {
    if (groupRef.current) groupRef.current.rotation.y += dt * 0.12
    if (coreRef.current) {
      const t = state.clock.elapsedTime
      const s = 1 + Math.sin(t * 3) * 0.15
      coreRef.current.scale.setScalar(s)
    }
  })

  return (
    <group
      position={data.position}
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation()
        onSelect('learning')
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer'
        setHovered(true)
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
        setHovered(false)
      }}
    >
      {/* Core pulse */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshStandardMaterial
          color={data.color}
          emissive={data.color}
          emissiveIntensity={dim ? 0.5 : 3}
          toneMapped={false}
        />
      </mesh>

      <FadingLabel
        position={[0, 0.7, 0]}
        groupRef={groupRef}
        isCentral
        active={false}
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: '13px',
          fontWeight: 600,
          color: dim ? 'rgba(255,170,85,0.4)' : '#ffaa55',
          background: 'rgba(5,5,16,0.55)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          padding: '2px 8px',
          borderRadius: '5px',
          border: '1px solid rgba(255,170,85,0.15)',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          textShadow: '0 0 8px rgba(0,0,0,0.9)',
          _dim: dim
        }}
      >
        {data.label}
      </FadingLabel>

      {nodes.map((n, i) => (
        <group key={i} position={n.pos}>
          <mesh>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial
              color={data.color}
              emissive={data.color}
              emissiveIntensity={dim ? 0.3 : 2}
              toneMapped={false}
            />
          </mesh>
          <FadingLabel
            position={[0, 0.22, 0]}
            groupRef={groupRef}
            isCentral={false}
            active={satelliteActive}
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '10px',
              fontWeight: 500,
              color: 'rgba(255,255,255,0.85)',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              textShadow: '0 0 6px rgba(0,0,0,0.9)',
              background: 'rgba(5,5,16,0.45)',
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              padding: '1px 5px',
              borderRadius: '4px',
              border: '1px solid rgba(255,255,255,0.05)',
              _dim: dim
            }}
          >
            {n.label}
          </FadingLabel>
        </group>
      ))}

      {/* Halo */}
      <mesh>
        <sphereGeometry args={[2.2, 24, 24]} />
        <meshBasicMaterial
          color={data.color}
          transparent
          opacity={dim ? 0.01 : 0.04}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
