import Abs from '../components/Abs'
import Txt from '../components/Txt'
import Section from '../components/Section'
import { Heart } from '../components/Icons'
import { buildMonth } from '../lib/calendar'
import { formatDate, parseDate } from '../lib/utils'

const GRID = { left: 35, cellW: 50, headTop: 78, rowsTop: 120, rowH: 31 }

/** Lịch tháng tự sinh từ ngày cưới. Ngày cưới có trái tim đập (nằm trong lỗ nhẫn khi nhẫn 3D đáp xuống – xem RingOverlay). */
export default function Calendar({ calendar, weddingDate }) {
  const date = parseDate(weddingDate)
  const { offset, days, rows } = buildMonth(date)
  const extraRows = Math.max(0, rows - 5) // tháng 6 hàng thì kéo dài màn

  return (
    <Section h={283 + extraRows * GRID.rowH}>
      <Txt font="script" size={36} lh={2} top={2} anim="zoomIn" data-ring-start>{formatDate(calendar.titleFormat, date)}</Txt>

      <Abs top={GRID.headTop} left={GRID.left} w={GRID.cellW * 7} className="cal-grid">
        {calendar.weekdays.map((w) => (
          <div className="cal-cell" key={w}>{w}</div>
        ))}
      </Abs>

      <Abs top={GRID.rowsTop} left={GRID.left} w={GRID.cellW * 7} className="cal-grid cal-days" style={{ gridAutoRows: GRID.rowH }}>
        {Array.from({ length: offset }, (_, i) => <div key={`blank-${i}`} />)}
        {days.map((d) => {
          const isWedding = d === date.getDate()
          return (
            <div className={`cal-cell ${isWedding ? 'is-wedding' : ''}`} key={d} {...(isWedding && { 'data-ring-target': true })}>
              {isWedding && (
                <Abs top={-3} left={9} w={32} h={27} anim="pulse" dur={1} loop className="cal-heart"><Heart /></Abs>
              )}
              {d}
            </div>
          )
        })}
      </Abs>
    </Section>
  )
}
