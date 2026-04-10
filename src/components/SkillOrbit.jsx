import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

const _v3 = new THREE.Vector3()

// Faint baseline: always ghosted, bloom on cluster hover
const BASELINE = 0.22
const ACTIVE_OP = 0.65
const DIM_OP = 0.08
const DEPTH_FLOOR = 0.15
const LERP = 0.055

function FadingText({ position, label, color, dim, active }) {
  const ref = useRef()
  const { camera } = useThree()

  useFrame(() => {
    if (!ref.current) return
    ref.current.getWorldPosition(_v3)
    const dist = camera.position.distanceTo(_v3)
    const df = THREE.MathUtils.clamp(1 - (dist - 5) / 22, DEPTH_FLOOR, 1)

    const raw = active ? ACTIVE_OP : BASELINE
    const targetOp = dim ? DIM_OP : raw * Math.max(df, BASELINE)
    const cur = ref.current.fillOpacity
    ref.current.fillOpacity = cur + (targetOp - cur) * LERP

    // Slight size bloom when active
    const targetSize = active ? 0.21 : 0.18
    const curSize = ref.current.fontSize
    ref.current.fontSize = curSize + (targetSize - curSize) * LERP
  })

  return (
    <Text
      ref={ref}
      position={position}
      fontSize={0.18}
      color={color}
      anchorX="center"
      anchorY="middle"
      fillOpacity={BASELINE}
      outlineWidth={0}
    >
      {label}
    </Text>
  )
}

export default function SkillOrbit({ skills, color, dim, radius = 3.2, speed = 0.15, active = false }) {
  const groupRef = useRef()

  const items = useMemo(
    () =>
      skills.map((s, i) => {
        const angle = (i / skills.length) * Math.PI * 2
        const yOff = Math.sin(i * 2.7) * 0.5
        return { label: s, angle, yOff, i }
      }),
    [skills]
  )

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * speed
    }
  })

  return (
    <group ref={groupRef}>
      {items.map((it) => (
        <FadingText
          key={it.label}
          position={[
            Math.cos(it.angle) * radius,
            it.yOff,
            Math.sin(it.angle) * radius
          ]}
          label={it.label}
          color={color}
          dim={dim}
          active={active}
        />
      ))}
    </group>
  )
}
