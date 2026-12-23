import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { MODELS } from '@/config/catalog'
import { useModelName } from '@/hooks/useModelName'
import { CarArt } from './CarArt'

interface Props {
  value: string | null
  label: string
  /** Home page: buttons that switch the stage */
  onSelect?: (id: string) => void
  /** Catalogue: real links to each model's page */
  linkTo?: (id: string) => string
  className?: string
}

/** Row of small cars to pick a model (scrolls sideways on phones) */
export function ModelRail({ value, label, onSelect, linkTo, className = '' }: Props) {
  const modelName = useModelName()
  const rail = useRef<HTMLUListElement>(null)

  // Keep the chosen car visible in the row without moving the page
  useEffect(() => {
    const ul = rail.current
    const li = ul?.querySelector<HTMLElement>('[data-on]')
    if (ul && li) ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2, behavior: 'smooth' })
  }, [value])

  return (
    <ul ref={rail} aria-label={label} className={`no-scrollbar relative flex snap-x gap-2.5 overflow-x-auto py-1 lg:grid lg:auto-cols-fr lg:grid-flow-col ${className}`}>
      {MODELS.map(({ id }) => {
        const on = value === id
        const cls = `group block w-full rounded-2xl border px-2 pb-2.5 pt-3 text-center transition-all duration-300 ${
          on ? 'border-ev/60 bg-ev/10' : 'border-white/[0.07] bg-night-850 hover:border-white/20'
        }`
        const inner = (
          <>
            <CarArt
              model={id}
              className={`w-full transition-all duration-500 ${on ? '' : 'opacity-70 grayscale group-hover:translate-x-1 group-hover:opacity-100 group-hover:grayscale-0'}`}
            />
            <span className={`mt-1.5 block truncate text-xs font-semibold sm:text-[13px] ${on ? 'text-ev' : 'text-mist-300'}`}>{modelName(id)}</span>
          </>
        )
        return (
          <li key={id} data-on={on || undefined} className="w-[8.25rem] shrink-0 snap-center lg:w-auto lg:min-w-0">
            {linkTo ? (
              <Link to={linkTo(id)} replace state={{ keepScroll: true }} aria-current={on ? 'page' : undefined} className={cls}>
                {inner}
              </Link>
            ) : (
              <button type="button" aria-pressed={on} onClick={() => onSelect?.(id)} className={cls}>
                {inner}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
