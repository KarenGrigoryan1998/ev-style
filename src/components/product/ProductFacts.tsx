import { Hammer, Layers, Package, Power, RefreshCw, Settings2, Sparkles, type LucideIcon } from 'lucide-react'
import { useLang } from '@/hooks/useLang'
import type { FactType, Product } from '@/lib/types'

const ICONS: Record<FactType, LucideIcon> = {
  material: Layers,
  set: Package,
  install: Hammer,
  care: Sparkles,
  replace: RefreshCw,
  works: Power,
  versions: Settings2,
}

/** The main facts at a glance: material, what's in the set, how it's fitted… (`facts` in products.json) */
export function ProductFacts({ facts }: { facts: NonNullable<Product['facts']> }) {
  const { t, lang } = useLang()
  return (
    <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {facts.map(({ type, text }) => {
        const Icon = ICONS[type]
        return (
          <div key={type} className="grid grid-cols-[auto_1fr] items-center gap-x-3">
            <span className="row-span-2 grid h-10 w-10 place-items-center rounded-full bg-ev/10 text-ev">
              <Icon size={18} aria-hidden />
            </span>
            <dt className="text-xs text-mist-500">{t(`product.facts.${type}`)}</dt>
            <dd className="text-sm font-medium leading-snug text-white">{text[lang]}</dd>
          </div>
        )
      })}
    </dl>
  )
}
