import * as THREE from 'three'
import { RING_THICK } from './config'

/**
 * Nhẫn đính hôn: vòng vàng + viên oval 4 chấu + hàng đá pavé hai bên.
 * Đơn vị mô hình: bán kính lỗ nhẫn = 1. Trục lỗ nhẫn = Z, viên đá nằm ở +Y.
 * Tỉ lệ lấy từ ảnh tham chiếu (vòng dày ~0.19, rộng ~0.26, đá oval ~0.6 x 0.9).
 */
const R_IN = 1
const THICK = RING_THICK
const WIDTH = 0.2
const R_OUT = R_IN + THICK

/** Mặt cắt hình chữ nhật bo góc của vòng (x = bán kính, y = bề ngang). */
function bandProfile(round = 0.055, seg = 4) {
  const pts = []
  const corners = [
    [R_OUT - round, WIDTH / 2 - round, 0],
    [R_IN + round, WIDTH / 2 - round, Math.PI / 2],
    [R_IN + round, -WIDTH / 2 + round, Math.PI],
    [R_OUT - round, -WIDTH / 2 + round, Math.PI * 1.5],
  ]
  corners.forEach(([cx, cy, a0]) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2)
      pts.push(new THREE.Vector2(cx + Math.cos(a) * round, cy + Math.sin(a) * round))
    }
  })
  pts.push(pts[0].clone())
  return pts
}

/**
 * Viên oval brilliant: các vòng đỉnh xếp so le nửa bước để tạo mặt tam giác/diều như đá cắt thật
 * (đáy nhọn → 2 vòng pavilion → eo → 2 vòng crown → mặt bàn). Mỗi mặt phẳng, pháp tuyến hướng ra ngoài.
 */
const FACETS = 24
// [độ cao, bán kính (1 = eo), lệch pha]
const PAVILION = [[0.09, 0.42, 0], [0.2, 0.78, 0.5]]
const GIRDLE = [[0.32, 1, 0], [0.355, 1, 0]]
const CROWN = [[0.4, 0.88, 0.5], [0.45, 0.7, 0], [0.5, 0.56, 0.5]]
const TINTS = [[1, 1, 1], [0.93, 0.97, 1], [1, 0.95, 0.94], [0.95, 1, 0.97]] // pha chút "lửa" xanh/hồng/vàng

