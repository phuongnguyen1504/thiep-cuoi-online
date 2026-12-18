import { lazy, Suspense } from 'react'
import Abs from '../components/Abs'
import Txt from '../components/Txt'
import Photo from '../components/Photo'
import Section from '../components/Section'

// three.js được tải riêng (cùng gói với nhẫn trên lịch)
const ThanksRing = lazy(() => import('../ring/ThanksRing'))

export default function Thanks({ thanks }) {
  return (
    <Section h={460} bg="#fff">
      <Photo src={thanks.photo} top={-1} h={467} pos="50% 86%" />
      <Abs top={198} h={194} style={{ background: 'rgba(132,11,30,.5)' }} />
      <Abs top={170} left={316} w={100} h={100} style={{ pointerEvents: 'none' }}>
        <Suspense fallback={null}><ThanksRing /></Suspense>
      </Abs>
      <Txt font="mtd" size={20} top={260.5} left={8} w={404} anim="fadeInUp">{thanks.message}</Txt>
      <Txt font="mtd" size={40} lh={2} top={199} anim="zoomIn">{thanks.title}</Txt>
    </Section>
  )
}
