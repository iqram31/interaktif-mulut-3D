// Dimensions are centimetres. All calculations precede float32 quantization.
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
import { Document, NodeIO } from '@gltf-transform/core'
import { BufferGeometry, Float32BufferAttribute, Color, Vector3, ShapeUtils, Vector2,
  CatmullRomCurve3, TubeGeometry } from 'three'

const dir = fileURLToPath(new URL('../public/models/', import.meta.url))
const io = new NodeIO()
const { sin, cos, PI, sqrt, exp, abs, pow, sign, min, max, hypot } = Math
const tau = 2 * PI
const mix = (a, b, t) => a + (b-a)*t
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
const bell = x => exp(-x*x)
const clamp = t => min(1, max(0, t))
const ease = t => clamp(t)**2 * (3-2*clamp(t))
const seq = (n, f) => Array.from({length:n},(_, i) => f(i))
const spow = (x, p) => sign(x)*pow(abs(x), p)
const origin = [0,0,0]
const hinge = [0,1.6,-6]
const minus = (p, q) => p.map((v, i) => v-q[i])
const materials = {
  Enamel:['fff6df',.25], Root:['e5bd82',.6], Gum:['e47980',.5],
  Palate:['d87876',.55], Tongue:['d65365',.55], Lip:['bd4858',.44],
  Throat:['681e32',.72], Floor:['a24455',.63],
  Dentin:['f4cd74',.52], Pulp:['e95869',.44], Cementum:['c9905e',.6],
  PDL:['e9b6df',.55], Bone:['e8d4b0',.78], Nerve:['ffdc42',.45],
  Artery:['c4102a',.42], Vein:['315cbd',.42]
}

// A patch can be a row of points, a cyclic ring, or a single pole.
// Adjacent patches share indices where smooth normals are wanted.
class Surface {
  p = []
  f = []
  vertex(p) { this.p.push(...p); return this.p.length/3-1 }
  ring(points) { return points.map(p => this.vertex(p)) }
  strip(a, b, loop = true, reverse = false) {
    const n = max(a.length, b.length)
    for (let i = 0;i<n-(loop?0 : 1);i++) {
      const j = (i+1)%n
      const u = a[i%a.length], v = a[j%a.length], w = b[i%b.length], z = b[j%b.length]
      if (u!==v) this.f.push(...(reverse?[u, w, v]:[u, v, w]))
      if (w!==z) this.f.push(...(reverse?[v, w, z]:[v, z, w]))
    }
  }
  loft(rows, loop = true) {
    let last
    for (const row of rows) {
      const ring = this.ring(row)
      if (last) this.strip(last, ring, loop)
      last = ring
    }
    return last
  }
  // Reflecting a quadrant changes handedness. Orient each component outwards.
  orient() {
    const a = new Vector3(), b = new Vector3(), c = new Vector3()
    let v = 0
    for (let i = 0;i<this.f.length;i+=3) {
      a.fromArray(this.p,3*this.f[i])
      b.fromArray(this.p,3*this.f[i+1])
      c.fromArray(this.p,3*this.f[i+2])
      v+=a.dot(b.cross(c))
    }
    if (v<0) this.f.reverse()
    return this
  }
  merge(other) {
    const offset = this.p.length/3
    for (const x of other.p) this.p.push(x)
    for (const i of other.f) this.f.push(i+offset)
    return this
  }
}
function model(name) {
  const doc = new Document(), scene = doc.createScene(name), buffer = doc.createBuffer()
  doc.getRoot().setDefaultScene(scene)
  const palette = {}
  function material(key) {
    const [hex, r] = materials[key]
    return palette[key]??=doc.createMaterial('Mat_'+key)
      .setBaseColorFactor([...new Color('#'+hex).toArray(),1]).setRoughnessFactor(r).setMetallicFactor(0)
  }
  function node(label, parent = scene, position = origin, parts = {}) {
    const n = doc.createNode(label).setTranslation(position)
    parent.addChild(n)
    if (!Object.keys(parts).length) return n
    const mesh = doc.createMesh(label)
    n.setMesh(mesh)
    for (const [key, s] of Object.entries(parts)) {
      const g = new BufferGeometry()
      g.setAttribute('position', new Float32BufferAttribute(s.p,3))
      g.setIndex(s.f)
      g.computeVertexNormals()
      const acc = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer)
      mesh.addPrimitive(doc.createPrimitive().setMaterial(material(key))
        .setAttribute('POSITION', acc('VEC3', g.attributes.position.array))
        .setAttribute('NORMAL', acc('VEC3', g.attributes.normal.array))
        .setIndices(acc('SCALAR', g.index.array)))
    }
    return n
  }
  return {node, write:() => io.write(dir+name+'.glb', doc)}
}