function brilliantGeometry(a, b, h = 1) {
  const ring = ([y0, r, off]) =>
    Array.from({ length: FACETS }, (_, i) => {
      const ang = ((i + off) / FACETS) * Math.PI * 2
      return new THREE.Vector3(Math.cos(ang) * r * a, y0 * h, Math.sin(ang) * r * b)
    })
  const tris = []
  const fan = (apex, r, flip) => r.forEach((p, i) => tris.push(flip ? [apex, r[(i + 1) % FACETS], p] : [apex, p, r[(i + 1) % FACETS]]))
  const strip = (lo, hi, staggered) =>
    lo.forEach((_, i) => {
      const j = (i + 1) % FACETS
      if (staggered) { tris.push([lo[i], lo[j], hi[i]]); tris.push([lo[j], hi[j], hi[i]]) }
      else { tris.push([lo[i], lo[j], hi[j]]); tris.push([lo[i], hi[j], hi[i]]) }
    })

  const rings = [...PAVILION, ...GIRDLE, ...CROWN].map(ring)
  fan(new THREE.Vector3(0, 0, 0), rings[0])
  for (let k = 0; k < rings.length - 1; k++) strip(rings[k], rings[k + 1], k !== 2) // k=2: eo (thẳng đứng, không lệch pha)
  fan(new THREE.Vector3(0, 0.5 * h, 0), rings[rings.length - 1], true)

  const centre = new THREE.Vector3(0, 0.25 * h, 0)
  const pos = [], col = []
  tris.forEach(([p, q, r], t) => {
    const n = q.clone().sub(p).cross(r.clone().sub(p))
    const mid = p.clone().add(q).add(r).multiplyScalar(1 / 3).sub(centre)
    const tri = n.dot(mid) < 0 ? [p, r, q] : [p, q, r] // luôn quay mặt ra ngoài
    const tint = TINTS[t % TINTS.length]
    tri.forEach((v) => { pos.push(v.x, v.y, v.z); col.push(...tint) })
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.computeVertexNormals() // không index → pháp tuyến phẳng theo từng mặt
  return g
}

export function buildRing() {
  const ring = new THREE.Group()

  const gold = new THREE.MeshStandardMaterial({ color: 0xf5dc88, metalness: 1, roughness: 0.24 })
  // Đá: gương phản chiếu môi trường tương phản cao (xem gemEnv.js) – từng mặt phẳng cho ánh sáng/tối khác nhau như kim cương thật
  const gem = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.02, vertexColors: true, flatShading: true, envMapIntensity: 1.0, side: THREE.DoubleSide })
  // Mặt trong của viên đá (nhìn xuyên qua mặt trước): các mặt đáy phản chiếu lại → hiệu ứng vạn hoa như kim cương thật
  // Tách 3 kênh màu R/G/B, mỗi kênh lệch góc môi trường một chút → viền "lửa" (tán sắc) như kim cương thật
  const backs = [[0xff0000, -0.05], [0x00ff00, 0], [0x0000ff, 0.05]].map(([color, d]) => {
    const m = gem.clone()
    m.color.set(color)
    m.side = THREE.BackSide
    m.envMapIntensity = 0.7
    m.blending = THREE.AdditiveBlending
    m.userData.disp = d
    return m
  })
  gem.side = THREE.FrontSide
  gem.transparent = true
  gem.opacity = 0.8
  gem.depthWrite = false
  const pave = gem.clone() // hình cầu không có màu theo đỉnh → tắt vertexColors
  pave.vertexColors = false
  pave.transparent = false
  pave.opacity = 1
  pave.depthWrite = true
  pave.side = THREE.FrontSide

  // Vòng (tạo quanh trục Y rồi xoay để trục lỗ nhẫn = Z)
  const bandGeo = new THREE.LatheGeometry(bandProfile(), 96)
  bandGeo.rotateX(Math.PI / 2)
  ring.add(new THREE.Mesh(bandGeo, gold))

  // Đầu nhẫn: đế (bầu vàng liền với vòng) → 4 chấu mọc từ đế ôm lấy viên oval
  const head = new THREE.Group()
  head.position.y = R_OUT - 0.02
  ring.add(head)

  const A = 0.37 // nửa bề rộng viên đá (X)
  const B = 0.55 // nửa chiều dài viên đá (Z) – oval 3:2, nằm dọc theo ngón tay
  const SH = 1.05 // hệ số chiều cao viên đá (đỉnh đá cao ~0.64 trên vòng như ảnh tham chiếu)
  const culet = 0.06
  const girdleY = culet + 0.32 * SH

  const seat = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), gold)
  seat.scale.set(0.3, 0.14, 0.46)
  seat.position.y = -0.03
  head.add(seat)

  const stone = new THREE.Mesh(brilliantGeometry(A, B, SH), gem)
  stone.position.y = culet
  head.add(stone)
  backs.forEach((m) => {
    const inner = new THREE.Mesh(stone.geometry, m)
    inner.position.copy(stone.position)
    inner.renderOrder = -1
    head.add(inner)
  })
  stone.renderOrder = 1

  const up = new THREE.Vector3(0, 1, 0)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const from = new THREE.Vector3(sx * 0.16, -0.03, sz * 0.3) // nằm trong đế → dính liền
    const to = new THREE.Vector3(sx * A * 0.68, girdleY + 0.07, sz * B * 0.7) // tựa lên mép viên đá
    const dir = to.clone().sub(from)
    const claw = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, dir.length(), 4, 8), gold)
    claw.position.copy(from.clone().add(to).multiplyScalar(0.5))
    claw.quaternion.setFromUnitVectors(up, dir.normalize())
    head.add(claw)
  }

  // Đá pavé hai bên vai nhẫn, nhỏ dần
  for (const side of [-1, 1]) {
    let theta = Math.asin((A + 0.072 + 0.006) / R_OUT) // viên đầu tiên chạm sát mép viên đá chủ
    let prevR = 0
    for (let i = 0; i < 9; i++) {
      const r = 0.072 - i * 0.0042 // to sát đầu nhẫn, nhỏ dần
      if (i) theta += (r + prevR + 0.008) / R_OUT
      prevR = r
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), pave)
      s.position.set(side * (R_OUT + 0.004) * Math.sin(theta), (R_OUT + 0.004) * Math.cos(theta), 0)
      ring.add(s)
    }
  }
  ring.userData.gemMaterials = [gem, ...backs, pave] // để RingOverlay gắn envMap riêng và xoay môi trường cho lấp lánh
  return ring
}
