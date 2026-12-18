import useInView from '../hooks/useInView'

/**
 * Khối định vị tuyệt đối theo toạ độ thiết kế 420px (đơn vị px).
 *  - top/left/w/h: vị trí & kích thước
 *  - loop: lặp vô hạn hiệu ứng anim (vd trái tim đập)
 *  - anim: tên hiệu ứng xuất hiện khi cuộn tới (xem styles/animations.css), dur: thời lượng (s)
 */
export default function Abs({ top = 0, left = 0, w = 420, h, anim, dur, loop, as: Tag = 'div', className = '', style, children, ...rest }) {
  const [ref, seen] = useInView(!!anim)
  const cls = ['abs', anim && 'reveal', anim && seen && `in anim-${anim}`, className].filter(Boolean).join(' ')
  const css = { top, left, width: w, height: h, ...(dur && { '--dur': `${dur}s` }), ...(loop && { animationIterationCount: 'infinite' }), ...style }
  return (
    <Tag ref={ref} className={cls} style={css} {...rest}>
      {children}
    </Tag>
  )
}
