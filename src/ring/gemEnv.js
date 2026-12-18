import * as THREE from 'three'

/** Số ngẫu nhiên có hạt giống (kết quả luôn giống nhau giữa các lần tải trang). */
function seeded(seed) {
  let s = seed
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

/**
 * Môi trường phản chiếu riêng cho viên đá: một mặt cầu chia nhiều mảng, mỗi mảng sáng chói / xám / gần đen
 * (một số ngả ấm/lạnh để có chút "lửa"). Mỗi mặt cắt của viên đá phản chiếu một mảng khác nhau nên
 * xen kẽ mặt loé trắng và mặt tối – cảm giác lấp lánh của kim cương.
 */
export function makeGemEnvironment() {
  const rnd = seeded(7)
  const geo = new THREE.IcosahedronGeometry(10, 3)
  const n = geo.attributes.position.count
  const colors = new Float32Array(n * 3)
  const c = new THREE.Color()
  for (let f = 0; f < n / 3; f++) {
    const r = rnd()
    if (r < 0.22) c.setScalar(0.05 + rnd() * 0.15) //                       mảng tối
    else if (r < 0.55) c.setScalar(0.5 + rnd() * 0.45) //                     mảng xám
    else {
      const k = rnd() //                                                       mảng sáng chói
      c.setRGB(1, 1, 1)
      if (k < 0.18) c.setRGB(1, 0.78, 0.55) // ấm
      else if (k < 0.36) c.setRGB(0.6, 0.8, 1) // lạnh
      else if (k < 0.48) c.setRGB(1, 0.68, 0.85) // hồng
      else if (k < 0.56) c.setRGB(0.7, 1, 0.8) // xanh lá
      c.multiplyScalar(2.5 + rnd() * 5)
    }
    for (let v = 0; v < 3; v++) colors.set([c.r, c.g, c.b], (f * 3 + v) * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const scene = new THREE.Scene()
  scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })))
  return scene
}
