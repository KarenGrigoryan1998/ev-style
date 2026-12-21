import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useLang } from '@/hooks/useLang'

export interface Crumb {
  name: string
  /** Language-neutral path, e.g. '/catalog/s07'. Omit for the current page (last crumb). */
  path?: string
}

/** Visible breadcrumb trail — pair with lib/seo.ts → breadcrumbJsonLd(lang, crumbs) for the matching JSON-LD */
export function Breadcrumbs({ items, className = '' }: { items: Crumb[]; className?: string }) {
  const { to } = useLang()
  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-sm text-mist-500 ${className}`}>
      {items.map((c, i) => {
        const last = i === items.length - 1
        return (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={14} aria-hidden className="shrink-0 text-mist-700" />}
            {c.path && !last ? (
              <Link to={to(c.path)} className="transition-colors hover:text-white">
                {c.name}
              </Link>
            ) : (
              <span aria-current={last ? 'page' : undefined} className={last ? 'text-mist-300' : ''}>
                {c.name}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}
