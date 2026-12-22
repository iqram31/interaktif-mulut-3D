import { useEffect, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { TEETH, TOOTH_TYPES, fdiFromNode } from '../data/teeth.js'
import { PARTS, PART_BY_NODE } from '../data/parts.js'
import { HOVER_COLOR, JAW_MAX, JAW_SIGN, MOUTH_URL, SELECT_COLOR } from './config.js'

useGLTF.preload(MOUTH_URL)

const meshesOf = (node) => {
  const list = []
  node.traverse((o) => o.isMesh && list.push(o))
  return list
}

// Memuat mouth.glb dan menyiapkan salinan dengan material tersendiri per mesh,
// agar tiap gigi bisa diwarnai/disorot secara terpisah.
export function useMouth() {
  const { scene } = useGLTF(MOUTH_URL)
  return useMemo(() => {
    const root = scene.clone(true)
    const nodes = {}
    root.traverse((o) => {
      if (o.name && !nodes[o.name]) nodes[o.name] = o
      if (o.isMesh) {
        o.material = o.material.clone()
        o.userData.base = o.material.color.clone()
        o.userData.isCrown = o.material.name === 'Mat_Enamel'
      }
    })
    root.updateMatrixWorld(true)
    const teeth = {}
    const box = new THREE.Box3()
    for (const fdi of Object.keys(TEETH)) {
      const node = nodes[`Tooth_${fdi}`]
      if (!node) continue
      node.userData.basePos = node.position.clone()
      teeth[fdi] = { node, meshes: meshesOf(node) }
      box.expandByObject(node)
    }
    const parts = {}
    for (const [key, part] of Object.entries(PARTS)) {
      const list = part.nodes.map((n) => nodes[n]).filter(Boolean)
      parts[key] = { nodes: list, meshes: list.flatMap(meshesOf) }
    }
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    return { root, nodes, teeth, parts, center, size }
  }, [scene])
}

const resolveKey = (obj) => {
  for (let o = obj; o; o = o.parent) {
    const fdi = fdiFromNode(o.name)
    if (fdi) return `tooth:${fdi}`
    if (PART_BY_NODE[o.name]) return `part:${PART_BY_NODE[o.name]}`
  }
  return null
}
const isShown = (obj) => {
  for (let o = obj; o; o = o.parent) if (!o.visible) return false
  return true
}
const pick = (e) => {
  for (const hit of e.intersections) {
    if (isShown(hit.object)) return resolveKey(hit.object)
  }
  return null
}

const tmpColor = new THREE.Color()
const GREY = new THREE.Color('#d9d4cd')

export function MouthModel({
  mouth,
  open = 0, // 0..1 bukaan rahang
  hidden, // Set kunci bagian yang disembunyikan
  hideJaw = null, // 'upper' | 'lower'
  selected = null, // 'tooth:11' | 'part:gum'
  colorByType = false,
  focusType = null,
  pulseFdi = null, // gigi yang berkedip (kuis)
  lift = true,
  interactive = true,
  onSelect,
}) {
  const [hovered, setHovered] = useState(null)

  useEffect(() => () => void (document.body.style.cursor = ''), [])

  // Visibilitas bagian.
  useEffect(() => {
    for (const [key, part] of Object.entries(mouth.parts)) {
      for (const n of part.nodes) n.visible = !hidden?.has(key)
    }
    if (mouth.nodes.UpperJaw) mouth.nodes.UpperJaw.visible = hideJaw !== 'upper'
    if (mouth.nodes.LowerJaw) mouth.nodes.LowerJaw.visible = hideJaw !== 'lower'
    if (mouth.nodes.Throat && hideJaw) mouth.nodes.Throat.visible = false
  }, [mouth, hidden, hideJaw])

  // Warna dan sorotan.
  useEffect(() => {
    for (const [fdi, { meshes }] of Object.entries(mouth.teeth)) {
      const info = TEETH[fdi]
      const key = `tooth:${fdi}`
      const isSel = selected === key
      const isHov = hovered === key
      const dim = focusType && info.type !== focusType
      const tint = colorByType || (focusType && !dim)
      for (const m of meshes) {
        const mat = m.material
        mat.color.copy(m.userData.base)
        if (tint && m.userData.isCrown) mat.color.lerp(tmpColor.set(TOOTH_TYPES[info.type].color), 0.72)
        if (dim) mat.color.lerp(GREY, 0.6)
        mat.transparent = !!dim
        mat.opacity = dim ? 0.28 : 1
        mat.depthWrite = !dim
        mat.emissive.set(isSel ? SELECT_COLOR : isHov ? HOVER_COLOR : '#000000')
        mat.emissiveIntensity = isSel ? 0.55 : isHov ? 0.3 : 0
      }
    }
    for (const [k, part] of Object.entries(mouth.parts)) {
      const key = `part:${k}`
      const isSel = selected === key
      const isHov = hovered === key
      for (const m of part.meshes) {
        m.material.emissive.set(isSel ? SELECT_COLOR : isHov ? HOVER_COLOR : '#000000')
        m.material.emissiveIntensity = isSel ? 0.4 : isHov ? 0.18 : 0
      }
    }
  }, [mouth, selected, hovered, colorByType, focusType])

  useFrame((state, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 7)
    const jaw = mouth.nodes.LowerJaw
    if (jaw) jaw.rotation.x += (JAW_SIGN * JAW_MAX * open - jaw.rotation.x) * k

    // Gigi terpilih sedikit terangkat dari soketnya agar akarnya terlihat.
    for (const [fdi, { node }] of Object.entries(mouth.teeth)) {
      const base = node.userData.basePos
      const active = lift && selected === `tooth:${fdi}`
      const dir = TEETH[fdi].rahang === 'upper' ? -1 : 1
      const goal = base.y + (active ? dir * 0.55 * open : 0)
      node.position.y += (goal - node.position.y) * k
    }

    if (pulseFdi && mouth.teeth[pulseFdi]) {
      const s = 0.65 + 0.3 * Math.sin(state.clock.elapsedTime * 5)
      for (const m of mouth.teeth[pulseFdi].meshes) {
        m.material.emissive.set('#ff9d1f')
        m.material.emissiveIntensity = s
      }
    }
  })

  // Saat gigi berkedip berganti, pulihkan sorotan gigi sebelumnya.
  useEffect(() => {
    return () => {
      if (pulseFdi && mouth.teeth[pulseFdi]) {
        for (const m of mouth.teeth[pulseFdi].meshes) m.material.emissiveIntensity = 0
      }
    }
  }, [mouth, pulseFdi])

  const handlers = interactive
    ? {
        onPointerMove: (e) => {
          e.stopPropagation()
          const key = pick(e)
          if (key !== hovered) setHovered(key)
          document.body.style.cursor = key ? 'pointer' : ''
        },
        onPointerOut: () => {
          setHovered(null)
          document.body.style.cursor = ''
        },
        onClick: (e) => {
          e.stopPropagation()
          if (e.delta > 5) return
          onSelect?.(pick(e))
        },
      }
    : {}

  return <primitive object={mouth.root} {...handlers} />
}
