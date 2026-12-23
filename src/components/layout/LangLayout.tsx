import { useEffect, useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { DEFAULT_LANG, getStoredLang, localizedPath } from '@/lib/i18n'
import { trackPageView } from '@/lib/analytics'
import { carToOpen } from '@/lib/myCar'
import type { Lang } from '@/lib/types'
import { Header } from './Header'
import { Footer } from './Footer'
import { MobileContactBar } from './MobileContactBar'
import { SocialDock } from './SocialDock'
import { PhotoGuard } from './PhotoGuard'
import { ScrollProgress } from './ScrollProgress'
import { Toast } from '@/components/ui/Toast'
import { CookieConsent, TrackingDebugBadge } from './CookieConsent'

const isCatalog = (path: string | null) => !!path && /\/catalog(\/|$)/.test(path)
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Wraps every page: sets the language from the URL prefix (/, /en, /ru) and renders the chrome. */
export function LangLayout({ lang }: { lang: Lang }) {
  const { i18n } = useTranslation()
  const { pathname, search, hash, state } = useLocation()
  const prevPath = useRef<string | null>(null)
  const navigate = useNavigate()

  // Initial language comes from the URL at startup (lib/i18n.ts); this handles switching
  useIsoLayoutEffect(() => {
    if (i18n.language !== lang) void i18n.changeLanguage(lang)
    document.documentElement.lang = lang
  }, [lang, i18n])

  // Start new pages at the top at once (not on hash links, nor when switching cars inside the catalogue)
  useEffect(() => {
    const switchingCar = state?.keepScroll && isCatalog(prevPath.current) && isCatalog(pathname)
    prevPath.current = pathname
    if (!hash && !switchingCar) window.scrollTo({ top: 0, behavior: 'instant' })
    // The plain catalogue forwards to the visitor's car → count only that page
    if (!carToOpen(pathname, search, state)) trackPageView(pathname, lang)
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  // A returning visitor who picked ENG/РУС before lands on "/" → send them to their language (once per mount)
  useEffect(() => {
    const stored = getStoredLang()
    if (lang === DEFAULT_LANG && stored && stored !== DEFAULT_LANG) {
      navigate(`${localizedPath(stored, pathname)}${search}${hash}`, { replace: true })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Header />
      <main id="main" className="min-h-[60vh]">
        <Outlet />
      </main>
      <Footer />
      {/* Product pages have one floating order button instead (ProductOrderBar) */}
      {!/\/product\//.test(pathname) && <MobileContactBar />}
      <SocialDock />
      <Toast />
      <PhotoGuard />
      <ScrollProgress />
      <CookieConsent />
      <TrackingDebugBadge />
    </>
  )
}
