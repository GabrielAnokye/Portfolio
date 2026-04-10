import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'

// Cinematic camera: GSAP-driven with onWarp callback for tunnel effect.
export default function CameraRig({ focusId, clusters, learningPos, onWarpStart, onWarpEnd }) {
  const { camera, controls } = useThree()

  useEffect(() => {
    if (!controls) return
    let toPos, toTarget

    if (focusId === 'learning') {
      const [x, y, z] = learningPos
      toPos = { x: x * 0.6, y: y + 1.2, z: z + 6 }
      toTarget = { x, y, z }
    } else if (focusId) {
      const c = clusters.find((x) => x.id === focusId)
      if (!c) return
      const [x, y, z] = c.position
      toPos = { x: x * 0.65, y: y + 1.4, z: z + 6.5 }
      toTarget = { x, y, z }
    } else {
      toPos = { x: 0, y: 0.5, z: 18 }
      toTarget = { x: 0, y: -0.5, z: 0 }
    }

    controls.enabled = false
    onWarpStart?.()

    gsap.to(camera.position, {
      ...toPos,
      duration: 1.8,
      ease: 'power3.inOut',
      onUpdate: () => controls.update()
    })
    gsap.to(controls.target, {
      ...toTarget,
      duration: 1.8,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
      onComplete: () => {
        controls.enabled = true
        controls.update()
        onWarpEnd?.()
      }
    })
  }, [focusId, clusters, learningPos, camera, controls, onWarpStart, onWarpEnd])

  return null
}
