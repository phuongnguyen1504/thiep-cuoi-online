import Abs from './Abs'
import { asset } from '../lib/utils'

/** Ảnh định vị tuyệt đối, tự cắt theo khung (object-fit: cover). r: bo góc, pos: object-position. */
export default function Photo({ src, r, pos = "center", alt = "", imgStyle, style, ...abs }) {
  return (
    <Abs style={{ overflow: 'hidden', borderRadius: r, ...style }} {...abs}>
      <img className="photo" src={asset(src)} alt={alt} style={{ objectPosition: pos, ...imgStyle }} />
    </Abs>
  )
}