// Mesiodistal pitch, buccolingual diameter, crown height, root length.
const sizes = [
  [[.85,.70,1.055,1.32],[.65,.63,.92,1.35],[.75,.79,1.01,1.68],
   [.68,.91,.85,1.39],[.65,.89,.81,1.40],[.98,1.09,.77,1.36],
   [.91,1.04,.73,1.30],[.81,.94,.70,1.21]],
  [[.51,.59,.92,1.25],[.56,.62,.94,1.32],[.68,.75,1.03,1.58],
   [.68,.78,.86,1.40],[.70,.83,.82,1.43],[1.055,1.035,.79,1.40],
   [.99,.98,.75,1.35],[.89,.91,.71,1.22]]
]
// Sample the cubic by arc length. Moving a pitch along the curve rotates
// the mesiodistal axis into the tangent and the facial axis into the normal.
function layout(upper) {
  const table = sizes[upper?0 : 1]
  const total = table.reduce((v, row) => v+row[0],0)
  const R = upper?2.455 : 2.315, Z = upper?2.19 : 1.915
  const D = upper?4.675 : 4.69
  const point = t => [3*(1-t)**2*t*R*.79+t*t*(3-2*t)*R,
    Z-D*t*t*(1.12-.12*t)]
  const arc = [0]
  for (let i = 1;i<=800;i++) arc.push(arc.at(-1)+hypot(...minus(point(i/800), point((i-1)/800))))
  const factor = arc.at(-1)/total
  function at(s) {
    const d = min(total, abs(s))*factor
    let lo = 0, hi = 800
    while (hi-lo>1) {
      const mid = (hi+lo)>>1
      if (arc[mid]<d) lo = mid
      else hi = mid
    }
    const t = (lo+(d-arc[lo])/(arc[hi]-arc[lo]))/800
    const [x, z] = point(t)
    const [dx, dz] = minus(point(t+.0001), point(t-.0001)), len = hypot(dx, dz)
    const side = s<0?-1 : 1
    return {x:side*x, z:z-max(0, abs(s)-total), nx:-side*dz/len, nz:dx/len}
  }
  let cursor = 0
  const k = upper?-1 : 1
  const teeth = table.map(([pitch, b, h, l], i) => {
    const s = cursor+pitch/2
    cursor+=pitch
    const plane = [upper?-.107 : .093, upper?-.064 : .057, upper?-.088 : .054,
      .018,.008,.005,.038,.107][i]
    const compensation = [0,0,0,.073,.072,.029,.022,.041][i]
    const y = plane+k*(compensation-h-(i>=3 ? .012 : 0))
    const w = pitch*factor*(upper?[1.012,1.061,1.054,1.017,.993,1.001,1,1.004]:[.994,1.075,1.08,1.037,.972,1.022,.986,1.019])[i]
    return {s, pitch, b, h, l, w, i, y, k, upper}
  })
  return {upper, total, teeth, at, k}
}

const N = 48
// Rounded rectangular sections, sampled by angle rather than by exponent.
function outline(a, p) {
  const u = cos(a), v = sin(a), r = (abs(u)**p+abs(v)**p)**(-1/p)
  return [u*r, v*r]
}
function dentalFrame(t, side, arch) {
  const {x, z, nx, nz}=arch.at(t.s*side)
  const map = (u, y, v) => [side*nz*u+nx*v, t.k*y,-side*nx*u+nz*v]
  return {map, position:[x, t.y, z]}
}
function neck(t, a) {
  const [x, z] = outline(a, t.i<3?2.12 : 2.47)
  const width = t.i<3 ? .735:t.i<5 ? .75 : .814
  return [t.w*.5*x*width*(1+.075*z),(.5-z*z)*(t.i<3 ? .115 : .054),
    t.b*.5*z*(t.i<3 ? .865 : .83)]
}

