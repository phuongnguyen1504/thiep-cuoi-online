import Txt from '../components/Txt'
import Photo from '../components/Photo'
import Section from '../components/Section'

const COL_X = [10, 214]
const FIRST_Y = 77
const ROW_STEP = 300

/** Ảnh dọc xếp 2 cột; ảnh cuối cùng là ảnh ngang chiếm cả hàng. */
export default function Album({ album }) {
  const grid = album.photos.slice(0, -1)
  const wide = album.photos[album.photos.length - 1]
  const wideTop = FIRST_Y + Math.ceil(grid.length / 2) * ROW_STEP

  return (
    <Section h={wideTop + 268 + 10}>
      <Txt font="script" size={40} top={0} anim="fadeIn">{album.title}</Txt>
      {grid.map((src, i) => (
        <Photo key={src} src={src} top={FIRST_Y + Math.floor(i / 2) * ROW_STEP} left={COL_X[i % 2]} w={196} h={292} r={12} anim="zoomIn" />
      ))}
      {wide && <Photo src={wide} top={wideTop} left={10} w={400} h={268} r={12} anim="zoomIn" />}
    </Section>
  )
}
