import { useId } from 'react'
import { carShape, type CarShape, type Pt, type WheelStyle } from '@/config/carShapes'

const VIEW_W = 620
const VIEW_H = 232
const GROUND = 204
/** Wheel centre height, tyre radius and wheel-arch radius (cm = drawing units) */
const HUB = 36
const TYRE = 35.5
const ARCH = 41

const f = (n: number) => n.toFixed(1)

function build(s: CarShape) {
  const xs = s.outline.flat().map((p) => p[0])
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2
  const X = (x: number) => VIEW_W / 2 + x - mid
  const Y = (y: number) => GROUND - y
  const P = ([x, y]: Pt) => `${f(X(x))} ${f(Y(y))}`
  /** Smooth curve through the points (Catmull-Rom as béziers); `first` = M or L */
  const run = (p: Pt[], first: string) =>
    p.slice(0, -1).reduce((d, b, i) => {
      const [a, c, e] = [p[Math.max(0, i - 1)], p[i + 1], p[Math.min(p.length - 1, i + 2)]]
      return `${d}C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${P(c)}`
    }, `${first}${P(p[0])}`)
  const runs = (r: Pt[][]) => r.map((p, i) => run(p, i ? 'L' : 'M')).join('')
  const poly = (p: Pt[]) => `M${p.map(P).join('L')}Z`

  const under = 22
  const reach = Math.sqrt(ARCH ** 2 - (HUB - under) ** 2)
  const arch = (x: number) => `L${P([x + reach, under])}A${ARCH} ${ARCH} 0 1 0 ${P([x - reach, under])}`
  const top = s.outline.slice(1, -1)
  const lampTip = s.lamp.reduce((a, b) => (b[0] > a[0] ? b : a))
  const tailTip = s.tail.reduce((a, b) => (b[0] < a[0] ? b : a))
  return {
    X,
    Y,
    body: `${runs(s.outline)}${arch(s.wheelbase)}${arch(0)}Z`,
    top: runs(top),
    glass: `${runs(s.glass)}Z`,
    pillar: poly(s.pillar),
    dividers: (s.dividers ?? []).map(([a, b]) => `M${P(a)}L${P(b)}`).join(''),
    doors: s.doors.map((d) => run(d, 'M')).join(''),
    lamp: poly(s.lamp),
    tail: poly(s.tail),
    dark: s.dark.map(poly).join(''),
    trim: (s.trim ?? []).map(([a, b]) => `M${P(a)}L${P(b)}`).join(''),
    shoulder: run(s.shoulder, 'M'),
    lampTip: { x: X(lampTip[0]), y: Y(lampTip[1]) },
    tailTip: { x: X(tailTip[0]) + 3, y: Y(tailTip[1]) + 4 },
    wheels: [X(0), X(s.wheelbase)],
    width: Math.max(...xs) - Math.min(...xs),
  }
}

/** One spoke in a circle of radius 1 (pointing up), repeated n times */
const SPOKES: Record<WheelStyle, { n: number; light: string; dark?: string }> = {
  blade: { n: 5, light: 'M-.11 -.16L-.3 -.9L.04 -.95L.12 -.2Z', dark: 'M.14 -.25L.12 -.92L.42 -.84Z' },
  fan: { n: 5, light: 'M-.1 -.2L-.42 -.84A.94 .94 0 0 1 .42 -.84L.1 -.2Z', dark: 'M-.05 -.24L-.07 -.9H.07L.05 -.24ZM-.17 -.42L-.27 -.86L-.21 -.88L-.12 -.42ZM.17 -.42L.27 -.86L.21 -.88L.12 -.42Z' },
  star: { n: 5, light: 'M-.55 -.77A.95 .95 0 0 1 -.08 -.94L.1 -.32L-.08 -.24ZM.12 -.94L.24 -.92L.36 -.2L.24 -.16Z' },
  tri: { n: 3, light: 'M-.34 -.24L-.5 -.62L-.2 -.92L.55 -.76L.62 -.6L.3 -.3L.24 -.4L.44 -.62L-.14 -.77L-.34 -.58L-.22 -.26Z' },
  y: { n: 5, light: 'M-.09 -.15L-.09 -.5L-.38 -.87L-.22 -.93L0 -.63L.22 -.93L.38 -.87L.09 -.5L.09 -.15Z' },
  twin: { n: 5, light: 'M-.05 -.18L-.3 -.9L-.15 -.94L.01 -.3L.17 -.94L.3 -.9L.09 -.18Z' },
}