function anterior(t, map) {
  const {i, h, b, w}=t, canine = i===2, lateral = i===1
  const rows = [seq(N, j => map(...neck(t, j*tau/N)))]
  // Progressively flatten the incisal edge, preserve the lingual cingulum
  // and marginal ridges. The distal corner is softer than the mesial one.
  const corner = x => {
    const q = abs(x), distal = max(0, x)
    return canine ? .235*(sqrt(x*x+.02)-.14)+.066*distal :
      (lateral ? .116 : .058)*q**6+.039*distal**5+.009*bell(x*4)
  }
  for (let m = 1;m<=20;m++) {
    const a = m/20
    rows.push(seq(N, j => {
      const theta = j*tau/N
      const [x, z] = outline(theta,2.12+(canine ? .85 : 1.95)*ease(a))
      const [,, base] = neck(t, theta)
      const q = abs(x)
      const edge = corner(x)
      const contour = .735+.27*sin(PI*.625*a)+.023*bell((a-.64)/.23)
      const dx = .5*w*x*contour*(1+.075*z*(1-a))-(i===0 ? .016 : .004)*a*a
      const cy = (.5-sin(theta)**2)*.115*(1-a)**3
      const dy = h*(a*(1-edge)-.071*a**5)+cy
      const labial = .5*b*(.865+.146*sin(PI*a)-.25*a**2+.029*ease((a-.74)/.26))
      const lingual = .5*b*(-.865-.106*sin(2*PI*a)+1.074*ease((a-.16)/.84))
      let dz = mix(lingual, labial,(1+z)/2)
      dz-=.082*max(0,-z)*q*q*sin(PI*a)
      dz+=max(0, z)*sin(PI*a)*((canine ? .044 : .012)*bell(x*2)-.012*bell((q-.51)*8))
      dz = mix(base, dz, ease(a/.18))+(canine?(t.upper?-.052 : .059):t.upper?0 : .034)*a*a
      return map(dx, dy, dz)
    }))
  }
  const rim = rows.at(-1)
  for (let m = 1;m<=9;m++) {
    const a = m*PI/18, r = cos(a)*(1-.059*sin(a))
    rows.push(seq(m===9?1:N, j => {
      const [x] = outline(j*tau/N, canine?2.97 : 4.07)
      const edge = map(i===0?-.016:-.004, h, b*.20+(canine?(t.upper?-.052 : .059):t.upper?0 : .034))
      const p = blend(rim[j], edge,1-r)
      p[1] = t.k*h*(1-corner(x*r)-.071*(1-sin(a)))
      return p
    }))
  }
  const g = new Surface()
  g.loft(rows)
  return g.orient()
}

// Heights on the occlusal table in cm, relative to its central basin.
// Positive v is buccal. Distal cusps diminish towards the back of the arch.
function relief(t, u, v) {
  const {i, upper}=t
  const cusp = (x, z, rx, rz) => bell((u-x)/rx)*bell((v-z)/rz)
  if (i<5) {
    const small = !upper&&i===3
    return .186*cusp(-.065,.51,.58,.39)+(small ? .093:i===4 ? .166 : .151)*cusp(.04,-.5,.56,.37)
      +.061*bell((abs(u)-.715)/.19)*bell(v/.67)
      -.035*bell((v+.03*cos(5*u))/.075)*bell(u/.66)
      -.028*bell((abs(u)-.47)/.1)*bell(v/.18)
  }
  const five = !upper&&i===5
  const seam = .034+.067*sin(5*u)
  const fissure = bell((v-seam)/.075)*bell(u/.76)+
    bell((u+.07-.095*sin(4*v))/.063)*bell(v/.73)
  let z = .17*cusp(-.448,-.46,.402,.42)+
    (upper ? .121 : .158)*cusp(.435,-.44,.372,.4)+
    .162*cusp(-.474,.47,.38,.388)+
    .142*cusp(five ? .245 : .427,.49, five ? .318 : .39,.4)
  if (five) z+=.114*cusp(.718,.275,.244,.32)-.02*bell((u-.53)/.072)*bell((v-.45)/.32)
  if (upper) z+=.043*bell((u-v)/.27)*bell((u+v)/.87)
  return z+.05*bell((abs(u)-.755)/.154)*bell(v/.5)-.031*fissure-.03*cusp(0,0,.24,.22)
}
function posterior(t, map) {
  const {b, w, h, i}=t
  const rows = [seq(N, j => map(...neck(t, j*tau/N)))]
  // Radius and axial height are independent around the height of contour.
  const levels = [[.873,.105],[.927,.20],[.966,.305],[.99,.416],[1,.513],
    [.996,.593],[.979,.659],[.954,.713],[.926,.751],[.9,.772]]
  const rings = [...levels,...seq(21, j => [.9*(20-j)/21,.78])]
  for (const [r, y] of rings) {
    rows.push(seq(r===0?1:N, j => {
      const a = tau*j/N
      const e = ease(y/.58)
      const [x, z] = outline(a, mix(2.47, i<5?2.48 : 3.15, e))
      const u = x*r, v = z*r
      const waist = 1-(i<5 ? .05 : .077)*max(0,-v)-.047*max(0, u)*v*v
      const dx = w*.5*(u*waist+(t.upper&&i>=5 ? .079*v:0)*e)
      const groove = i<5 ? .018 : .058
      const dz = b*.5*v*(1-.056*max(0, u)-groove*e*bell((u+.012)/.13))
      const dy = y*h+(.5-z*z)*.054*(1-e)+ease((y-.44)/.34)*relief(t, u, v)
      return map(dx, dy, dz)
    }))
  }
  const g = new Surface()
  g.loft(rows)
  return g.orient()
}

