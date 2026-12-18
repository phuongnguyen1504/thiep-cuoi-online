import { useEffect, useRef, useState } from 'react'

/** Trả về [ref, seen]; `seen` thành true (một lần) khi phần tử lọt vào màn hình. */
export default function useInView(enabled = true) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!enabled || !node || seen) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px 10% 0px' },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [enabled, seen])
  return [ref, seen]
}
