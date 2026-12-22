import { useEffect, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { SECTION_LAYERS, LAYER_BY_NODE } from '../data/layers.js'
import { HOVER_COLOR, SECTION_URL, SELECT_COLOR } from './config.js'

useGLTF.preload(SECTION_URL)

export function useSection() {
  const { scene } = useGLTF(SECTION_URL)
  return useMemo(() => {
    const root = scene.clone(true)
    root.updateMatrixWorld(true)
    const layers = {}
    root.traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone()
        o.userData.base = o.material.color.clone()
      }
    })
    for (const l of SECTION_LAYERS) {
      const node = root.getObjectByName(l.node)
      if (!node) continue
      const meshes = []
      node.traverse((o) => o.isMesh && meshes.push(o))
      node.userData.basePos = node.position.clone()
      layers[l.node] = { node, meshes, box: new THREE.Box3().setFromObject(node) }
    }
    return { root, layers }
  }, [scene])
}

const layerOf = (obj) => {
  for (let o = obj; o; o = o.parent) if (LAYER_BY_NODE[o.name]) return o.name
  return null
}

// Setengah bola yang rata di bidang potong (z = 0), untuk lubang, abses, dan karang gigi.
function HalfBlob({ position, radius, scale = [1, 1, 1], color, roughness = 0.9 }) {
  return (
    <group position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[radius, 36, 24, Math.PI, Math.PI]} />
        <meshStandardMaterial color={color} roughness={roughness} />
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <circleGeometry args={[radius, 36]} />
        <meshStandardMaterial color={color} roughness={roughness} />
      </mesh>
    </group>
  )
}

const DECAY = [
  null,
  { r: 0.05, color: '#fbfaf5', sink: 0.6 },
  { r: 0.08, color: '#6b4a2b', sink: 0.6 },
  { r: 0.19, color: '#4a3220', sink: 0.85 },
  { r: 0.3, color: '#3a2618', sink: 0.87 },
]

export function SectionModel({ section, selected = null, explode = 0, effect = null, interactive = true, onSelect }) {
  const [hovered, setHovered] = useState(null)
  const fx = effect || {}
  const recession = fx.recession || 0

  useEffect(() => () => void (document.body.style.cursor = ''), [])

  const clip = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), [])

  useEffect(() => {
    for (const [name, { meshes }] of Object.entries(section.layers)) {
      const isSel = selected === name
      const isHov = hovered === name
      const dim = selected && !isSel && explode < 0.05
      for (const m of meshes) {
        const mat = m.material
        mat.color.copy(m.userData.base)
        if (name === 'Gingiva' && fx.gumInflamed) mat.color.set('#cf2f3b')
        if (name === 'Pulp' && fx.pulpInflamed) mat.color.set('#a3121f')
        if (dim) mat.color.lerp(new THREE.Color('#efeae3'), 0.55)
        mat.emissive.set(isSel ? SELECT_COLOR : isHov ? HOVER_COLOR : '#000000')
        mat.emissiveIntensity = isSel ? 0.45 : isHov ? 0.25 : 0
        mat.clippingPlanes = name === 'PeriodontalLigament' && recession > 0 ? [clip] : null
        mat.needsUpdate = true
      }
    }
  }, [section, selected, hovered, explode, fx.gumInflamed, fx.pulpInflamed, recession, clip])

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 7)
    for (const l of SECTION_LAYERS) {
      const entry = section.layers[l.node]
      if (!entry) continue
      const { node } = entry
      const base = node.userData.basePos
      let gy = base.y + l.explode[1] * explode
      if (l.node === 'Gingiva' || l.node === 'AlveolarBone') gy -= 0.4 * recession
      node.position.x += (base.x + l.explode[0] * explode - node.position.x) * k
      node.position.y += (gy - node.position.y) * k
      node.position.z += (base.z + l.explode[2] * explode - node.position.z) * k
      if (l.node === 'Gingiva') {
        const s = fx.gumInflamed ? 1.05 : 1
        node.scale.x += (s - node.scale.x) * k
        node.scale.z += (s - node.scale.z) * k
      }
    }
    const bone = section.layers.AlveolarBone
    if (bone) clip.constant = bone.box.max.y - 0.4 * recession
  })

  const { Enamel, Gingiva, NervesVessels, Dentin } = section.layers
  const decay = DECAY[fx.decay || 0]
  const blobs = []
  if (Enamel && decay) {
    const cx = (Enamel.box.min.x + Enamel.box.max.x) / 2
    // Lubang bermula di alur tengah permukaan kunyah, sedikit di bawah puncak tonjol.
    const top = Enamel.box.max.y - 0.2
    blobs.push(<HalfBlob key="decay" position={[cx, top - decay.r * decay.sink, 0.002]} radius={decay.r} color={decay.color} />)
  }
  if (fx.abscess && (NervesVessels || Dentin)) {
    const b = (NervesVessels || Dentin).box
    blobs.push(<HalfBlob key="abs" position={[b.min.x + 0.12, b.min.y - 0.05, 0.002]} radius={0.3} color="#d8b548" roughness={0.6} />)
  }
  if (fx.plaque && Enamel && Gingiva) {
    const y = Gingiva.box.max.y + 0.06 - 0.4 * recession
    blobs.push(
      <HalfBlob key="pl1" position={[Enamel.box.min.x + 0.09, y, 0.002]} radius={0.075} scale={[0.6, 1.5, 1]} color="#d6bf63" />,
      <HalfBlob key="pl2" position={[Enamel.box.max.x - 0.09, y, 0.002]} radius={0.075} scale={[0.6, 1.5, 1]} color="#d6bf63" />,
    )
  }

  const handlers = interactive
    ? {
        onPointerMove: (e) => {
          e.stopPropagation()
          const name = layerOf(e.object)
          if (name !== hovered) setHovered(name)
          document.body.style.cursor = name ? 'pointer' : ''
        },
        onPointerOut: () => {
          setHovered(null)
          document.body.style.cursor = ''
        },
        onClick: (e) => {
          e.stopPropagation()
          if (e.delta > 5) return
          onSelect?.(layerOf(e.object))
        },
      }
    : {}

  return (
    <group>
      <primitive object={section.root} {...handlers} />
      {explode < 0.05 && blobs}
    </group>
  )
}