function roots(t, map) {
  const {i, b, w, l, upper}=t
  const split = (upper&&i===3)||(i===5||i===6)
  const g = new Surface()
  const ring = seq(N, j => neck(t, tau*j/N))
  const trunk = i===3 ? .49 : .31
  let last = g.ring(ring.map(p => map(...p)))
  if (split) {
    for (let k = 1;k<=5;k++) {
      const row = ring.map(([x, y, z]) => map(x*(1-.07*k/5), mix(y,-trunk, k/5), z*(1-.055*k/5)))
      const next = g.ring(row)
      g.strip(last, next)
      last = next
    }
  }
  // Reuse both sides of each furcation seam, so there are no intersecting
  // root cones or internal base discs. Local x runs mesial to distal.
  function chord(a, b, n) {
    const p = j => g.p.slice(j*3, j*3+3)
    return seq(n-1, k => g.vertex(blend(p(a), p(b),(k+1)/n)))
  }
  function branch(loop, cx, cz, rx, rz, length, flareX, flareZ) {
    // Recover unrotated section coordinates for angular parameterization.
    const U = new Vector3(...map(1,0,0)), V = new Vector3(...map(0,0,1))
    const data = loop.map(id => {
      const p = new Vector3().fromArray(g.p, id*3)
      return {x:p.dot(U), y:p.y*t.k, z:p.dot(V)}
    })
    let prev = loop
    for (let m = 1;m<=15;m++) {
      const a = m/15, f = ease(a/(split ? .292 : .23))
      const taper = pow(1-a,.595)*(1+.14*sin(PI*a))
      const row = seq(m===15?1:loop.length, j => {
        const {x, y, z}=data[j]
        const angle = Math.atan2((z-cz)/rz,(x-cx)/rx)
        const ca = cos(angle), sa = sin(angle)
        const groove = split ? .054:i===7 ? .20:i>=3 ? .115 : .042
        const dx = cx+flareX*sin(a*2.18)+(.081+.008*i)*a**3
        const dz = cz+flareZ*sin(a*2.26)-(i<3 ? .086 : .025)*a*a
        const u = dx+rx*taper*ca*(1-groove*bell(sa/.32))
        const v = dz+rz*taper*sa*(1-(i===7 ? .16 : .018)*bell(ca/.21))
        return map(mix(x, u, f), mix(y,-length, a), mix(z, v, f))
      })
      const next = g.ring(row)
      g.strip(prev, next)
      prev = next
    }
  }
  if (!split) branch(last,0,0, w*(i<3 ? .34:i===7 ? .395 : .348), b*.409, l,0,0)
  else if (!upper) {
    const cut = chord(last[12], last[36],10)
    branch([...last.slice(12,37),...cut.toReversed()],-.205,0,.209,.363, l,-.114,.012)
    branch([...last.slice(36),...last.slice(0,13),...cut],.205,0,.193,.31, l-.066,.057,-.024)
  } else {
    const cut = chord(last[0], last[24],12)
    if (i===3) branch([...last.slice(0,25),...cut.toReversed()],0,.177,.218,.165, l,0,.077)
    else {
      const middle = chord(last[12], cut[5],6)
      branch([...last.slice(0,13),...middle,...cut.slice(0,6).reverse()],
        .181,.19,.155,.18, l-.159,.057,.121)
      branch([...last.slice(12,25),...cut.slice(6).reverse(), cut[5],...middle.reverse()],
        -.174,.19,.182,.205, l-.095,-.095,.14)
    }
    branch([...last.slice(24), last[0],...cut],0,-.18, w*.326, b*.203, l,-.027, i===3?-.08:-.176)
  }
  return g.orient()
}

function gum(arch) {
  const {total, teeth, k}=arch
  const g = new Surface()
  const points = seq(241, j => {
    const u = (j-120)/120, s = u*(total+.33)
    const {x, z, nx, nz}=arch.at(s)
    const t = teeth.find(t => abs(s)<=t.s+t.pitch*.5)||teeth.at(-1)
    const phase = min(.5, abs(abs(s)-t.s)/t.pitch)
    const ridge = bell(phase*3)
    const papilla = bell((.5-phase)*6)
    let weight = 0, y = 0, b = 0, h = 0
    for (const tooth of teeth) {
      const v = bell((abs(s)-tooth.s)/.55)
      weight+=v; y+=v*tooth.y; b+=v*tooth.b; h+=v*tooth.l
    }
    y/=weight; b/=weight; h/=weight
    const end = clamp((total+.33-abs(s))/.43)
    const r = sqrt(1-(1-end)**2)
    return seq(abs(u)===1?1 : 44, i => {
      const a = i*tau/44, c = spow(cos(a),.65), v = spow(sin(a),.68)
      const width = .5*b+.202+.055*ridge+.067*bell((h-1.65)/.14)
      const depth = r*v*(width+.045*c)-.04*(1-c)
      const height = (h+.436)/2
      const top = .143+(.135*papilla-.052*ridge)*max(0, c)
      return [x+nx*depth, y+k*(top-height+height*r*c), z+nz*depth]
    })
  })
  g.loft(points)
  return g.orient()
}

