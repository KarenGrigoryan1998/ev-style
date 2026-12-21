import { useState } from 'react'
import { useLang } from '@/hooks/useLang'

/** Short SEO text block for search engines — collapsed to 3 lines on mobile, always full on desktop */
export function SeoIntro() {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  return (
    <section className="py-10" aria-labelledby="seo-intro-title">
      <div className="container max-w-3xl">
        <h2 id="seo-intro-title" className="sr-only">
          {t('seoIntro.heading')}
        </h2>
        <p className={`text-sm leading-relaxed text-mist-500 ${open ? '' : 'line-clamp-3 sm:line-clamp-none'}`}>{t('seoIntro.text')}</p>
        <button type="button" onClick={() => setOpen((v) => !v)} className="mt-2 text-sm font-medium text-ev hover:underline sm:hidden">
          {open ? t('seoIntro.less') : t('seoIntro.more')}
        </button>
      </div>
    </section>
  )
}
