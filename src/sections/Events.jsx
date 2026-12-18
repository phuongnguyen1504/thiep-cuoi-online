import Abs from '../components/Abs'
import Txt from '../components/Txt'
import Section from '../components/Section'
import { Pin } from '../components/Icons'
import { formatDate, parseDate } from '../lib/utils'

const CARD_TOP = 5
const CARD_STEP = 366.5 // khoảng cách giữa hai thẻ

/** Một thẻ sự kiện; mọi toạ độ bên trong tính từ mép trên của thẻ (y = 0). */
function EventCard({ ev, top, wedding }) {
  const date = formatDate(wedding.dateFormat, parseDate(ev.date || wedding.date))
  const at = (y) => top + y
  return (
    <>
      <Abs top={top} left={16} w={388} h={331} className="card" />
      <Txt size={16} bold upper top={at(21)} anim="zoomIn">{ev.title}</Txt>
      <Txt size={14} upper top={at(47)} anim="fadeIn">
        {ev.timePrefix} <b>{ev.time}</b>
      </Txt>
      <Abs top={at(86)} left={141.5} w={137} className="rule" />
      <Txt size={20} bold upper top={at(87.5)} anim="zoomIn">{date}</Txt>
      <Abs top={at(117)} left={141.5} w={137} className="rule" />
      <Txt size={12} upper top={at(126)} left={16} w={388} anim="fadeIn">{ev.lunarDate}</Txt>
      <Abs top={at(163.5)} left={200} w={20} h={28} anim="zoomIn"><Pin /></Abs>
      <Txt font="pinyon" size={28} top={at(205.5)} anim="fadeIn">{ev.venue}</Txt>
      <Txt size={12} upper top={at(244.5)} anim="fadeIn">{ev.address}</Txt>
      <Abs as="a" top={at(274.5)} left={120} w={180} h={26} anim="pulse" className="btn btn-outline" href={ev.mapUrl} target="_blank" rel="noopener noreferrer">
        {ev.mapButton}
      </Abs>
    </>
  )
}

export default function Events({ events, wedding }) {
  return (
    <Section h={735}>
      {events.map((ev, i) => (
        <EventCard key={ev.title} ev={ev} wedding={wedding} top={CARD_TOP + i * CARD_STEP} />
      ))}
    </Section>
  )
}
