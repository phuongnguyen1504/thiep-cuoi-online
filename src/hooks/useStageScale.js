import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export const DESIGN_WIDTH = 420 // bề rộng thiết kế mobile (px)

/** Bề rộng cột thiệp: bằng màn hình trên điện thoại, cố định 480/520px trên tablet/PC. */
const columnWidth = (vw) => (vw <= 480 ? vw : vw < 1024 ? 480 : 520)

/**
 * Thiệp được vẽ ở 420px rồi phóng to bằng transform: scale.
 * Trả về { pageRef, zoom, col, stageHeight } để App đặt khung vừa khít.
 */
export default function useStageScale() {
  const pageRef = useRef(null)
  const [col, setCol] = useState(() => columnWidth(document.documentElement.clientWidth))
  const [pageHeight, setPageHeight] = useState(0)

  useEffect(() => {
    const onResize = () => setCol(columnWidth(document.documentElement.clientWidth))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useLayoutEffect(() => {
    const node = pageRef.current
    const ro = new ResizeObserver(() => setPageHeight(node.offsetHeight)) // lịch 6 hàng, font load...
    ro.observe(node)
    return () => ro.disconnect()
  }, [])

  const zoom = col / DESIGN_WIDTH
  return { pageRef, zoom, col, stageHeight: Math.ceil(pageHeight * zoom) }
}
