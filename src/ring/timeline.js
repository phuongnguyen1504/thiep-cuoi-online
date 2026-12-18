import { RING } from './config'

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (t) => t * t * (3 - 2 * t)

/**
 * Trạng thái hiệu ứng nhẫn tại thời điểm cuộn hiện tại – dùng chung cho ảnh nhẫn (RingPhoto) và nhẫn 3D (RingOverlay).
 *  t: 0 → 1  từ lúc bắt đầu xoay (tiêu đề lịch hiện ở mép dưới) tới lúc nhẫn đáp xuống ngày cưới
 *  u: 0 → 1  sau khi ngày cưới cuộn quá nửa màn hình (nhẫn rời ngày, phóng to rồi mờ dần)
 *  fadeIn: 0 → 1  nhẫn hiện dần khi bắt đầu cuộn
 * Trả về null nếu chưa có trang lịch trong DOM.
 */
export function readRingState(reduced) {
  const target = document.querySelector('[data-ring-target]')
  const stage = document.querySelector('.stage')
  if (!target || !stage) return null
  // Vùng nhìn thực (không tính thanh cuộn) – phải trùng với lớp fixed 100% để toạ độ khớp
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight
  const c = target.getBoundingClientRect()
  const cx = c.left + c.width / 2
  const cy = c.top + c.height / 2
  const st = stage.getBoundingClientRect()
  const y = window.scrollY
  const cellPageY = cy + y // toạ độ y của ô ngày trên trang (không đổi khi cuộn)

  const startScroll = RING.startAt * vh
  const title = document.querySelector('[data-ring-start]')
  const spinScroll = title ? Math.max(startScroll, title.getBoundingClientRect().top + y - RING.spinAt * vh) : startScroll
  const landScroll = cellPageY - RING.landAt * vh
  const zoom = c.width / RING.cellW
  const releaseY = RING.releaseRows * RING.rowH * zoom // vị trí (px) của ô ngày lúc nhẫn bắt đầu rời đi
  const releaseScroll = cellPageY - releaseY

  return {
    vw, vh, c, cx, cy, y, releaseY,
    zoom,
    colX: st.left + st.width / 2,
    t: reduced ? 1 : clamp((y - spinScroll) / Math.max(1, landScroll - spinScroll)),
    u: reduced ? 0 : clamp((y - releaseScroll) / (RING.exitDist * vh)),
    fadeIn: reduced ? 1 : clamp((y - startScroll) / (RING.fade * vh)),
  }
}

/** Vị trí (tâm) và bán kính lỗ nhẫn trên màn hình ở giai đoạn đứng yên + rơi xuống ngày cưới (u = 0). */
export function flightPose(s) {
  const e = smooth(s.t)
  return {
    px: lerp(s.colX, s.cx, e),
    py: lerp(RING.startY * s.vh, s.cy, e),
    radius: lerp(RING.startR, RING.endR, e),
  }
}
