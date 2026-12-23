/** Snow for the logo: flakes fall over it and slowly pile up on the car line and the letters (styles: index.css → "Logo") */

// Top edges of the car line and letters, in pixels of logo.webp (400 × 145)
const CAPS = [
  'M126 13C150 6 168 1 188 1C206 1 218 6 229 12',
  'M246 16C260 14.5 274 16 288 21',
  'M13 44H57',
  'M75 44H84M130 44H139',
  'M163 47Q179 39 195 47',
  'M221 47H230',
  'M255 61H263M293 61H301',
  'M317 42H326',
  'M351 62Q365 57 378 63',
]
// left %, size px, seconds to fall, start offset, sideways drift px
const FLAKES: [number, number, number, number, number][] = [
  [4, 2, 4.6, 0.4, 5], [13, 3, 5.6, 2.9, -4], [22, 2, 4.2, 1.6, 6], [31, 2.5, 5.1, 4.1, -5], [39, 3, 6, 0.9, 4], [47, 2, 4.4, 3.3, -6],
  [55, 2.5, 5.4, 1.9, 5], [63, 2, 4.8, 4.6, 4], [71, 3, 5.8, 2.4, -5], [80, 2, 4.3, 0.1, 6], [88, 2.5, 5.2, 3.7, -4], [96, 2, 4.9, 1.2, -6],
]

/** `pile`: change it to let the snow start piling up from zero */
export function LogoSnow({ pile }: { pile: number }) {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      <svg key={pile} viewBox="0 0 400 145" className="logo-caps absolute inset-0 h-full w-full overflow-visible" fill="none" strokeLinecap="round">
        {CAPS.map((d, i) => (
          <g key={d}>
            <path d={d} stroke="#8DB9DA" transform="translate(0 3)" style={{ animationDelay: `${1 + (i % 4) * 0.7}s` }} />
            <path d={d} stroke="#F4FAFF" style={{ animationDelay: `${1 + (i % 4) * 0.7}s` }} />
          </g>
        ))}
      </svg>
      {FLAKES.map(([left, size, time, delay, drift]) => (
        <i
          key={left}
          className="logo-flake"
          style={{ left: `${left}%`, width: size, height: size, animationDuration: `${time}s`, animationDelay: `${-delay}s`, ['--drift' as string]: `${drift}px` }}
        />
      ))}
    </span>
  )
}