// Closed lofts with continuously varying elliptical cross sections.
function oval(rows, cols, sample) {
  const g = new Surface()
  g.loft(seq(rows+1, i => {
    const a = (i/rows-.5)*PI
    return seq(i===0||i===rows?1:cols, j => sample(sin(a), cos(a), j*tau/cols))
  }))
  return g.orient()
}
function lip(upper) {
  const k = upper?1:-1
  return oval(100,36,(s, r, a) => {
    const x = 3.04*s
    const bow = .127*bell((abs(x)-.46)/.32)-.038*bell(x/.2)
    const height = (upper ? .394+.52*bow:.442+.048*bell(x/1.22))*r
    const line = -.021+.064*s*s-.038*bell(x/.42)+.03*bell((abs(x)-.95)/.64)
    const y = line+k*height*(1+sin(a))
    const z = (upper?2.922 : 2.788)-1.38*s*s-.58*s**4+
      (.405+.045*bell(x/.8))*r*cos(a)-.074*r*sin(a)+
      (upper ? .048*bell(x/.26)*r*cos(a):0)
    return [x, y, z]
  })
}
function palate(arch) {
  // For each transverse slice the edge meets the inner side of the ridge.
  const stations = seq(301, i => arch.at(arch.total*i/300))
  return oval(112,64,(s, r, a) => {
    const z = -.69+2.79*s
    const edge = stations.find(p => p.z<=z)?.x??2.455
    const x = cos(a)*min(edge,4.26*r)
    const vault = 1.007+.832*max(0,1-(x/2.58)**2)*ease((2.12-z)/1.78)*ease((z+3.58)/1.77)
    let ripple = 0
    for (let i = 0;i<5;i++) ripple+=.061*bell((z-1.47+.238*i+.249*abs(x)+.034*sin(x*9+i))/.058)
    ripple*=ease(abs(x)/.25)*bell(x/1.18)
    return [x, vault+.268*r*sin(a)-(ripple+.042*bell(x/.083))*max(0,-sin(a)), z]
  })
}
function tongue() {
  return oval(92,80,(s, r, a) => {
    const x = 1.82*pow(r,.77)*cos(a)*(1-.186*s)
    const z = -.95+2.448*s
    const texture = .014*sin(39*x+sin(19*z))*cos(35*z+2*sin(22*x))+.009*sin(64*x+37*z)
    const sulcus = .104*bell(x/.105)*bell((z+.22)/1.97)
    const y = -.936-.18*s+.923*pow(r,.83)*sin(a)+
      max(0, sin(a))*r*(texture-sulcus+.057*bell((abs(x)-.51)/.39))
    return [x, y, z]
  })
}
function throat() {
  const wall = oval(40,48,(s, r, a) => [3.05*r*cos(a),-.42+2.77*s,
    -3.984+.324*r*sin(a)+.115*(r*cos(a))**2])
  for (const side of [-1,1]) {
    wall.merge(oval(24,24,(s, r, a) => [side*(1.417+.38*r*cos(a)+.11*s),
      .077+.76*s,-3.582+.314*r*sin(a)]))
  }
  return wall
}
async function mouth() {
  const {node, write}=model('mouth')
  for (const upper of [true, false]) {
    const arch = layout(upper)
    const pivot = upper?origin:hinge
    const group = node(upper?'UpperJaw':'LowerJaw', undefined, pivot)
    function tissue(name, mat, g) { node(name, group, minus(origin, pivot),{[mat]:g}) }
    tissue(upper?'Gum_Upper':'Gum_Lower','Gum', gum(arch))
    if (upper) {
      tissue('Palate','Palate', palate(arch))
      tissue('Uvula','Palate', oval(30,28,(s, r, a) => {
        const w = .201*r*(1-.25*sin(PI*s))
        return [w*cos(a),.579+.599*s,-3.293+w*sin(a)-.083*s]
      }))
    } else {
      tissue('Tongue','Tongue', tongue())
      tissue('FloorOfMouth','Floor', oval(32,48,(s, r, a) => 
        [2.386*r*cos(a),-1.605-.311*s+.388*r*sin(a),-1.02+2.97*s]))
    }
    tissue(upper?'Lip_Upper':'Lip_Lower','Lip', lip(upper))
    for (const side of [-1,1]) {
      const quadrant = upper?(side<0?1 : 2):(side<0?4 : 3)
      for (const t of arch.teeth) {
        const {position, map}=dentalFrame(t, side, arch)
        node('Tooth_'+quadrant+(t.i+1), group, minus(position, pivot),{
          Enamel:t.i<3?anterior(t, map):posterior(t, map), Root:roots(t, map)
        })
      }
    }
  }
  node('Throat', undefined, origin,{Throat:throat()})
  await write()
}