function Wheel({ x, shape }: { x: number; shape: CarShape }) {
  const { n, light, dark } = SPOKES[shape.wheel]
  return (
    <g transform={`translate(${f(x)} ${GROUND - HUB})`}>
      <circle r={TYRE} fill="#0b0c0f" />
      <circle r={TYRE - 1} fill="none" stroke="#2c313a" />
      <circle r={shape.rim + 2.6} fill="none" stroke="#1b1f26" strokeWidth="2" />
      <g className="car-wheel">
        <circle r={shape.rim} fill="#14171d" stroke="#c7ced8" strokeWidth="1.3" />
        <circle r={shape.rim * 0.52} fill="none" stroke="#343b46" strokeWidth="3" />
        <g transform={`scale(${shape.rim})`}>
          {Array.from({ length: n }, (_, i) => (
            <g key={i} transform={`rotate(${(360 / n) * i})`}>
              <path d={light} fill="#dce2ea" />
              {dark && <path d={dark} fill={shape.wheel === 'fan' ? '#14171d' : '#5c6573'} />}
            </g>
          ))}
          <circle r=".17" fill="#1b1f26" stroke="#dce2ea" strokeWidth=".045" />
        </g>
      </g>
    </g>
  )
}

interface Props {
  model: string
  /** Full version: turning wheels, headlight beam, light sweep. Off = small static icon. */
  animated?: boolean
  className?: string
}

