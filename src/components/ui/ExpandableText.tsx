import { useState } from 'react'
import { useLang } from '@/hooks/useLang'

/** Long intro text: clamped on phones with a "Read more" toggle, always shown in full from `sm` up */
export function ExpandableText({ text, lines = 2, className = '' }: { text: string; lines?: 2 | 3; className?: string }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const clamp = lines === 3 ? 'line-clamp-3' : 'line-clamp-2'
  return (
    <div className={className}>
      <p className={`text-pretty leading-relaxed text-mist-300 ${open ? '' : `${clamp} sm:line-clamp-none`}`}>{text}</p>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-1 text-sm font-medium text-ev hover:underline sm:hidden">
        {open ? t('seoIntro.less') : t('seoIntro.more')}
      </button>
    </div>
  )
}
