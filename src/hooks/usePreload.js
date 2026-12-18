import { useEffect, useState } from 'react'

/** true khi đã tải xong các ảnh (hoặc sau `timeout` ms) – để hiệu ứng mở cửa không bị nháy ảnh nền. */
export default function usePreload(urls, timeout = 400) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let left = urls.length
    const done = () => setReady(true)
    const timer = setTimeout(done, timeout)
    urls.forEach((u) => {
      const img = new Image()
      img.onload = img.onerror = () => --left <= 0 && done()
      img.src = u
    })
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return ready
}
