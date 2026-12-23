import { useTranslation } from 'react-i18next'
import { COLORS } from '@/config/catalog'
import type { Product } from '@/lib/types'

interface Props {
  product: Product
  /** sm = small dots on cards (only colours with a photo can be tapped), md = named buttons on the product page */
  size?: 'sm' | 'md'
  selected: string
  onSelect: (color: string) => void
}

/** Product colours. Tapping one shows the photo in that colour; tapping it again clears the choice. */
export function ColorDots({ product, size = 'sm', selected, onSelect }: Props) {
  const { t } = useTranslation()
  const { colors, colorPhotos } = product
  if (!colors.length) return null
  const pick = (c: string) => onSelect(c === selected ? '' : c)

  if (size === 'md') {
    return (
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('colors.label')}>
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === selected}
            onClick={() => pick(c)}
            className={`flex min-h-11 items-center gap-2 rounded-full border py-1.5 pl-2 pr-3.5 text-sm transition-colors ${c === selected ? 'border-ev bg-ev/10 text-white' : 'border-white/10 text-mist-300 hover:border-white/25'}`}
          >
            <span className="h-6 w-6 rounded-full ring-1 ring-white/25" style={{ background: COLORS[c] ?? '#666' }} aria-hidden />
            {t(`colors.${c}`)}
          </button>
        ))}
      </div>
    )
  }

  const dot = 'block h-3.5 w-3.5 rounded-full ring-offset-2 ring-offset-night-850 transition-shadow'
  return (
    <div className="relative z-10 -mx-1.5 -my-2 flex shrink-0 items-center" role="group" aria-label={t('colors.label')}>
      {colors.map((c) => {
        const name = t(`colors.${c}`)
        const style = { background: COLORS[c] ?? '#666' }
        return colors.length > 1 && colorPhotos?.[c] ? (
          <button key={c} type="button" title={name} aria-label={name} aria-pressed={c === selected} onClick={() => pick(c)} className="group/dot px-1.5 py-3">
            <span className={`${dot} ${c === selected ? 'ring-2 ring-ev' : 'ring-1 ring-white/25 group-hover/dot:ring-white/70'}`} style={style} />
          </button>
        ) : (
          <span key={c} role="img" title={name} aria-label={name} className="px-1.5 py-3">
            <span className={`${dot} ring-1 ring-white/25`} style={style} />
          </span>
        )
      })}
    </div>
  )
}
