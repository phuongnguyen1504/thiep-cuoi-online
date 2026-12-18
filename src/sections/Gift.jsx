import Abs from '../components/Abs'
import Txt from '../components/Txt'
import Photo from '../components/Photo'
import Section from '../components/Section'

export default function Gift({ gift }) {
  const info = { font: 'tinos', size: 12, upper: true, align: 'left', left: 208, w: 163, anim: 'fadeIn' }
  return (
    <Section h={306}>
      <Abs top={80.5} left={33} w={354} h={173} className="card card-outline" />
      <Photo src={gift.qr} top={89} left={42} w={156} h={156} r={6} imgStyle={{ height: 231, marginTop: -55 }} />
      <Txt {...info} top={98.5}>{gift.accountName}</Txt>
      <Abs top={121.5} left={208} w={163} className="rule" />
      <Txt {...info} top={136.5}>{gift.bank}</Txt>
      <Txt {...info} top={188} h={54}>{gift.message}</Txt>
      <Txt font="script" size={36} top={14} anim="fadeIn">{gift.title}</Txt>
    </Section>
  )
}
