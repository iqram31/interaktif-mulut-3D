import {NodeIO, getBounds} from '@gltf-transform/core'
import { strict as assert } from 'node:assert'
import { Matrix4, Vector3 } from 'three'
import { stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const io = new NodeIO()
const path = fileURLToPath(new URL('../public/models/', import.meta.url))
const teeth = [1,2,3,4].flatMap(q => Array.from({length:8},(_, i) => 'Tooth_'+q+(i+1)))
const upper = ['Gum_Upper','Palate','Uvula','Lip_Upper',...teeth.slice(0,16)]
const lower = ['Gum_Lower','Tongue','FloorOfMouth','Lip_Lower',...teeth.slice(16)]
const section = ['Enamel','Dentin','Pulp','Cementum','PeriodontalLigament','Gingiva','AlveolarBone','NervesVessels']
const sorted = nodes => nodes.map(n => n.getName()).sort()
const fmt = a => a.map(x => x.toFixed(3)).join(' ')
function triangles(node) {
  return node.getMesh()?.listPrimitives().reduce((v, p) => v+p.getIndices().getCount()/3,0)
    ?? node.listChildren().reduce((v, c) => v+triangles(c),0)
}

// Join coincident material/seam vertices for the topology test only.
// The exported normals remain split at the saw cut.
function closed(node, cut = false) {
  const points = new Map(), edges = new Map()
  let faceArea = 0
  for (const p of node.getMesh().listPrimitives()) {
    const pos = p.getAttribute('POSITION').getArray()
    const ids = p.getIndices().getArray()
    const shared = []
    for (let i = 0;i<pos.length;i+=3) {
      const key = [pos[i], pos[i+1], pos[i+2]].join(',')
      if (!points.has(key)) points.set(key, points.size)
      shared.push(points.get(key))
    }
    for (let i = 0;i<ids.length;i+=3) {
      const a = ids[i]*3, b = ids[i+1]*3, c = ids[i+2]*3
      if (cut&&pos[a+2]===0&&pos[b+2]===0&&pos[c+2]===0) {
        const area = (pos[b]-pos[a])*(pos[c+1]-pos[a+1])-(pos[b+1]-pos[a+1])*(pos[c]-pos[a])
        assert(area>0, node.getName()+' inverted cap '+area)
        faceArea+=area/2
      }
      for (let j = 0;j<3;j++) {
        const u = shared[ids[i+j]], v = shared[ids[i+(j+1)%3]]
        assert.notEqual(u, v)
        const edge = Math.min(u, v)+':'+Math.max(u, v)
        edges.set(edge,(edges.get(edge)??0)+(u<v?1 : 4))
      }
    }
  }
  for (const hits of edges.values()) assert.equal(hits,5, node.getName()+' unpaired edge')
  if (cut) assert(faceArea>.01, node.getName()+' missing cap')
}

async function inspect(name, required, limit) {
  const file = path+name+'.glb', root = (await io.read(file)).getRoot()
  const nodes = root.listNodes(), byName = Object.fromEntries(nodes.map(n => [n.getName(), n]))
  console.log('\n'+name+'   triangles   world min [cm]             world max [cm]')
  for (const n of nodes) {
    const {min, max}=getBounds(n)
    console.log(n.getName().padEnd(20), String(triangles(n)).padStart(6),' ', fmt(min),'  to  ', fmt(max))
    assert([...min,...max].every(Number.isFinite))
    if (teeth.includes(n.getName())) {
      closed(n)
      const height = max[1]-min[1]
      assert(height>=1.88&&height<=2.71, n.getName()+' length '+height)
    }
    if (name==='tooth-section') {
      const cut = n.getName()!=='NervesVessels'
      closed(n, cut)
      if (cut) assert.equal(max[2],0)
    }
    if (!['UpperJaw','LowerJaw'].includes(n.getName())) assert(n.getMesh(), n.getName())
    for (const p of n.getMesh()?.listPrimitives()??[]) {
      assert(p.getMaterial().getName().startsWith('Mat_'))
      assert.equal(p.getMaterial().getMetallicFactor(),0)
      const normals = p.getAttribute('NORMAL')
      assert.equal(normals.getCount(), p.getAttribute('POSITION').getCount())
      const a = normals.getArray()
      for (let j = 0;j<a.length;j+=3) assert(Math.abs(Math.hypot(a[j], a[j+1], a[j+2])-1)<.001, n.getName()+' normal '+j/3)
    }
  }
  assert.deepEqual(sorted(nodes), required.toSorted())
  const scene = root.getDefaultScene()
  const total = scene.listChildren().reduce((v, n) => v+triangles(n),0)
  const size = (await stat(file)).size
  console.log(name, total,'triangles,', size,'bytes')
  assert(total<=limit)
  if (name==='mouth') {
    assert.deepEqual(sorted(scene.listChildren()),['LowerJaw','Throat','UpperJaw'])
    assert.deepEqual(sorted(byName.UpperJaw.listChildren()), upper.toSorted())
    assert.deepEqual(sorted(byName.LowerJaw.listChildren()), lower.toSorted())
    assert.deepEqual(byName.UpperJaw.getTranslation(),[0,0,0])
    assert.deepEqual(byName.LowerJaw.getTranslation(),[0,1.6,-6])
  } else {
    assert.deepEqual(sorted(scene.listChildren()), section.toSorted())
    const {min, max}=getBounds(scene)
    assert(max[1]-min[1]>2.8&&max[1]-min[1]<3.2)
    assert.deepEqual(byName.NervesVessels.getMesh().listPrimitives().map(p => p.getMaterial().getName()),
      ['Mat_Nerve','Mat_Artery','Mat_Vein'])
  }
  return byName
}

function crown(node) {
  const prims = node.getMesh().listPrimitives()
  assert.deepEqual(prims.map(p => p.getMaterial().getName()),['Mat_Enamel','Mat_Root'])
  const matrix = new Matrix4().fromArray(node.getWorldMatrix())
  const a = prims[0].getAttribute('POSITION').getArray()
  const points = []
  for (let i = 0;i<a.length;i+=3) points.push(new Vector3().fromArray(a, i).applyMatrix4(matrix))
  return {points, indices:prims[0].getIndices().getArray(), center:new Vector3().setFromMatrixPosition(matrix)}
}

// Rasterize exact projected triangles at 0.08 mm pitch. Compare the two
// facing envelopes only where both surfaces cover the same sample.
function gaps(A, B, axis) {
  const u = new Vector3(0,0,1)
  if (Math.abs(axis.z)>.8) u.set(1,0,0)
  u.cross(axis).normalize()
  const v = new Vector3().crossVectors(axis, u)
  const front = new Map(), pitch = 125
  let gap = Infinity
  for (const [index,{points, indices}] of [A, B].entries()) {
    const xy = points.map(p => [p.dot(u)*pitch, p.dot(v)*pitch, p.dot(axis)])
    for (let j = 0;j<indices.length;j+=3) {
      const a = xy[indices[j]], b = xy[indices[j+1]], c = xy[indices[j+2]]
      const dx = b[0]-a[0], dy = b[1]-a[1], ex = c[0]-a[0], ey = c[1]-a[1], det = dx*ey-dy*ex
      if (Math.abs(det)<1e-9) continue
      const x1 = Math.max(a[0], b[0], c[0]), y1 = Math.max(a[1], b[1], c[1])
      for (let x = Math.ceil(Math.min(a[0], b[0], c[0]));x<=x1;x++)
        for (let y = Math.ceil(Math.min(a[1], b[1], c[1]));y<=y1;y++) {
          const s = ((x-a[0])*ey-(y-a[1])*ex)/det, t = ((y-a[1])*dx-(x-a[0])*dy)/det
          if (s<0||t<0||s+t>1) continue
          const z = a[2]+s*(b[2]-a[2])+t*(c[2]-a[2]), key = x*4096+y
          if (!index) front.set(key, Math.max(z, front.get(key)??-Infinity))
          else if (front.has(key)) gap = Math.min(gap, z-front.get(key))
        }
    }
  }
  return gap
}
function bite(nodes) {
  const all = teeth.map(n => crown(nodes[n]))
  const top = all.slice(0,16), bottom = all.slice(16)
  const lengths = all.map(t => Math.max(...t.points.map(p => Math.abs(p.y-t.center.y))))
  console.log('Crown heights from neck [cm]', fmt(lengths))
  assert(lengths.every(h => h>.68&&h<1.1))
  const ranges = []
  for (const row of [top, bottom]) {
    const pts = row.flatMap(t => t.points)
    const span = axis => Math.max(...pts.map(p => p[axis]))-Math.min(...pts.map(p => p[axis]))
    const line = [...row.slice(0,8).reverse(),...row.slice(8)]
    const contacts = line.slice(1).map((b, i) => {
      const a = line[i], axis = b.center.clone().sub(a.center).setY(0).normalize()
      return gaps(a, b, axis)
    })
    console.log('Arch width/depth', fmt([span('x'), span('z')]),'cm, adjacent crown gaps', fmt(contacts))
    assert(span('x')>=5&&span('x')<=6)
    assert(span('z')>=4.5&&span('z')<=5.05)
    ranges.push(...contacts)
  }
  const clearance = top.map(t => Math.min(...bottom.filter(b => Math.hypot(b.center.x-t.center.x, b.center.z-t.center.z)<1.36)
    .map(b => gaps(b, t, new Vector3(0,1,0)))))
  console.log('Vertical clearances by upper tooth [cm]', fmt(clearance))
  const closed = bottom[0].center, open = new Vector3(...nodes.Tooth_31.getTranslation())
    .applyAxisAngle(new Vector3(1,0,0),.5).add(new Vector3(...nodes.LowerJaw.getTranslation()))
  console.log('Lower central neck at 0 / +0.5 rad', fmt(closed.toArray()),'/', fmt(open.toArray()))
  assert(open.y<closed.y&&open.z<closed.z)
  assert(Math.min(...clearance)>-.03)
  assert(ranges.every(g => Math.abs(g)<.025))
}

bite(await inspect('mouth',['UpperJaw','LowerJaw','Throat',...upper,...lower],250000))

await inspect('tooth-section', section,120000)
