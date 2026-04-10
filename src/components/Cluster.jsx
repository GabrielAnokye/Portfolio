import { useRef, useMemo, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import * as THREE from 'three'
import SkillOrbit from './SkillOrbit.jsx'
import { ping } from '../lib/sound.js'

function Corona({ color, dim, pulseSpeed = 1.5 }) {
  const ref = useRef()
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (ref.current) {
      ref.current.material.opacity =
        (dim ? 0.005 : 0.022) * (1 + Math.sin(t * pulseSpeed) * 0.5)
    }
  })
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[3.8, 32, 32]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.02}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  )
}

const _v3 = new THREE.Vector3()

// Opacity constants
const CORE_BASELINE = 0.85
const CORE_DIM = 0.4
const SAT_BASELINE = 0.35
const SAT_ACTIVE = 1.0
const SAT_DIM = 0.2
const DEPTH_FLOOR = 0.15
// Smooth lerp factor — lower = smoother "wake up" feel
const LERP_SPEED = 0.06

function depthFade(camera, worldPos) {
  const dist = camera.position.distanceTo(worldPos)
  return THREE.MathUtils.clamp(1 - (dist - 5) / 22, DEPTH_FLOOR, 1)
}

function Node({
  position,
  color,
  size = 0.4,
  label,
  dim,
  pulseSpeed = 1.5,
  onClick,
  central = false,
  floatSeed = 0,
  active = false
}) {
  const groupRef = useRef()
  const meshRef = useRef()
  const labelRef = useRef()
  const [hovered, setHovered] = useState(false)
  const { camera } = useThree()

  useFrame(() => {
    const t = performance.now() / 1000
    const base = 1 + Math.sin(t * pulseSpeed) * 0.08
    const target = base * (hovered ? 1.4 : 1)
    if (meshRef.current) {
      const cur = meshRef.current.scale.x
      meshRef.current.scale.setScalar(cur + (target - cur) * 0.15)
    }
    if (groupRef.current) {
      groupRef.current.position.y =
        position[1] + Math.sin(t * 0.8 + floatSeed) * 0.06
      groupRef.current.position.x =
        position[0] + Math.cos(t * 0.6 + floatSeed) * 0.04

      if (labelRef.current) {
        groupRef.current.getWorldPosition(_v3)
        const df = depthFade(camera, _v3)

        let targetOp
        if (central) {
          targetOp = dim ? CORE_DIM : CORE_BASELINE * df
        } else {
          // Faint baseline → bloom on hover/active
          const isActive = active || hovered
          const raw = isActive ? SAT_ACTIVE : SAT_BASELINE
          targetOp = dim ? SAT_DIM : raw * Math.max(df, SAT_BASELINE)
        }

        const cur = parseFloat(labelRef.current.style.opacity) || 0
        labelRef.current.style.opacity = cur + (targetOp - cur) * LERP_SPEED

        // Slight scale bloom when satellite becomes active
        if (!central) {
          const isActive = active || hovered
          const targetScale = isActive ? 'scale(1.06)' : 'scale(1)'
          labelRef.current.style.transform = targetScale
        }
      }
    }
  })

  return (
    <group ref={groupRef} position={position}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
          ping()
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          e.stopPropagation()
          onClick?.()
        }}
      >
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={dim ? 0.3 : hovered ? 3.2 : 2.2}
          toneMapped={false}
        />
      </mesh>
      {label && (
        <Html sprite center position={[0, size + 0.35, 0]} zIndexRange={[100, 0]}>
          <div
            ref={labelRef}
            style={{
              fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
              fontSize: central ? '16px' : '13px',
              fontWeight: central ? 600 : 500,
              letterSpacing: '0.01em',
              color: '#ffffff',
              background: 'rgba(5,5,16,0.55)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              padding: central ? '3px 10px' : '2px 8px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.08)',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              userSelect: 'none',
              textShadow: '0 0 10px rgba(0,0,0,0.95), 0 2px 4px rgba(0,0,0,0.8)',
              transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1)',
              opacity: central ? CORE_BASELINE : SAT_BASELINE
            }}
          >
            {label}
          </div>
        </Html>
      )}
    </group>
  )
}

function PulseLine({ points, color, dim }) {
  const matRef = useRef()
  useFrame((state) => {
    if (matRef.current) {
      matRef.current.dashOffset = -state.clock.elapsedTime * 0.8
    }
  })
  return (
    <Line
      points={points}
      color={color}
      lineWidth={1.2}
      dashed
      dashSize={0.25}
      gapSize={0.12}
      transparent
      opacity={dim ? 0.15 : 0.6}
      ref={(r) => {
        if (r) matRef.current = r.material
      }}
    />
  )
}

export default function Cluster({ cluster, focused, anyFocused, onSelect }) {
  const dim = anyFocused && !focused
  const groupRef = useRef()
  const [clusterHovered, setClusterHovered] = useState(false)

  useFrame((_, dt) => {
    if (groupRef.current) groupRef.current.rotation.y += dt * (focused ? 0.02 : 0.05)
  })

  const lines = useMemo(
    () =>
      cluster.satellites.map((s, i) => ({
        key: i,
        points: [[0, 0, 0], s.offset]
      })),
    [cluster]
  )

  const satelliteActive = clusterHovered || focused

  return (
    <group
      position={cluster.position}
      ref={groupRef}
      onPointerOver={() => setClusterHovered(true)}
      onPointerOut={() => setClusterHovered(false)}
    >
      <Node
        position={[0, 0, 0]}
        color={cluster.color}
        size={cluster.central.size}
        label={cluster.central.label}
        dim={dim}
        pulseSpeed={2}
        onClick={() => onSelect(cluster.id)}
        central
      />
      {lines.map((l) => (
        <PulseLine key={l.key} points={l.points} color={cluster.color} dim={dim} />
      ))}
      {cluster.satellites.map((s, i) => (
        <Node
          key={i}
          position={s.offset}
          color={cluster.color}
          size={0.28}
          label={s.label}
          dim={dim}
          pulseSpeed={1.2 + i * 0.2}
          onClick={() => onSelect(cluster.id)}
          floatSeed={i * 1.3}
          active={satelliteActive}
        />
      ))}
      {cluster.orbitSkills?.length > 0 && (
        <SkillOrbit
          skills={cluster.orbitSkills}
          color={cluster.color}
          dim={dim}
          radius={3.2}
          speed={focused ? 0.08 : 0.15}
          active={satelliteActive}
        />
      )}
      <Corona color={cluster.color} dim={dim} pulseSpeed={1.5} />
      <mesh>
        <sphereGeometry args={[2.6, 32, 32]} />
        <meshBasicMaterial
          color={cluster.color}
          transparent
          opacity={dim ? 0.015 : 0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