/** Clean studio-style side view of a car, drawn from src/config/carShapes.ts */
export function CarArt({ model, animated = false, className }: Props) {
  const uid = useId().replace(/:/g, '')
  const s = carShape(model)
  const g = build(s)
  const id = (n: string) => `${uid}${n}`
  const url = (n: string) => `url(#${id(n)})`
  const { light, base, dark } = s.paint
  const stops = (list: [number, string, number?][]) => list.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a ?? 1} />)

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className={className} aria-hidden focusable="false" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={id('p')} x1="0" y1={GROUND - 150} x2="0" y2={GROUND - 22} gradientUnits="userSpaceOnUse">
          {stops([[0, light], [0.26, base], [0.4, light], [0.5, base], [0.78, dark], [0.9, base], [1, dark]])}
        </linearGradient>
        <linearGradient id={id('g')} x1="0" y1="0" x2=".35" y2="1">
          {stops([[0, '#3d4a5a'], [0.35, '#171c24'], [1, '#0a0c10']])}
        </linearGradient>
        <linearGradient id={id('d')} x1="0" y1="0" x2="0" y2="1">
          {stops([[0, '#2b3038'], [1, '#101216']])}
        </linearGradient>
        <clipPath id={id('c')}>
          <path d={g.body} />
        </clipPath>
        <clipPath id={id('w')}>
          <path d={g.glass} />
        </clipPath>
        {animated && (
          <>
            <linearGradient id={id('b')}>{stops([[0, '#eafff0', 0.55], [0.35, '#d8ffe0', 0.15], [1, '#d8ffe0', 0]])}</linearGradient>
            <linearGradient id={id('s')}>{stops([[0, '#fff', 0], [0.5, '#fff', 0.55], [1, '#fff', 0]])}</linearGradient>
            <radialGradient id={id('h')}>{stops([[0, '#fff'], [0.25, '#eafff0', 0.7], [1, '#d8ffe0', 0]])}</radialGradient>
            <radialGradient id={id('t')}>{stops([[0, '#ff3b3b', 0.7], [1, '#ff3b3b', 0]])}</radialGradient>
            <radialGradient id={id('u')}>{stops([[0, '#71DB3D', 0.55], [1, '#71DB3D', 0]])}</radialGradient>
          </>
        )}
      </defs>

      {animated && <ellipse cx={VIEW_W / 2} cy={GROUND} rx={g.width * 0.6} ry="17" fill={url('u')} />}
      <ellipse cx={VIEW_W / 2} cy={GROUND + 1} rx={g.width * 0.49} ry="4.5" fill="#000" opacity=".7" />

      <g className={animated ? 'car-body' : undefined}>
        {/* Inside of the wheel arches */}
        {g.wheels.map((x) => (
          <circle key={x} cx={x} cy={GROUND - HUB} r={ARCH + 0.5} fill="#050608" />
        ))}
        <rect x={g.wheels[0]} y={GROUND - 40} width={s.wheelbase} height="18" fill="#050608" />

        <path d={g.body} fill={url('p')} />
        <g clipPath={url('c')}>
          {/* Soft light along the shoulder: a few wide see-through strokes instead of a blur filter (much cheaper) */}
          {[13, 8, 3.5].map((w) => (
            <path key={w} d={g.shoulder} fill="none" stroke={light} strokeOpacity=".28" strokeWidth={w} strokeLinecap="round" />
          ))}
          {s.cladding && g.wheels.map((x) => <circle key={x} cx={x} cy={GROUND - HUB} r={ARCH + 3.5} fill="none" stroke="#181b21" strokeWidth="8" />)}
          {!s.cladding && g.wheels.map((x) => <circle key={x} cx={x} cy={GROUND - HUB} r={ARCH + 1.5} fill="none" stroke={dark} strokeOpacity=".75" strokeWidth="3" />)}
          <path d={g.dark} fill={url('d')} />
          <path d={g.top} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2.6" />
        </g>
        <path d={g.doors} fill="none" stroke="#000" strokeOpacity=".42" strokeWidth="1" />
        {s.flap && (
          <rect x={g.X(s.flap[0])} y={g.Y(s.flap[1] + s.flap[3])} width={s.flap[2]} height={s.flap[3]} rx="5" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth=".9" />
        )}

        <path d={g.glass} fill={url('g')} stroke={s.chrome ? '#d9dfe7' : '#07090c'} strokeWidth={s.chrome ? 2.4 : 2} strokeLinejoin="round" />
        <g clipPath={url('w')}>
          <path d={`M${g.X(150)} ${GROUND - 175}l22 0l-46 75l-22 0zM${g.X(60)} ${GROUND - 175}l9 0l-46 75l-9 0z`} fill="#fff" opacity=".07" />
        </g>
        <path d={g.dividers} fill="none" stroke="#07090c" strokeWidth="2.2" />
        <path d={g.pillar} fill={s.chrome ? '#c9d0d9' : '#07090c'} />

        <path d={g.trim} fill="none" stroke="#e6ebf1" strokeWidth="1.5" strokeLinecap="round" />
        {s.handles.map((h) => (
          <rect key={h[0]} x={g.X(h[0])} y={g.Y(h[1])} width="21" height="3.4" rx="1.7" fill={base} stroke="#000" strokeOpacity=".45" strokeWidth=".8" />
        ))}
        {s.badge && <rect x={g.X(s.badge[0])} y={g.Y(s.badge[1])} width="11" height="4" rx="1.6" fill="#14171c" stroke="#cfd6df" strokeWidth=".7" />}
        <path d={`M${f(g.X(s.mirror[0]))} ${f(g.Y(s.mirror[1]))}c-9 -2 -11 -9 -5 -10c8 -2 18 0 20 5c1 4 -2 6 -7 6l-1 5l-4 0z`} fill={base} stroke="#0a0c10" strokeOpacity=".6" strokeWidth=".9" />
        <path d={g.tail} fill="#ff3434" stroke="#3a0508" strokeWidth=".8" strokeLinejoin="round" />
        <path d={g.lamp} fill="#f3fff6" stroke="#10141a" strokeWidth="1.2" strokeLinejoin="round" />

        {animated && (
          <>
            <g clipPath={url('c')}>
              <rect className="car-sweep" x="-130" y="0" width="110" height={VIEW_H} fill={url('s')} />
            </g>
            <path className="car-trace" d={g.body} pathLength={1} fill="none" stroke="#A6EA82" strokeWidth="2" />
          </>
        )}
      </g>

      {g.wheels.map((x) => (
        <Wheel key={x} x={x} shape={s} />
      ))}

      {animated && (
        <g className="car-lights">
          <path d={`M${g.lampTip.x} ${g.lampTip.y - 3}l420 -22V${GROUND + 14}L${g.lampTip.x} ${g.lampTip.y + 7}Z`} fill={url('b')} />
          <circle cx={g.lampTip.x - 8} cy={g.lampTip.y - 2} r="34" fill={url('h')} />
          <circle cx={g.tailTip.x} cy={g.tailTip.y} r="28" fill={url('t')} />
        </g>
      )}
    </svg>
  )
}
