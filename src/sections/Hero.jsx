import Abs from '../components/Abs'
import Txt from '../components/Txt'
import Photo from '../components/Photo'
import Section from '../components/Section'
import usePreload from '../hooks/usePreload'
import { asset, formatDate, parseDate } from '../lib/utils'

const fade = 'linear-gradient(0deg, #840b1e 11%, rgba(255,255,255,0) 86%)'

/** Màn mở đầu: ảnh bìa, tên cô dâu chú rể và hai cánh cửa mở ra khi tải xong. */
export default function Hero({ hero, wedding }) {
  const ready = usePreload([asset(hero.background), asset(hero.decor)])
  const date = formatDate(wedding.dateFormat, parseDate(wedding.date))

  return (
    <Section h={780}>
      <Photo src={hero.flower} top={590} left={180} w={39} h={133} style={{ rotate: '279deg' }} />
      <Photo src={hero.flower} top={588} left={193} w={42} h={144} style={{ rotate: '261deg' }} />
      <Photo src={hero.background} top={-42} h={630} />
      <Abs top={246.5} h={383} style={{ background: fade }} />
      <Abs top={280.5} h={313} style={{ background: fade }} />

      <Txt font="script" size={40} top={521.5} anim="zoomIn">{hero.names}</Txt>
      <Txt size={16} ls={1} lh={1.4} upper top={588} anim="fadeInUp">{date}</Txt>
      <Txt size={16} ls={1} lh={1.4} upper top={495} anim="fadeInDown">{hero.subtitle}</Txt>
      <Txt size={16} upper top={722.5} anim="zoomIn">{hero.tagline}</Txt>

      {/* Hai cánh cửa: đóng kín cho tới khi ảnh tải xong, rồi trượt ra hai bên */}
      <Abs left={-210} w={210} h={780} className={`door door-left ${ready ? 'open' : ''}`} />
      <Abs left={420} w={259} h={780} className={`door-right-wrap ${ready ? 'open' : ''}`}>
        <div className="door" style={{ position: 'absolute', left: 49, width: 210, height: 780 }} />
        <Photo src={hero.decor} top={306} left={0} w={98} h={99} />
      </Abs>
    </Section>
  )
}
