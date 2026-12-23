import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '@/hooks/useLang'
import { site } from '@/config/site'
import { winterNow } from '@/config/season'
import { LogoSnow } from './LogoSnow'

interface Props {
  className?: string
  showTag?: boolean
  /** Header: the car line drives in over the letters, a light passes now and then, and it snows in winter */
  animated?: boolean
}

/** EVStyle wordmark from the real logo + a small "ARMENIA" locator */
export function Logo({ className = '', showTag = true, animated = false }: Props) {
  const { to } = useLang()
  // After hydration: the pre-rendered page can't know the visitor's date
  const [snow, setSnow] = useState(false)
  useEffect(() => setSnow(animated && winterNow()), [animated])

  // Mouse over: one full shake (car revs, snow slides off), then the snow starts piling up again.
  // Runs to the end on its own, so moving the mouse in and out can't cut or restart it.
  const [shaking, setShaking] = useState(false)
  const [pile, setPile] = useState(0)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const shake = () => {
    if (!animated || shaking) return
    setShaking(true)
    timer.current = window.setTimeout(() => {
      setShaking(false)
      setPile((n) => n + 1)
    }, 650)
  }

  const size = 'h-9 w-auto sm:h-10'
  return (
    <Link to={to('/')} className={`logo group inline-flex items-end gap-2 ${className}`} aria-label={site.brandFull} onPointerEnter={(e) => e.pointerType === 'mouse' && shake()}>
      {animated ? (
        <span className={`relative block shrink-0 ${shaking ? 'is-shaking' : ''}`}>
          {/* The same picture twice: letters (lower part) and the car line (upper part) */}
          <img src="/images/logo.webp" alt={site.brand} width={400} height={145} className={`logo-letters ${size}`} decoding="async" />
          <span className="logo-rev absolute inset-0">
            <img src="/images/logo.webp" alt="" width={400} height={145} className={`logo-car ${size}`} decoding="async" />
          </span>
          <span className="logo-shine" aria-hidden />
          {snow && <LogoSnow pile={pile} />}
        </span>
      ) : (
        <img src="/images/logo.webp" alt={site.brand} width={400} height={145} className={size} decoding="async" />
      )}
      {showTag && (
        <span className="mb-[3px] hidden text-[10px] font-semibold uppercase tracking-[0.28em] text-mist-500 transition-colors group-hover:text-mist-300 sm:inline">
          Armenia
        </span>
      )}
    </Link>
  )
}
