const pad = (n, len = 2) => String(n).padStart(len, '0')

/** Đường dẫn tài nguyên trong public/ (an toàn cả khi deploy vào thư mục con). */
export const asset = (path) => (path ? import.meta.env.BASE_URL + path : '')

/** 'YYYY-MM-DD' -> Date (giờ địa phương). */
export const parseDate = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '')
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null
}

/** Thay {YYYY} {MM} {DD} {M} {D} trong mẫu bằng giá trị của ngày `d`. */
export const formatDate = (template, d) =>
  template.replace(/\{(YYYY|MM|DD|M|D)\}/g, (_, t) =>
    ({ YYYY: d.getFullYear(), MM: pad(d.getMonth() + 1), DD: pad(d.getDate()), M: d.getMonth() + 1, D: d.getDate() })[t],
  )

export { pad }
