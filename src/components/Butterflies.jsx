import { useEffect, useMemo, useRef } from 'react'

// [giữa cánh, mép cánh, viền/thân, đốm]
const PALETTES = [
  ['#ffc46b', '#ef7d1f', '#2b1408', '#fff6e0'], // cam kiểu monarch
  ['#ffe1ea', '#ec8fb0', '#5b1b33', '#ffffff'], // hồng phấn
  ['#fff3c2', '#e9b13d', '#4a3008', '#fffdf2'], // vàng kim
  ['#f3edff', '#a996e2', '#2f2352', '#ffffff'], // tím nhạt
  ['#ffe9d6', '#f1a07a', '#4d2012', '#fffaf2'], // đào
]

const rnd = (a, b) => a + Math.random() * (b - a)
const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Cánh bên phải, gốc cánh nằm ở thân (0,0); đầu bướm hướng lên (-y)
const FORE = 'M1.5 -3C2 -20 17 -37 32 -30C39 -25 37 -14 29 -8C21 -3 10 -1 1.5 0Z'
const HIND = 'M1.5 0C14 -2 28 2 30 11C31 17 25 21 21 20C21 26 16 32 12 29C6 25 3 14 1.5 6Z'

function Butterfly({ uid, palette: [mid, edge, line, dot] }) {
  const g = `bfg-${uid}`
  const side = (
    <>
      {[FORE, HIND].map((d, i) => (
        <g key={i}>
          <path d={d} fill={`url(#${g})`} />
          <clipPath id={`${g}-c${i}`}><path d={d} /></clipPath>
          <path d={d} fill="none" stroke={line} strokeWidth="5.5" clipPath={`url(#${g}-c${i})`} /> {/* viền đậm phía trong mép cánh */}
        </g>
      ))}
      {/* gân cánh */}
      <path d="M3 -3C12 -10 20 -17 29 -24M3 -2C13 -5 24 -9 34 -15M3 2C12 2 20 5 27 11M3 3C8 9 12 17 12 25" stroke={line} strokeWidth=".6" opacity=".45" fill="none" />
      {/* ánh sáng trên cánh trước */}
      <path d="M4 -5C8 -18 18 -28 28 -28C20 -22 12 -14 6 -3Z" fill="#fff" opacity=".28" />
      {/* đốm sáng dọc mép cánh */}
      {[[31, -25], [34.5, -19], [33, -12.5], [26.5, -31.5], [27.5, 14.5], [23, 22]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i < 3 ? 1.5 : 1.2} fill={dot} opacity=".95" />
      ))}
    </>
  )
  return (
    <svg viewBox="-38 -40 76 76" width="100%" height="100%" overflow="visible">
      <defs>
        <radialGradient id={g} cx="0" cy="0" r="1.15" fx="0" fy="0" gradientUnits="objectBoundingBox">
          <stop offset="0" stopColor={mid} />
          <stop offset=".55" stopColor={mid} />
          <stop offset="1" stopColor={edge} />
        </radialGradient>
      </defs>
      <g className="bf-wing"><g>{side}</g></g>
      <g className="bf-wing"><g transform="scale(-1 1)">{side}</g></g>
      <ellipse cx="0" cy="1" rx="2.1" ry="13" fill={line} />
      <circle cx="0" cy="-13" r="2.6" fill={line} />
      <path d="M-.9 -14.5C-3 -23-6 -27-10 -28M.9 -14.5C3 -23 6 -27 10 -28" stroke={line} strokeWidth=".7" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Bướm bay lượn nhẹ phía trên thiệp (lớp fixed, không chặn thao tác). Tắt khi bật "giảm chuyển động".
 * Mỗi con có một hướng bay và quay đầu dần theo hướng đó nên luôn bay tới trước, không bao giờ lùi.
 */
export default function Butterflies({ count = 5 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        palette: PALETTES[i % PALETTES.length],
        size: rnd(42, 60),
        speed: rnd(30, 48), //          px/giây
        flap: rnd(0.22, 0.32), //       giây cho một lần cánh khép/mở
        a1: rnd(0.35, 0.6), f1: rnd(0.5, 0.9), p1: rnd(0, 6.28), //  hai nhịp rẽ lệch nhau → đường bay không lặp
        a2: rnd(0.2, 0.4), f2: rnd(1.3, 2.1), p2: rnd(0, 6.28),
      })),
    [count],
  )
  const outer = useRef([]) // vị trí
  const inner = useRef([]) // hướng đầu

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const vw0 = document.documentElement.clientWidth
    const vh0 = window.innerHeight
    const st = items.map((b) => ({ x: rnd(0, vw0), y: rnd(0.08, 0.9) * vh0, th: rnd(0, 6.28) }))
    let last = performance.now()
    let raf = 0
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (document.hidden) return
      const vw = document.documentElement.clientWidth
      const vh = window.innerHeight
      const t = now / 1000
      items.forEach((b, i) => {
        const s = st[i]
        // rẽ cong nhẹ (rad/giây): tổng hai sóng lệch nhịp
        let turn = b.a1 * Math.sin(t * b.f1 + b.p1) + b.a2 * Math.sin(t * b.f2 + b.p2)
        // ra khỏi màn hình thì quay đầu dần về phía giữa (vẫn là quay đầu rồi bay, không lùi)
        const m = 24
        if (s.x < -m || s.x > vw + m || s.y < -m || s.y > vh + m) {
          turn += wrapPi(Math.atan2(vh / 2 - s.y, vw / 2 - s.x) - s.th) * 2.2
        }
        s.th += turn * dt
        const v = b.speed * (1 + 0.3 * Math.sin((t * Math.PI * 2) / (b.flap * 4))) // hơi nhanh/chậm theo nhịp vỗ cánh
        s.x += Math.cos(s.th) * v * dt
        s.y += Math.sin(s.th) * v * dt
        outer.current[i].style.transform = `translate3d(${s.x - b.size / 2}px, ${s.y - b.size / 2}px, 0)`
        inner.current[i].style.transform = `rotate(${s.th + Math.PI / 2}rad)` // hình vẽ quay đầu lên trên
      })
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [items])

  return (
    <div className="butterflies" aria-hidden="true">
      {items.map((b, i) => (
        <div key={b.id} className="bf-pos" ref={(el) => (outer.current[i] = el)} style={{ width: b.size, height: b.size }}>
          <div className="bf-body" ref={(el) => (inner.current[i] = el)} style={{ '--flap': `${b.flap}s` }}>
            <Butterfly uid={b.id} palette={b.palette} />
          </div>
        </div>
      ))}
    </div>
  )
}