// Longitudinal section. Surface patches share their boundary samples exactly.
// Seal each exposed outline independently and split the normals at the saw cut.
const key = p => p.map(x => Math.round(x*1e7)).join(',')
function edgeList(f) {
  const edges = new Map()
  for (let i = 0;i<f.length;i+=3) for (let j = 0;j<3;j++) {
    const a = f[i+j], b = f[i+(j+1)%3]
    const id = min(a, b)+':'+max(a, b)
    if (!edges.has(id)) edges.set(id,[])
    edges.get(id).push({i, a, b})
  }
  return [...edges.values()]
}
class Section extends Surface {
  ids = new Map()
  vertex(p) {
    const k = key(p)
    if (!this.ids.has(k)) this.ids.set(k, super.vertex(p.map(Math.fround)))
    return this.ids.get(k)
  }
  patch(...rows) { this.loft(rows, false) }
  close(porous = false) {
    // Collect the remaining free edges at z = 0 into cycles. The pulp exits
    // through two foramina. Only the bone has additional surface recesses.
    const adjacency = new Map()
    for (const e of edgeList(this.f)) if (e.length===1) {
      for (const v of [e[0].a, e[0].b]) {
        assert(abs(this.p[v*3+2])<1e-6,'Unmatched seam at '+this.p.slice(v*3, v*3+3))
        if (!adjacency.has(v)) adjacency.set(v,[])
        adjacency.get(v).push(v===e[0].a?e[0].b:e[0].a)
      }
    }
    const holes = porous?bonePores(this):[]
    const start = this.f.length
    while (adjacency.size) {
      const first = adjacency.keys().next().value, loop = []
      let v = first
      do {
        const neighbors = adjacency.get(v)
        assert.equal(neighbors.length,2,'Invalid contour at '+this.p.slice(v*3, v*3+3))
        adjacency.delete(v)
        const next = neighbors.find(q => q!==loop.at(-1))
        loop.push(v)
        v = next
      } while (v!==first)
      const contour = ring => ring.map(i => new Vector2().fromArray(this.p, i*3))
      const ids = loop.concat(...holes)
      for (const triangle of ShapeUtils.triangulateShape(contour(loop), holes.map(contour)))
        this.f.push(...triangle.map(i => ids[i]))
    }
    // Propagate winding across each shared edge (including concave sockets).
    const links = seq(this.f.length/3,() => [])
    for (const pair of edgeList(this.f)) {
      assert.equal(pair.length,2,'Non-manifold section edge '+[pair[0].a, pair[0].b].map(i => this.p.slice(i*3, i*3+3)).join(' to '))
      const [a, b] = pair
      links[a.i/3].push([b.i/3, a.a===b.a])
      links[b.i/3].push([a.i/3, a.a===b.a])
    }
    const flip = new Map()
    for (let i = 0;i<links.length;i++) {
      if (flip.has(i)) continue
      const pending = [i]
      flip.set(i, false)
      while (pending.length) {
        const j = pending.pop()
        for (const [k, same] of links[j]) if (!flip.has(k)) {
          flip.set(k, same!==flip.get(j))
          pending.push(k)
        }
      }
    }
    const cut = new Map()
    for (let i = 0;i<this.f.length;i+=3) {
      if (flip.get(i/3)) [this.f[i], this.f[i+1]] = [this.f[i+1], this.f[i]]
      if (i>=start) for (let j = i;j<i+3;j++) {
        const id = this.f[j]
        if (!cut.has(id)) cut.set(id, super.vertex([this.p[id*3], this.p[id*3+1],0]))
        this.f[j] = cut.get(id)
      }
    }
    return this.orient()
  }
}

const neckY = .54, crest = .307, steps = 18
const sides = [-1,1]
// Each section runs from the exposed surface to the back of the half tooth.
function quarter(f) {
  return seq(steps+1, i => {
    const a = PI*i/(2*steps)
    return f(i===steps?0:cos(a), sin(a))
  })
}
const layers = {
  enamel:{w:.449, d:.463},
  dentin:{w:.428, d:.442, offset:0},
  cement:{w:.449, d:.463, offset:.021},
  socket:{w:.489, d:.503, offset:.061},
  pulp:{w:.256, d:.202}
}
function neckArc(layer, side) {
  return quarter((c, s) => [side*layer.w*c, neckY,-layer.d*s])
}
function crownDome(g, layer, outlineXY) {
  const path = new CatmullRomCurve3(outlineXY.map(([x, y]) => new Vector3(x, y,0)))
  const rim = path.getPoints((outlineXY.length-1)*7)
  // The sweep ends at the posterior pole. Keep the two major cusp slopes
  // rounded across the buccolingual axis, with a shallow central groove.
  g.patch(...quarter((c, s) => c===0?[[0, neckY,-layer.d]]:
    rim.map(({x, y}) => [x*c, neckY+(y-neckY)*c**.79,-layer.d*s*(1+.085*(y-neckY)*c)])))
}
const enamelOutline = [[-.449, neckY],[-.512,.719],[-.564,.96],[-.551,1.142],
  [-.477,1.296],[-.36,1.402],[-.272,1.395],[-.146,1.297],[-.053,1.255],
  [-.014,1.194],[.037,1.244],[.154,1.29],[.31,1.375],[.411,1.342],
  [.512,1.20],[.549,1.012],[.505,.743],[.449, neckY]]
