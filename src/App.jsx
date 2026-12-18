import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import content from './content'
import useStageScale from './hooks/useStageScale'
import { asset } from './lib/utils'
import Hero from './sections/Hero'
import Countdown from './sections/Countdown'
import Calendar from './sections/Calendar'
import Invitation from './sections/Invitation'
import Events from './sections/Events'
import Album from './sections/Album'
import Rsvp from './sections/Rsvp'
import Gift from './sections/Gift'
import Thanks from './sections/Thanks'
import Footer from './sections/Footer'
import MusicButton from './components/MusicButton'
import ThanksModal from './components/ThanksModal'
import Butterflies from './components/Butterflies'

// three.js chỉ tải khi khách bắt đầu cuộn, để màn đầu vào nhanh
import RingPhoto from './ring/RingPhoto'
const RingOverlay = lazy(() => import('./ring/RingOverlay'))

export default function App() {
  const { pageRef, zoom, col, stageHeight } = useStageScale()
  const [thanksOpen, setThanksOpen] = useState(false)
  const [ringWanted, setRingWanted] = useState(false)
  const [ringFailed, setRingFailed] = useState(false)
  const onRingFail = useCallback(() => setRingFailed(true), [])
  const c = content

  useEffect(() => {
    const want = () => setRingWanted(true)
    window.addEventListener('scroll', want, { once: true, passive: true })
    return () => window.removeEventListener('scroll', want)
  }, [])

  useEffect(() => {
    document.title = c.meta.title
  }, [c.meta.title])

  const cssVars = { '--zoom': zoom, '--col': `${col}px`, '--backdrop': `url("${asset(c.hero.background)}")` }

  return (
    <div style={cssVars}>
      <div className="backdrop" aria-hidden="true" />
      <div className="stage" style={{ height: stageHeight }}>
        <main className="page" ref={pageRef}>
          <Hero hero={c.hero} wedding={c.wedding} />
          <Countdown countdown={c.countdown} countdownTo={c.wedding.countdownTo} />
          <Calendar calendar={c.calendar} weddingDate={c.wedding.date} />
          <Invitation invitation={c.invitation} />
          <Events events={c.events} wedding={c.wedding} />
          <Album album={c.album} />
          <Rsvp rsvp={c.rsvp} onDone={() => setThanksOpen(true)} />
          <Gift gift={c.gift} />
          <Thanks thanks={c.thanks} />
          <Footer footer={c.footer} />
        </main>
      </div>
      <Butterflies count={5} />
      <RingPhoto />
      {ringWanted && !ringFailed && (
        <Suspense fallback={null}>
          <RingOverlay onFail={onRingFail} />
        </Suspense>
      )}
      <MusicButton music={c.music} />
      {thanksOpen && <ThanksModal rsvp={c.rsvp} onClose={() => setThanksOpen(false)} />}
    </div>
  )
}
