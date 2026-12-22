import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, useProgress } from '@react-three/drei'
import * as THREE from 'three'

// Indikator pemuatan sebagai elemen DOM biasa di atas kanvas.
function Loading() {
  const { active, progress } = useProgress()
  if (!active) return null
  return <div className="loading3d">Memuat model 3D… {Math.round(progress)}%</div>
}

// Kanvas 3D bersama: pencahayaan studio tanpa aset eksternal.
export function Stage({ children }) {
  return (
    <>
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 2, 22], fov: 32, near: 0.1, far: 300 }}
      gl={{ antialias: true, localClippingEnabled: true }}
    >
      <hemisphereLight args={['#ffffff', '#b9a79a', 0.55]} />
      <directionalLight position={[6, 10, 12]} intensity={1.6} />
      <directionalLight position={[-8, -4, 6]} intensity={0.5} color="#ffe9dc" />
      <directionalLight position={[0, 4, -10]} intensity={0.35} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} position={[0, 8, 6]} scale={[12, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-9, 1, 4]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[9, 1, 4]} rotation-y={-Math.PI / 2} scale={[8, 5, 1]} />
        <Lightformer form="rect" intensity={0.6} position={[0, -6, 2]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} color="#ffd9cc" />
      </Environment>
      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
    <Loading />
    </>
  )
}

// Kamera orbit yang bergeser halus ke sudut pandang baru, lalu menyerahkan kendali ke pengguna.
export function CameraRig({ position, target, minDistance = 4, maxDistance = 45, autoRotate = false }) {
  const controls = useRef()
  const camera = useThree((s) => s.camera)
  const moving = useRef(true)
  const pKey = position.join(',')
  const tKey = target.join(',')
  const goal = useMemo(
    () => ({ p: new THREE.Vector3(...pKey.split(',').map(Number)), t: new THREE.Vector3(...tKey.split(',').map(Number)) }),
    [pKey, tKey],
  )
  useEffect(() => {
    moving.current = true
  }, [goal])
  useFrame((_, dt) => {
    const c = controls.current
    if (!c || !moving.current) return
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 5)
    // Geser mengitari target (bukan garis lurus) agar kamera tidak menembus model.
    const from = camera.position.clone().sub(c.target)
    const to = goal.p.clone().sub(goal.t)
    const radius = from.length() + (to.length() - from.length()) * k
    const dir = from.normalize().lerp(to.clone().normalize(), k)
    if (dir.lengthSq() < 1e-4) dir.set(1, 0, 0)
    c.target.lerp(goal.t, k)
    camera.position.copy(c.target).addScaledVector(dir.normalize(), radius)
    c.update()
    if (camera.position.distanceTo(goal.p) < 0.03) moving.current = false
  })
  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      enableDamping
      dampingFactor={0.12}
      minDistance={minDistance}
      maxDistance={maxDistance}
      autoRotate={autoRotate}
      autoRotateSpeed={0.8}
      onStart={() => {
        moving.current = false
      }}
    />
  )
}
