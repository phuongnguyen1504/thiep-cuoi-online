import { asset } from '../lib/utils'

/** Popup cảm ơn hiện sau khi khách gửi lời chúc. */
export default function ThanksModal({ rsvp, onClose }) {
  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ backgroundImage: `url("${asset(rsvp.thankImage)}")` }}>
        <button type="button" className="modal-close" aria-label="Đóng" onClick={onClose}>&times;</button>
        <div className="modal-text">
          <div className="modal-title">{rsvp.thankTitle}</div>
          <div className="modal-msg">{rsvp.thankMessage}</div>
        </div>
      </div>
    </div>
  )
}
