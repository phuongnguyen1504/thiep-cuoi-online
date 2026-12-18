import { useEffect, useRef, useState } from 'react'
import { MusicOn, MusicOff } from './Icons'
import { asset } from '../lib/utils'

/** Nút bật/tắt nhạc nền; nhạc tự phát ở lần chạm/cuộn đầu tiên của khách. */
export default function MusicButton({ music }) {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const stopAuto = useRef(() => {}) // gỡ listener tự phát (khách đã tự điều khiển)

  const play = () => audio.current?.play().catch(() => {})

  // Như bản gốc: nhạc bắt đầu ở lần chạm đầu tiên (touchstart/mousedown). Trên điện thoại,
  // vuốt để cuộn trang cũng bắt đầu bằng touchstart nên nhạc phát ngay khi khách bắt đầu cuộn.
  useEffect(() => {
    if (!music.autoplay) return
    const events = ['touchstart', 'mousedown']
    const stop = () => events.forEach((ev) => document.removeEventListener(ev, onFirstTouch))
    const onFirstTouch = (e) => {
      if (e.target.closest?.('.music-btn')) return // nút nhạc tự xử lý, tránh bật rồi tắt ngay
      stop()
      play()
    }
    stopAuto.current = stop
    events.forEach((ev) => document.addEventListener(ev, onFirstTouch, { passive: true }))
    return stop
  }, [music.autoplay])

  const toggle = () => {
    stopAuto.current()
    if (audio.current.paused) play()
    else audio.current.pause()
  }

  return (
    <>
      <audio ref={audio} src={asset(music.src)} preload='none' loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type='button' className={`music-btn ${playing ? 'is-playing' : ''}`} onClick={toggle} aria-label='Bật/tắt nhạc'>
        {playing ? <MusicOn /> : <MusicOff />}
      </button>
    </>
  )
}
