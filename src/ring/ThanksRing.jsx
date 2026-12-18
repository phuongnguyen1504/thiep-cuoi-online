import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildRing } from './buildRing'
import { makeGemEnvironment } from './gemEnv'
import { RING_OUTER } from './config'

const SIZE = 100 // cạnh canvas (px thiết kế, 1 đơn vị camera = 1 px thiết kế)
const POSE = { pitch: 0.5, yaw: 0.2, roll: -0.4 } // góc nhẫn đứng yên
const R = 27 //     bán kính lỗ nhẫn (px thiết kế)

/**
 * Chiếc nhẫn nhỏ ở góc trên bên phải khung đỏ của phần "Lời cảm ơn".
 * Khi lọt vào màn hình: nhẫn bật ra (phóng to có nảy), sau đó đứng yên ở góc nhìn thấy rõ viên đá, chỉ có đá chớp sáng. Chỉ vẽ khi đang nhìn thấy.
 */
export default function ThanksRing() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    } catch { return } // không có WebGL → bỏ qua, phần cảm ơn vẫn đẹp bình thường
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    const sun = new THREE.DirectionalLight(0xfff0d8, 1.4)
    sun.position.set(1, 2, 3)
    scene.add(sun)
    const camera = new THREE.OrthographicCamera(-SIZE / 2, SIZE / 2, SIZE / 2, -SIZE / 2, -500, 500)
    const ring = buildRing()
    const gemEnv = pmrem.fromScene(makeGemEnvironment(), 0.02).texture
    const gemMats = ring.userData.gemMaterials
    gemMats.forEach((m) => { m.envMap = gemEnv })
    ring.rotation.order = 'YXZ'
    scene.add(ring)

    const stone = new THREE.Vector3()
    let raf = 0
    let start = 0
    let visible = false
    const frame = (now) => {
      raf = 0
      if (!visible || document.hidden) return
      if (!start) start = now
      const t = (now - start) / 1000
      const pop = reduced ? 1 : Math.min(t / 0.9, 1)
      const back = 1 - Math.pow(1 - pop, 3) //                    easeOutCubic
      const bounce = 1 + 0.12 * Math.sin(pop * Math.PI) * (1 - pop) * 4 // vượt nhẹ rồi về đúng cỡ
      const scale = R * Math.max(back * bounce, 0.001)
      const spin = POSE.yaw - (reduced ? 0 : (1 - back) * 5) //  vừa hiện vừa xoay nhanh rồi chậm lại, dừng ở góc nhìn thấy rõ viên đá
      ring.rotation.set(POSE.pitch, spin, POSE.roll)
      ring.scale.setScalar(scale)
      // bù độ lệch ngang của viên đá để nó đứng yên ở giữa-trên, chỉ cạnh vòng nhẫn quay ra/vào màn hình
      stone.set(0, RING_OUTER, 0).multiplyScalar(scale).applyEuler(ring.rotation)
      ring.position.set(-stone.x, -1, 0)
      gemMats.forEach((m) => { m.envMapRotation.y = t * 0.5 + (m.userData.disp || 0) })
      canvas.style.opacity = String(back)
      renderer.render(scene, camera)
      if (pop < 1) raf = requestAnimationFrame(frame)
      else if (!reduced) setTimeout(() => { raf = requestAnimationFrame(frame) }, 40) // đứng yên, chỉ viên đá lấp lánh (~25 khung/giây)
    }
    const run = () => { if (!raf) raf = requestAnimationFrame(frame) }

    const fit = () => { // độ nét theo cỡ hiển thị thật (khung thiệp được phóng/thu bằng CSS transform)
      const w = Math.round(canvas.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2.5))
      if (w > 0) renderer.setSize(w, w, false)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) { fit(); start = 0; run() }
    })
    io.observe(canvas)
    window.addEventListener('resize', fit)

    return () => {
      io.disconnect()
      window.removeEventListener('resize', fit)
      cancelAnimationFrame(raf)
      pmrem.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas ref={ref} className="thanks-ring" />
}
