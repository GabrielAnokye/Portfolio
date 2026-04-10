import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Procedural warp-speed particle tunnel that activates during camera transitions.
// Renders streaked particles flying past the camera.
export default function WarpTunnel({ active }) {
  const count = 400
  const ref = useRef()
  const { camera } = useThree()

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 8
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8
      pos[i * 3 + 2] = (Math.random() - 0.5) * 30
      vel[i * 3] = 0
      vel[i * 3 + 1] = 0
      vel[i * 3 + 2] = -(Math.random() * 0.8 + 0.3)
    }
    return { positions: pos, velocities: vel }
  }, [])

  useFrame((state, dt) => {
    if (!ref.current) return
    const mat = ref.current.material
    // Fade in/out
    const targetOpacity = active ? 0.9 : 0
    mat.opacity += (targetOpacity - mat.opacity) * (active ? 0.12 : 0.06)

    if (mat.opacity < 0.01) return

    // Follow camera
    ref.current.position.copy(camera.position)
    ref.current.quaternion.copy(camera.quaternion)

    const posAttr = ref.current.geometry.attributes.position
    const arr = posAttr.array
    const speed = active ? 2.5 : 0.5

    for (let i = 0; i < count; i++) {
      arr[i * 3 + 2] += velocities[i * 3 + 2] * speed * dt * 60
      // reset particle when it passes behind camera
      if (arr[i * 3 + 2] < -15) {
        arr[i * 3] = (Math.random() - 0.5) * 8
        arr[i * 3 + 1] = (Math.random() - 0.5) * 8
        arr[i * 3 + 2] = 15
      }
    }
    posAttr.needsUpdate = true
  })

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color="#7ad0ff"
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
