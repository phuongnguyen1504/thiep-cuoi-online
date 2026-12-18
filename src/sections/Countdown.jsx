import Abs from '../components/Abs'
import Photo from '../components/Photo'
import Section from '../components/Section'
import useCountdown from '../hooks/useCountdown'
import { pad } from '../lib/utils'

const UNITS = ['day', 'hour', 'minute', 'second']

export default function Countdown({ countdown, countdownTo }) {
  const left = useCountdown(countdownTo)
  return (
    <Section h={510}>
      <Photo src={countdown.photo} top={81} left={56} w={308} h={410} r={12} pos="center bottom" anim="flipInY" dur={2} />
      <Abs top={-21} left={60} w={300} h={80} className="countdown" aria-label="Đếm ngược đến ngày cưới">
        {UNITS.map((u) => (
          <div className="countdown-item" key={u}>
            <div>{pad(left[u])}</div>
            <div className="countdown-label">{countdown.labels[u]}</div>
          </div>
        ))}
      </Abs>
    </Section>
  )
}