const dentinOutline = [[-.428, neckY],[-.435,.736],[-.441,.945],[-.392,1.103],
  [-.315,1.202],[-.262,1.178],[-.135,1.106],[-.01,1.081],
  [.146,1.119],[.28,1.179],[.382,1.071],[.427,.931],[.418,.727],[.428, neckY]]
const pulpOutline = [[-.256, neckY],[-.245,.711],[-.296,.976],[-.261,1.012],
  [-.173,.905],[-.069,.859],[.031,.864],[.14,.903],[.24,.995],
  [.264,.946],[.229,.708],[.256, neckY]]
function canal(side, y) {
  const t = clamp((.394-y)/1.38)
  return side<0?-.19-.264*t+.152*t**4 : .188+.24*t-.061*t**3
}
function rootSpec(layer, side) {
  const pulp = layer===layers.pulp, offset = layer.offset??0
  const fork = pulp ? .394 : .154-offset
  const end = (side<0?-.966:-.897)-offset
  return {fork, end, pulp, offset}
}
function trunk(layer, side, y) {
  const {fork, pulp}=rootSpec(layer, side), t = (neckY-y)/(neckY-fork)
  const w = layer.w+(pulp ? .013 : .008)*t-.011*sin(t*PI)
  const depth = layer.d-(pulp ? .044 : .069)*t
  return quarter((c, s) => [side*w*c, y,-depth*s])
}
function rootSurface(g, layer, side, fromCrest = false) {
  const {fork, end, pulp, offset}=rootSpec(layer, side)
  const trunkRows = []
  if (!fromCrest&&!pulp)
    for (let j = 0;j<6;j++) trunkRows.push(trunk(layer, side, mix(neckY, crest, j/6)))
  for (let j = 0;j<=6;j++) trunkRows.push(trunk(layer, side, mix(pulp?neckY:crest, fork, j/6)))
  g.patch(...trunkRows)
  const trunkW = abs(trunkRows.at(-1)[0][0]), trunkD = -trunkRows.at(-1).at(-1)[2]
  const outside = [], inside = []
  for (let i = 0;i<=40;i++) {
    const t = .5-.5*cos(PI*i/40), y = mix(fork, end, t)
    const mid = canal(side, max(y, end+offset))
    const fade = 1-(1-t)**7
    const width = (side<0 ? .185 : .17)+offset
    const r = pulp ? .063-.027*t:hypot(.049, width*(1-t)**.55)
    const outer = mix(trunkW, abs(mid)+r, pulp?ease(t/.28):fade)
    // Keep the interradicular septum open even in the outermost socket.
    const clearance = mix(.104-offset, abs(mid)-r, ease(t/.55))
    const inner = pulp?(abs(mid)-r)*sqrt(1-(1-t)**13):clearance*sqrt(1-(1-t)**6)
    const depth = mix(trunkD, pulp?r*1.22:r*1.47, fade)
    const back = mid*(1-(1-t)**9)
    outside.push(quarter((c, s) => [mix(back, side*outer, c), y,-depth*s]))
    inside.push(quarter((c, s) => [mix(back, side*inner, c), y,-depth*s]))
  }
  g.patch(...outside)
  g.patch(...inside)
  return [...outside.at(-1),...inside.at(-1).slice(0,-1).reverse()]
}

function vesselBundle() {
  const parts = {Nerve:new Surface(), Artery:new Surface(), Vein:new Surface()}
  for (const side of sides) {
    for (const [j, g] of Object.values(parts).entries()) {
      const phase = j*tau/3
      const path = seq(78, k => {
        const t = k/77, y = mix(-1.463,.867+.064*(j-1), t)
        const fan = ease((y-.38)/.42)
        const turn = phase+8.7*t+.6*sin(8*t)
        const {end}=rootSpec(layers.dentin, side)
        const stem = canal(side, max(end, y))+.022*cos(turn)+.061*sin((y+1)*7)*ease((-y-1.033)/.43)
        const x = mix(stem, side*(.144+.088*(j-1)), fan)
        return new Vector3(x, y,.006+.006*sin(turn))
      })
      const geom = new TubeGeometry(new CatmullRomCurve3(path),124, j===0 ? .008 : .0088,10, false)
      const tube = new Surface()
      // Weld the UV seam and close the two tube ends.
      const rows = seq(125, i => seq(10, k => new Vector3().fromBufferAttribute(geom.attributes.position, i*11+k).toArray()))
      tube.loft([[path[0].toArray()],...rows,[path.at(-1).toArray()]])
      g.merge(tube.orient())
    }
  }
  return parts
}

