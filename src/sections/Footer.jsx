import Txt from '../components/Txt'
import Section from '../components/Section'

export default function Footer({ footer }) {
  return (
    <Section h={52}>
      <Txt font="tinos" size={16} upper ls={1} top={14}>{footer.text}</Txt>
    </Section>
  )
}
