import { site } from '@/config/site'
import { findModel } from '@/config/catalog'
import i18n, { LANGS, localizedPath } from './i18n'
import { imgSrc } from './products'
import type { Lang, Product } from './types'

const abs = (path: string) => `${site.siteUrl.replace(/\/$/, '')}${path}`

/** hreflang alternates for a language-neutral path like '/catalog' */
export function alternates(path: string) {
  return [
    ...LANGS.map((l) => ({ hrefLang: l, href: abs(localizedPath(l, path)) })),
    { hrefLang: 'x-default', href: abs(localizedPath('hy', path)) },
  ]
}

export const canonical = (lang: Lang, path: string) => abs(localizedPath(lang, path))
export const absoluteUrl = abs

/** Shortens to `max` chars at a word boundary (for <meta name="description">, which some product texts exceed) */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : cut.length)}…`
}

export const OG_LOCALE: Record<Lang, string> = { hy: 'hy_AM', en: 'en_US', ru: 'ru_RU' }

/** schema.org Store / LocalBusiness */
export function storeJsonLd(lang: Lang) {
  const sameAs = [site.social.facebook.url, site.social.instagram.url, site.social.tiktok.url, ...(site.GOOGLE_MAPS_URL ? [site.GOOGLE_MAPS_URL] : [])]
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoPartsStore',
    '@id': abs('/#store'),
    name: site.brandFull,
    url: abs(localizedPath(lang, '/')),
    logo: abs('/images/logo.png'),
    image: abs('/images/og-image.jpg'),
    telephone: site.contacts.phone,
    priceRange: '֏֏',
    currenciesAccepted: site.commerce.currency,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.location.address.en,
      addressLocality: site.location.city,
      postalCode: site.location.postalCode,
      addressCountry: site.location.country,
    },
    ...(site.location.coordinates
      ? { geo: { '@type': 'GeoCoordinates', latitude: site.location.coordinates.lat, longitude: site.location.coordinates.lng } }
      : {}),
    openingHoursSpecification: site.openingHoursSpec.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    sameAs,
    contactPoint: { '@type': 'ContactPoint', telephone: site.contacts.phone, contactType: 'sales', availableLanguage: ['hy', 'en', 'ru'] },
  }
}

/** Product page title that also names the cars: "Armrest cover — Deepal S07 | EVStyle" (max 60 characters) */
export function productTitle(p: Product, lang: Lang): string {
  const name = p.name[lang]
  const cars = p.models.filter((m) => /^(SL|S|L)\d/.test(m))
  const label = cars.length ? `${/deepal/i.test(name) ? '' : 'Deepal '}${cars.slice(0, 3).join(', ')}` : ''
  const full = label ? `${name} — ${label}` : name
  return [`${full} | EVStyle`, full, `${name} | EVStyle`].find((x) => x.length <= 60) ?? name
}

/** schema.org Product */
export function productJsonLd(p: Product, lang: Lang) {
  const url = abs(localizedPath(lang, `/product/${p.slug}`))
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name[lang],
    description: p.description[lang],
    sku: p.id,
    category: p.category,
    brand: { '@type': 'Brand', name: site.brand },
    image: p.images.map((i) => abs(imgSrc(i, 1440))),
    isAccessoryOrSparePartFor: p.models.map((m) => ({ '@type': 'Product', name: findModel(m)?.name ?? m })),
    ...(p.facts ? { additionalProperty: p.facts.map((f) => ({ '@type': 'PropertyValue', name: i18n.t(`product.facts.${f.type}`, { lng: lang }), value: f.text[lang] })) } : {}),
    url,
  }
  if (site.commerce.showPrices && !p.priceOnRequest && p.price != null) {
    data.offers = {
      '@type': p.priceMax ? 'AggregateOffer' : 'Offer',
      priceCurrency: site.commerce.currency,
      ...(p.priceMax ? { lowPrice: p.price, highPrice: p.priceMax } : { price: p.price }),
      availability:
        p.status === 'in_stock' ? 'https://schema.org/InStock' : p.status === 'coming_soon' ? 'https://schema.org/ComingSoon' : 'https://schema.org/PreOrder',
      seller: { '@id': abs('/#store') },
      url,
    }
  }
  return data
}

/** schema.org BreadcrumbList — `crumbs` is [{ name, path }], path language-neutral like '/catalog/s07' (last item needs no path) */
export function breadcrumbJsonLd(lang: Lang, crumbs: { name: string; path?: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      ...(c.path ? { item: abs(localizedPath(lang, c.path)) } : {}),
    })),
  }
}

/** schema.org FAQPage — only for FAQ content that is also visible on the page (not hidden-only JSON-LD) */
export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  }
}
