import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildRing } from './buildRing'
import { makeGemEnvironment } from './gemEnv'
import { RING, RING_OUTER } from './config'
import { clamp, flightPose, lerp, readRingState, smooth } from './timeline'

/**
 * Canvas WebGL phủ toàn màn hình (không bắt sự kiện chuột). Nhẫn 3D:
 *  - hiện ở phía trên khi bắt đầu cuộn, vừa rơi vừa xoay qua lại,
 *  - tới lịch thì quay về trực diện: lỗ nhẫn nằm đúng tâm ô ngày cưới ([data-ring-target]) và dính theo ô đó.
 * Vị trí lấy trực tiếp từ getBoundingClientRect của ô ngày nên luôn khớp mọi kích cỡ màn hình.
 */
export default function RingOverlay({ onFail }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      onFail?.() // không có WebGL → bỏ qua nhẫn (trái tim ở ngày cưới vẫn hiện)
      return
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    const sun = new THREE.DirectionalLight(0xfff0d8, 1.4)
    sun.position.set(1, 2, 3)
    scene.add(sun)

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000) // 1 đơn vị = 1 css px
    const ring = buildRing()
    const gemMats = ring.userData.gemMaterials
    const gemEnv = pmrem.fromScene(makeGemEnvironment(), 0.02).texture
    gemMats.forEach((m) => { m.envMap = gemEnv })
    const sparkle = (t) => gemMats.forEach((m) => { m.envMapRotation.y = t + (m.userData.disp || 0) }) // xoay môi trường → các mặt đá chớp sáng/tối khi cuộn
    ring.rotation.order = 'YXZ'
    scene.add(ring)

    let raf = 0
    let mode = '' // 'fixed' (phủ màn hình, vẽ lại theo cuộn) | 'dock' (gắn vào trang, trình duyệt tự cuộn)
    let dockBox = null

    // Khi nhẫn đỗ trên ngày cưới: vẽ lại ~25 khung/giây (canvas nhỏ, chỉ khi đang thấy) để đá chớp sáng liên tục
    let twinkleRaf = 0
    let visible = true
    let lastFrame = 0
    const twinkle = (now) => {
      twinkleRaf = 0
      if (mode !== 'dock' || !visible || document.hidden) return
      if (now - lastFrame > 40) {
        lastFrame = now
        sparkle(now * 0.0004 + window.scrollY * 0.006)
        renderer.render(scene, camera)
      }
      twinkleRaf = requestAnimationFrame(twinkle)
    }
    const startTwinkle = () => { if (!twinkleRaf && !reduced) twinkleRaf = requestAnimationFrame(twinkle) }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && mode === 'dock') startTwinkle() })
    io.observe(canvas)

    // "Đỗ" trên ngày cưới: canvas nhỏ gắn vào toạ độ trang → cuộn cùng lịch bằng compositor của trình duyệt,
    // không phải vẽ lại mỗi lần cuộn nên không bị trễ/giật so với chữ.
    const dock = (c, zoom) => {
      const S = Math.round(RING.endR * zoom * 7)
      const left = c.left + window.scrollX + c.width / 2 - S / 2
      const top = c.top + window.scrollY + c.height / 2 - S / 2
      if (mode === 'dock' && dockBox && Math.abs(dockBox.left - left) < 1.5 && Math.abs(dockBox.top - top) < 1.5 && dockBox.S === S) return
      mode = 'dock'
      dockBox = { left, top, S }
      canvas.className = 'ring-canvas ring-docked'
      Object.assign(canvas.style, { left: left + 'px', top: top + 'px', width: S + 'px', height: S + 'px', opacity: '1' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3))
      renderer.setSize(S, S, false)
      camera.left = -S / 2; camera.right = S / 2; camera.top = S / 2; camera.bottom = -S / 2
      camera.updateProjectionMatrix()
      ring.rotation.set(RING.endPitch, 0, 0)
      ring.scale.setScalar(RING.endR * zoom)
      ring.position.set(0, 0, 0)
      sparkle(window.scrollY * 0.006)
      renderer.render(scene, camera)
      startTwinkle()
    }

    const stoneVec = new THREE.Vector3()
    const idleStart = performance.now()
    const draw = () => {
      raf = 0
      const s = readRingState(reduced)
      if (!s) return
      const { vw, vh, c, cx, cy, zoom, colX, t, u, releaseY } = s

      if (t >= 1 && u <= 0) { dock(c, zoom); return } // đang nằm trên ngày cưới

      let px, py, radius, pitch, yaw, roll, opacity
      let idling = false
      let pivotW = 0
      if (u > 0) {
        const eu = smooth(u)
        px = lerp(cx, colX, eu)
        py = lerp(releaseY, 0.5 * vh, eu)
        radius = lerp(RING.endR, RING.bigR, eu)
        yaw = 1.1 * Math.sin(u * Math.PI * 3)
        pitch = RING.endPitch + 0.3 * Math.sin(u * Math.PI * 2)
        roll = 0.12 * Math.sin(u * Math.PI * 2)
        opacity = 1 - smooth(clamp((u - 0.7) / 0.3))
      } else {
        const k = 1 - smooth(t)
        ;({ px, py, radius } = flightPose(s))
        // Bắt đầu: nhìn từ trên xuống, viên đá ở chính giữa (như ảnh chính diện); rồi vừa nghiêng xuống vừa lắc qua lại
        pitch = lerp(RING.endPitch, RING.startPitch, k) + k * 0.12 * Math.sin(t * 11)
        // Giai đoạn đầu (còn đứng trong khung): xoay chậm từ trái sang phải, rồi êm dần vào chuyển động rơi
        const base = (performance.now() - idleStart) * 0.0026
        // tốc độ quay cố định; gật/nghiêng chồng nhiều nhịp lệch nhau nên góc nhìn không lặp lại (đá luôn ở nửa trên)
        const turn = base // tốc độ quay cố định
        const idle = reduced ? 0 : (1 - smooth(clamp(t / 0.2))) * (((turn + Math.PI) % (2 * Math.PI)) - Math.PI) // khi bắt đầu rơi thì êm dần về chính diện
        // vừa quay vừa gật dần xuống để thấy cả mặt trong vòng nhẫn (lòng nhẫn), rồi ngẩng lại
        const w = reduced ? 0 : 1 - smooth(clamp(t / 0.2))
        pivotW = w
        // đầu nhẫn luôn ngẩng lên (pitch < 90°) → viên đá nằm ở giữa/nửa trên, không bao giờ quay xuống dưới
        pitch = lerp(pitch, 0.85 + 0.3 * Math.sin(base * 0.45) + 0.15 * Math.sin(base * 1.1 + 2), w)
        yaw = k * 1.0 * Math.sin(t * Math.PI * 3.5) + idle
        idling = !reduced && t < 0.2 && s.fadeIn > 0
        roll = k * 0.12 * Math.sin(t * 7) + w * (0.3 * Math.sin(base * 0.53 + 1) + 0.15 * Math.sin(base * 1.3))
        // nhẫn 3D hiện dần thay cho ảnh nhẫn thật (RingPhoto) ở đầu giai đoạn xoay
        opacity = reduced ? clamp(1 - Math.abs(cy / vh - 0.5) * 2.2) : s.fadeIn
      }

      // Còn đứng trong khung (chưa rơi xa): chỉ vẽ một canvas nhỏ quanh nhẫn thay vì cả màn hình → cuộn/đếm ngược không bị giật
      const pinned = u <= 0 && t < 0.2
      const wantMode = pinned ? "pinned" : "fixed"
      const pr = Math.min(window.devicePixelRatio || 1, pinned ? 2 : 1.5)
      const S = Math.ceil(radius * zoom * 4)
      if (mode !== wantMode) {
        mode = wantMode
        canvas.className = pinned ? "ring-canvas ring-pinned" : "ring-canvas"
        Object.assign(canvas.style, { left: "", top: "", width: "", height: "" })
        renderer.setPixelRatio(pr)
        renderer.setSize(1, 1, false) // ép đặt lại kích thước bên dưới
      }
      const W = pinned ? S : vw
      const H = pinned ? S : vh

      ring.rotation.set(pitch, yaw, roll)
      ring.scale.setScalar(radius * zoom)
      if (pinned) ring.position.set(0, 0, 0)
      else ring.position.set(px - vw / 2, vh / 2 - py, 0)
      if (pivotW > 0) { // xoay quanh trục dọc đi qua viên đá: bù lại độ lệch ngang của đá để đá đứng yên, cạnh vòng nhẫn quay ra/vào màn hình
        ring.updateMatrix()
        const sx = stoneVec.set(0, RING_OUTER, 0).multiplyScalar(ring.scale.x).applyEuler(ring.rotation).x
        ring.position.x -= pivotW * sx
      }
      if (pinned) Object.assign(canvas.style, { left: Math.round(px - S / 2) + "px", top: Math.round(py - S / 2) + "px", width: S + "px", height: S + "px" })
      canvas.style.opacity = String(opacity)

      if (renderer.domElement.width !== Math.round(W * renderer.getPixelRatio()) || camera.right !== W / 2 || camera.top !== H / 2) {
        renderer.setSize(W, H, false)
        camera.left = -W / 2; camera.right = W / 2; camera.top = H / 2; camera.bottom = -H / 2
        camera.updateProjectionMatrix()
      }
      sparkle(window.scrollY * 0.006 + (idling ? performance.now() * 0.0009 : 0)) // đang xoay: môi trường cũng trôi để đá chớp liên tục
      renderer.render(scene, camera)
      if (!document.documentElement.dataset.ring3d) { document.documentElement.dataset.ring3d = "1"; window.dispatchEvent(new Event("ring3d")) }
      if (idling) request() // còn đang xoay chậm → vẽ tiếp khung sau
    }
    const request = () => { if (!raf) raf = requestAnimationFrame(draw) }

    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    const ro = new ResizeObserver(request) // chiều cao trang đổi (font/ảnh tải xong) làm ô ngày dịch chỗ
    ro.observe(document.querySelector('.page'))
    request()

    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      ro.disconnect()
      io.disconnect()
      cancelAnimationFrame(twinkleRaf)
      cancelAnimationFrame(raf)
      scene.environment?.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [onFail])

  return <canvas ref={canvasRef} className="ring-canvas" aria-hidden="true" />
}
