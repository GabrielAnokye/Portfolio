import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { OrbitControls } from '@react-three/drei'
import Particles from './Particles.jsx'
import Cluster from './Cluster.jsx'
import GithubCluster from './GithubCluster.jsx'
import LearningCluster from './LearningCluster.jsx'
import CameraRig from './CameraRig.jsx'
import InterClusterLinks from './InterClusterLinks.jsx'
import WarpTunnel from './WarpTunnel.jsx'

export default function Scene({
  clusters,
  learning,
  focusId,
  onSelect,
  warping,
  onWarpStart,
  onWarpEnd
}) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 18], fov: 55 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
    >
      <color attach="background" args={['#050510']} />
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1.2} />

      <Particles />
      <InterClusterLinks clusters={clusters} focusId={focusId} />
      <WarpTunnel active={warping} />

      {clusters.map((c) =>
        c.type === 'github' ? (
          <GithubCluster
            key={c.id}
            cluster={c}
            focused={focusId === c.id}
            anyFocused={!!focusId}
            onSelect={onSelect}
          />
        ) : (
          <Cluster
            key={c.id}
            cluster={c}
            focused={focusId === c.id}
            anyFocused={!!focusId}
            onSelect={onSelect}
          />
        )
      )}

      <LearningCluster
        data={learning}
        focused={focusId === 'learning'}
        anyFocused={!!focusId}
        onSelect={onSelect}
      />

      <CameraRig
        focusId={focusId}
        clusters={clusters}
        learningPos={learning.position}
        onWarpStart={onWarpStart}
        onWarpEnd={onWarpEnd}
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate={!focusId}
        autoRotateSpeed={0.35}
        minDistance={6}
        maxDistance={32}
      />

      <EffectComposer>
        <Bloom
          intensity={focusId ? 1.8 : 1.1}
          luminanceThreshold={0.12}
          luminanceSmoothing={0.4}
          mipmapBlur
        />
      </EffectComposer>
    </Canvas>
  )
}
