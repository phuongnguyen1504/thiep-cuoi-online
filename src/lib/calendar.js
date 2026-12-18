/** Các ô của lịch tháng chứa `date`, tuần bắt đầu từ thứ Hai. */
export function buildMonth(date) {
  const y = date.getFullYear()
  const m = date.getMonth()
  const offset = (new Date(y, m, 1).getDay() + 6) % 7 // thứ Hai = 0
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  return {
    offset, // số ô trống đầu tháng
    days: Array.from({ length: daysInMonth }, (_, i) => i + 1),
    rows: Math.ceil((offset + daysInMonth) / 7),
  }
}
