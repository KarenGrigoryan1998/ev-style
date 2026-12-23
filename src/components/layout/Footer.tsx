import { useEffect, useState } from 'react'
import { MapPin, Phone } from 'lucide-react'
import { Logo } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { NAV, NavEntry } from './Header'
import { SocialLinks } from './SocialLinks'
import { Link } from 'react-router-dom'
import { BRANDS } from '@/config/brands'
import { useLang } from '@/hooks/useLang'
import { site } from '@/config/site'
import { setConsent, trackingEnabled } from '@/lib/analytics'

export function Footer() {
  const { t, lang, to } = useLang()
  // Filled in after load: the pages are built in advance, so a year in the HTML would be wrong (and break hydration) from 1 January
  const [year, setYear] = useState('')
  useEffect(() => setYear(`${new Date().getFullYear()} `), [])
  return (
    <footer className="relative border-t border-white/[0.06] bg-night-950">
      <div className="glow-line absolute inset-x-0 top-0 h-px opacity-40" aria-hidden />
      <div className="container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_auto]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-mist-500">{t('footer.tagline')}</p>
          {/* NAP (name/address/phone) — helps local SEO and matches the business's Google Business Profile */}
          <address className="mt-4 space-y-1.5 text-sm not-italic text-mist-500">
            <p className="flex items-start gap-2">
              <MapPin size={15} className="mt-0.5 shrink-0" aria-hidden />
              {site.GOOGLE_MAPS_URL ? (
                <a href={site.GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
                  {site.location.address[lang]}
                </a>
              ) : (
                site.location.address[lang]
              )}
            </p>
            <p className="flex items-center gap-2">
              <Phone size={15} className="shrink-0" aria-hidden />
              <a href={`tel:${site.contacts.phone}`} className="hover:text-white hover:underline">
                {site.contacts.phoneDisplay}
              </a>
            </p>
            <p className="pl-[23px]">{site.hours[lang]}</p>
          </address>
          <SocialLinks className="mt-6" />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 text-sm sm:grid-cols-1">
          {NAV.map((n) => (
            <NavEntry key={n.key} item={n} className="block py-2 text-mist-400 transition-colors hover:text-white" />
          ))}
          {/* Every page links to the brand pages → Google sees them as important */}
          {BRANDS.filter((b) => b.published).map((b) => (
            <Link key={b.id} to={to(`/brand/${b.id}`)} className="block py-2 text-mist-400 transition-colors hover:text-white">
              {t('brand.h1', { brand: b.name })}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col items-start gap-4 md:items-end">
          <LanguageSwitcher />
          <p className="text-sm text-mist-500">{t('common.onlineStore')}</p>
        </div>
      </div>
      <div className="border-t border-white/[0.05]">
        <div className="container flex flex-col gap-2 py-6 text-xs text-mist-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year}{site.brandFull}. {t('footer.rights')}
            {trackingEnabled && (
              <>
                {' · '}
                <button type="button" onClick={() => setConsent(null)} className="underline-offset-2 hover:text-white hover:underline">
                  {t('consent.settings')}
                </button>
              </>
            )}
          </p>
          <p className="max-w-md sm:text-right">{t('footer.disclaimer')}</p>
        </div>
      </div>
    </footer>
  )
}
