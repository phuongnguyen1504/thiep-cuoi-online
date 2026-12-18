import Txt from '../components/Txt'
import Photo from '../components/Photo'
import Section from '../components/Section'

const Family = ({ family, left }) => (
  <Txt size={14} left={left} w={210} top={436} anim="fadeInUp">
    {`${family.label}\n${family.parent}\n`}
    <i>{family.address.join('\n')}</i>
  </Txt>
)

/** Lời mời + ảnh cô dâu / chú rể + thông tin hai bên gia đình. */
export default function Invitation({ invitation: inv }) {
  return (
    <Section h={609}>
      <Family family={inv.bride} left={0} />
      <Family family={inv.groom} left={210} />
      <Txt size={14} upper top={17} h={42} anim="zoomIn">{inv.intro}</Txt>
      <Photo src={inv.bridePhoto} top={134} left={15} w={188} h={282} r={12} anim="fadeInLeft" />
      <Photo src={inv.groomPhoto} top={134} left={217} w={188} h={282} r={12} pos="center bottom" anim="fadeInRight" />
      <Txt font="script" size={40} top={61} anim="zoomIn">{inv.names}</Txt>
      <Photo src={inv.divider} top={541} left={196} w={28} h={51} />
    </Section>
  )
}
