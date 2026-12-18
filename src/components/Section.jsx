/** Một "màn" của thiệp: rộng 420px, cao `h`, nền `bg`. Con bên trong dùng toạ độ tương đối với màn này. */
export default function Section({ h, bg = '#840b1e', children }) {
  return (
    <section className="section" style={{ height: h, background: bg }}>
      {children}
    </section>
  )
}
