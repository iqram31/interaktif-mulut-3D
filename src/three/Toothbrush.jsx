import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28]
const LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]
const UP = new THREE.Vector3(0, 1, 0)
const BRISTLE = 0.8

// Sikat gigi prosedural. Sumbu lokal: bulu sikat ke +Y, gagang ke +Z.
function BrushMesh() {
  return (
    <group>
      <RoundedBox args={[0.9, 0.22, 2.1]} radius={0.1} smoothness={4} position={[0, -0.11, 0]}>
        <meshStandardMaterial color="#17b3a5" roughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.42, 0.2, 1.8]} radius={0.09} smoothness={4} position={[0, -0.12, 1.8]}>
        <meshStandardMaterial color="#17b3a5" roughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.62, 0.3, 7]} radius={0.14} smoothness={4} position={[0, -0.14, 6.0]}>
        <meshStandardMaterial color="#fbf8f2" roughness={0.35} />
      </RoundedBox>
      {[-0.27, 0, 0.27].map((x) =>
        [-0.78, -0.39, 0, 0.39, 0.78].map((z) => (
          <mesh key={`${x}${z}`} position={[x, BRISTLE / 2, z]}>
            <cylinderGeometry args={[0.115, 0.13, BRISTLE, 10]} />
            <meshStandardMaterial color={Math.abs(z) > 0.6 ? '#8fe0d7' : '#ffffff'} roughness={0.8} />
          </mesh>
        )),
      )}
    </group>
  )
}

const p = new THREE.Vector3()
const t = new THREE.Vector3()
const n = new THREE.Vector3()
const b = new THREE.Vector3()
const h = new THREE.Vector3()
const x = new THREE.Vector3()
const z = new THREE.Vector3()
const c = new THREE.Vector3()
const m4 = new THREE.Matrix4()
const box = new THREE.Box3()

// Menggerakkan sikat mengikuti lengkung gigi sesuai langkah yang dipilih.
export function Toothbrush({ mouth, anim }) {
  const ref = useRef()
  const curves = useMemo(
    () => ({
      upper: new THREE.CatmullRomCurve3(UPPER.map(() => new THREE.Vector3())),
      lower: new THREE.CatmullRomCurve3(LOWER.map(() => new THREE.Vector3())),
    }),
    [],
  )

  useFrame((state) => {
    const g = ref.current
    if (!g || !anim) return
    const time = state.clock.elapsedTime
    const scrub = Math.sin(time * 14)
    const sweep = 0.5 - 0.5 * Math.cos(time * 0.55) // 0..1 bolak-balik

    if (anim.side === 'tongue') {
      const tongue = mouth.nodes.Tongue
      if (!tongue) return
      box.setFromObject(tongue)
      const zBack = box.min.z + (box.max.z - box.min.z) * 0.3
      const zFront = box.max.z - 0.4
      p.set(0, box.max.y - 0.15, zFront + (zBack - zFront) * (0.5 + 0.5 * Math.cos(time * 1.6)))
      b.set(0, -1, 0)
      h.set(0, 0.35, 1)
    } else {
      const ids = anim.jaw === 'upper' ? UPPER : LOWER
      const curve = curves[anim.jaw]
      ids.forEach((fdi, i) => mouth.teeth[fdi]?.node.getWorldPosition(curve.points[i]))
      c.set(0, 0, 0)
      curve.points.forEach((q) => c.add(q))
      c.multiplyScalar(1 / curve.points.length)
      const gum = anim.jaw === 'upper' ? 1 : -1 // arah gusi pada sumbu Y

      let u
      if (anim.side === 'chew') u = sweep < 0.5 ? 0.03 + sweep * 2 * 0.24 : 0.73 + (sweep - 0.5) * 2 * 0.24
      else if (anim.side === 'front') u = 0.5 + 0.05 * Math.sin(time * 0.7)
      else u = 0.04 + sweep * 0.92
      if (anim.side !== 'front') u = THREE.MathUtils.clamp(u + scrub * 0.008, 0, 1)

      curve.getPoint(u, p)
      curve.getTangent(u, t)
      t.y = 0
      t.normalize()
      n.crossVectors(t, UP)
      if (n.dot(x.subVectors(p, c)) < 0) n.negate()
      const tFront = t.z >= 0 ? t : t.negate()

      if (anim.side === 'outer') {
        p.addScaledVector(n, 0.42).addScaledVector(UP, -gum * 0.3)
        b.copy(n).negate().addScaledVector(UP, gum * 0.7)
        h.copy(tFront).addScaledVector(n, 0.45)
      } else if (anim.side === 'inner') {
        p.addScaledVector(n, -0.42).addScaledVector(UP, -gum * 0.3)
        b.copy(n).addScaledVector(UP, gum * 0.7)
        h.set(0, -gum * 0.55, 1)
      } else if (anim.side === 'front') {
        p.addScaledVector(n, -0.4).addScaledVector(UP, -gum * (0.45 + 0.22 * scrub))
        b.copy(n)
        h.set(0, -gum * 1, 0.25)
      } else {
        p.addScaledVector(UP, -gum * 0.78)
        b.copy(UP).multiplyScalar(gum)
        h.copy(tFront).addScaledVector(UP, -gum * 0.2)
      }
    }

    b.normalize()
    z.copy(h).addScaledVector(b, -h.dot(b)).normalize()
    x.crossVectors(b, z)
    m4.makeBasis(x, b, z)
    g.quaternion.setFromRotationMatrix(m4)
    g.position.copy(p).addScaledVector(b, -BRISTLE)
  })

  if (!anim) return null
  return (
    <group ref={ref}>
      <BrushMesh />
    </group>
  )
}
