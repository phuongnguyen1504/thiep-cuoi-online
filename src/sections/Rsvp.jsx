import { useState } from 'react'
import Abs from '../components/Abs'
import Txt from '../components/Txt'
import Section from '../components/Section'

const FIELD_STEP = 50.33

/** Gửi dữ liệu: tới `endpoint` nếu có, không thì lưu tạm vào localStorage của khách. */
async function submitRsvp(endpoint, data) {
  if (endpoint) {
    await fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data),
    }).catch(() => {})
    return
  }
  try {
    const list = JSON.parse(localStorage.getItem('rsvp') || '[]')
    localStorage.setItem('rsvp', JSON.stringify([...list, data]))
  } catch {
    /* localStorage bị chặn: bỏ qua */
  }
}

function Field({ field, top }) {
  return (
    <Abs top={top} left={0} w={354} h={35} className="field">
      {field.type === 'select' ? (
        <>
          <select name={field.name} aria-label={field.placeholder} required defaultValue="">
            <option value="" disabled>{field.placeholder}</option>
            {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          <span className="chevron" />
        </>
      ) : (
        <input type="text" name={field.name} placeholder={field.placeholder} aria-label={field.placeholder} required />
      )}
    </Abs>
  )
}

/** Form xác nhận tham dự + gửi lời chúc. `onDone` được gọi sau khi gửi xong (để mở popup cảm ơn). */
export default function Rsvp({ rsvp, onDone }) {
  const [sending, setSending] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    setSending(true)
    await submitRsvp(rsvp.endpoint, { ...Object.fromEntries(new FormData(form)), time: new Date().toISOString() })
    setSending(false)
    form.reset()
    onDone()
  }

  return (
    <Section h={348}>
      <Txt font="tinos" size={12} upper top={31} h={36} anim="fadeIn">{rsvp.message}</Txt>
      <Abs as="form" top={89} left={33} w={354} h={236} onSubmit={onSubmit}>
        {rsvp.fields.map((f, i) => <Field key={f.name} field={f} top={i * FIELD_STEP} />)}
        <Abs as="button" type="submit" top={201} left={0} w={354} h={35} className="btn btn-solid" disabled={sending}>
          {rsvp.button}
        </Abs>
      </Abs>
    </Section>
  )
}