function plug(g, row) {
  const a = g.ring(row)
  for (let j = 1;j<a.length-1;j++) g.f.push(a[0], a[j], a[j+1])
}
// Shallow closed depressions in the trabecular region. The seed and the
// clearance from the sockets and neurovascular bundles are deterministic.
function bonePores(g) {
  let seed = 736
  function random() {
    seed = (Math.imul(1664525, seed)+1013904223)>>>0
    return seed/4294967296
  }
  const sites = []
  for (let j = 0;j<1100;j++) {
    const x = 1.76*random()-.88, y = 1.59*random()-1.361
    const r = .012+.028*random()
    if (abs(x)<.57 && !(y<-.32 && abs(x)<.034+.17*(-y-.32)) &&
      !(y<-1.1 && abs(abs(x)-.34)>.136)) continue
    if (sites.some(([a, b, R]) => hypot(x-a, y-b)<r+R+.036)) continue
    sites.push([x, y, r])
  }
  return sites.map(([x, y, r]) => {
    const phase = tau*random()
    const edge = seq(11, i => {
      const a = i*tau/11
      const u = r*cos(a)*(.72+.1*cos(a*3)), v = r*sin(a)
      return [x+u*cos(phase)-v*sin(phase), y+u*sin(phase)+v*cos(phase),0]
    })
    const ids = g.ring(edge)
    const bottom = [x, y,-.54*r]
    const ring = g.ring(edge.map(p => blend(p, bottom,.34)))
    g.strip(ids, ring)
    g.strip(ring,[g.vertex(bottom)])
    return ids
  })
}
function boneRim(side, y, w, d, p = .37) {
  return quarter((c, s) => [side*w*c**p, y,-d*s**p])
}
async function section() {
  const {node, write}=model('tooth-section')
  const enamel = new Section(), dentin = new Section(), pulp = new Section()
  const cement = new Section(), pdl = new Section(), bone = new Section(), gum = new Section()
  crownDome(enamel, layers.enamel, enamelOutline)
  for (const g of [enamel, dentin]) crownDome(g, layers.dentin, dentinOutline)
  for (const g of [dentin, pulp]) crownDome(g, layers.pulp, pulpOutline)
  for (const side of sides) {
    const arc = layer => neckArc(layer, side)
    const join = [arc(layers.dentin), arc(layers.enamel)]
    enamel.patch(...join)
    cement.patch(...join)
    const tip = rootSurface(pulp, layers.pulp, side)
    const opening = layer => tip.map(([x,, z]) => [x, rootSpec(layer, side).end, z])
    const foramen = opening(layers.cement), exit = opening(layers.socket)
    pulp.patch(tip, foramen, exit)
    plug(pulp, exit)
    dentin.patch(rootSurface(dentin, layers.dentin, side), rootSurface(dentin, layers.pulp, side))
    const dentinEnd = rootSurface(cement, layers.dentin, side)
    const cementEnd = rootSurface(cement, layers.cement, side)
    cement.patch(dentinEnd, tip, foramen, cementEnd)
    const ligamentEnd = rootSurface(pdl, layers.cement, side, true)
    const socketEnd = rootSurface(pdl, layers.socket, side, true)
    pdl.patch(ligamentEnd, foramen, exit, socketEnd)
    bone.patch(rootSurface(bone, layers.socket, side, true), exit)
    plug(bone, exit)
    const socket = trunk(layers.socket, side, crest)
    const contact = trunk(layers.cement, side, crest)
    pdl.patch(contact, socket)
    const rim = boneRim(side, crest,.939,.823)
    const base = boneRim(side,-1.463,.917,.806)
    bone.patch(socket, rim, boneRim(side,.26,.98,.856), boneRim(side,-1.393,.98,.856), base)
    // Triangulate the half of the socket base back to its central diameter.
    bone.patch(base,[[0,-1.463,0]])
    gum.patch(contact, socket, rim)
    gum.patch(...seq(7, i => trunk(layers.cement, side, mix(neckY, crest, i/6))))
    // Free gingival margin folds back around a small sulcus.
    gum.patch(arc(layers.cement),...[
      [.482,.582,.483,1],[.51,.694,.525,1],[.544,.733,.559,.97],
      [.58,.709,.596,.93],[.651,.631,.672,.84],[.773,.562,.741,.69],
      [.935,.529,.823,.46],[.99,.489,.875,.38],[1,.41,.891,.37],
      [.987,.343,.879,.37]
    ].map(([w, y, d, p]) => boneRim(side, y, w, d, p)), rim)
  }
  for (const [label, material, g] of [
    ['Enamel','Enamel', enamel],['Dentin','Dentin', dentin],['Pulp','Pulp', pulp],
    ['Cementum','Cementum', cement],['PeriodontalLigament','PDL', pdl],
    ['Gingiva','Gum', gum],['AlveolarBone','Bone', bone]
  ]) node(label, undefined, origin,{[material]:g.close(g===bone)})
  node('NervesVessels', undefined, origin, vesselBundle())
  await write()
}
await mkdir(dir,{recursive:true})
await mouth()
await section()

