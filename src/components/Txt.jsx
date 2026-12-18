import Abs from './Abs'

/**
 * Đoạn chữ định vị tuyệt đối.
 *  font: script | lora | pinyon | mtd | tinos      size: px      lh: line-height
 *  ls: letter-spacing (px)   upper: IN HOA   bold   align: center | left
 */
export default function Txt({ font = 'lora', size = 14, align = 'center', upper, bold, ls, lh, style, children, ...pos }) {
  const css = {
    fontSize: size,
    textAlign: align,
    ...(upper && { textTransform: 'uppercase' }),
    ...(bold && { fontWeight: 'bold' }),
    ...(ls && { letterSpacing: ls }),
    ...(lh && { lineHeight: lh }),
    ...style,
  }
  return (
    <Abs className={`txt f-${font}`} style={css} {...pos}>
      {children}
    </Abs>
  )
}
