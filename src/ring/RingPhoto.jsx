import { useEffect, useRef } from 'react'
import { asset } from '../lib/utils'
import { RING, RING_OUTER } from './config'
import { clamp, flightPose, readRingState, smooth } from './timeline'

/**
 * Ảnh nhẫn thật (đã tách nền) đứng yên trong khung khi khách mới cuộn; tới lúc nhẫn bắt đầu xoay thì
 * mờ dần, nhường chỗ cho nhẫn 3D (cùng vị trí, cùng kích cỡ). Nằm trong bundle chính nên hiện ngay, không chờ three.js.
 */
export default function RingPhoto() {
  const ref = useRef(null)

  useEffect(() => {
    const img = ref.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const draw = () => {
      raf = 0
      const s = readRingState(reduced)
      if (!s) return
      const visible = s.u === 0 && s.t < RING.photoUntil && !document.documentElement.dataset.ring3d // ảnh chỉ làm "giữ chỗ" tới khi nhẫn 3D sẵn sàng
      if (!visible) { img.style.opacity = '0'; return }
      const { px, py, radius } = flightPose(s)
      const w = 2 * RING_OUTER * radius * s.zoom // bề rộng ảnh = đường kính ngoài của nhẫn 3D
      const h = w * (img.naturalHeight / img.naturalWidth || 0.445)
      img.style.width = w + 'px'
      img.style.transform = `translate3d(${px - w / 2}px, ${py - h / 2 + RING.photoDy * w}px, 0)`
      img.style.opacity = String(s.fadeIn * (1 - smooth(clamp(s.t / RING.photoUntil))))
    }
    const request = () => { if (!raf) raf = requestAnimationFrame(draw) }
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    window.addEventListener('ring3d', request)
    img.addEventListener('load', request)
    const ro = new ResizeObserver(request)
    ro.observe(document.querySelector('.page'))
    request()
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      window.removeEventListener('ring3d', request)
      img.removeEventListener('load', request)
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  return <img ref={ref} className="ring-photo" src={asset('image/ring-front.png')} alt="" aria-hidden="true" />
}
