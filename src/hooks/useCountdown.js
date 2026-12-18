import { useEffect, useState } from 'react'

const remaining = (target) => Math.max(0, Math.floor((target - Date.now()) / 1000))

/** Trả về { day, hour, minute, second } còn lại tới `target` (ISO string), cập nhật mỗi giây. */
export default function useCountdown(targetISO) {
  const target = new Date(targetISO).getTime()
  const [s, setS] = useState(() => remaining(target))
  useEffect(() => {
    const id = setInterval(() => setS(remaining(target)), 1000)
    return () => clearInterval(id)
  }, [target])
  return { day: Math.floor(s / 86400), hour: Math.floor((s % 86400) / 3600), minute: Math.floor((s % 3600) / 60), second: s % 60 }
}
