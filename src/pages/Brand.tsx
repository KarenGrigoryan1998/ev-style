/** Brand hub (/brand/:brand) — short intro, its models (with product counts), and top products across the brand. */
import { Link, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Seo } from '@/components/layout/Seo'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { ProductCard } from '@/components/product/ProductCard'
import { ExpandableText } from '@/components/ui/ExpandableText'
import { useLang } from '@/hooks/useLang'
import { useModelName } from '@/hooks/useModelName'
import { findBrand } from '@/config/brands'
import { getProducts } from '@/lib/products'
import { breadcrumbJsonLd } from '@/lib/seo'
import NotFound from './NotFound'

export default function Brand() {
  const { brand: brandParam = '' } = useParams()
  const { t, lang, to } = useLang()
  const modelName = useModelName()
  const brand = findBrand(brandParam)

  // Unpublished or unknown brand → same as any other unknown URL (not linked, not in the sitemap)
  if (!brand || !brand.published) return <NotFound />

  const products = getProducts().filter((p) => p.models.some((m) => brand.models.includes(m)))
  const topProducts = [...products].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 8)
  const crumbs = [{ name: t('common.home'), path: '/' }, { name: brand.name }]

  return (
    <div className="pb-20 pt-28 sm:pt-32">
      <Seo
        title={t('meta.brandTitle', { brand: brand.name })}
        description={t('meta.brandDescription', { brand: brand.name })}
        path={`/brand/${brand.id}`}
        jsonLd={breadcrumbJsonLd(
          lang,
          crumbs.map((c) => ({ name: c.name, path: c.path })),
        )}
      />
      <div className="container">
        <Breadcrumbs items={crumbs} className="mb-4" />
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{t('brand.h1', { brand: brand.name })}</h1>
        <ExpandableText text={t('brand.intro', { brand: brand.name })} className="mt-4 max-w-2xl" />

        <h2 className="mt-10 text-xl font-bold text-white">{t('brand.modelsTitle')}</h2>
        {/* Text cards, not photos: most products fit several models, so a "sample photo" per model ends up identical across tiles */}
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {brand.models.map((m) => {
            const count = products.filter((p) => p.models.includes(m)).length
            return (
              <li key={m}>
                <Link
                  to={to(`/catalog/${m.toLowerCase()}`)}
                  className="group flex h-full items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-night-850 p-4 transition-colors hover:border-ev/40"
                >
                  <span>
                    <span className="block font-semibold text-white">{modelName(m)}</span>
                    <span className="mt-0.5 block text-sm text-mist-500">{t('catalog.results', { count })}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0 text-mist-500 transition-all group-hover:translate-x-0.5 group-hover:text-ev" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>

        {topProducts.length > 0 && (
          <>
            <h2 className="mt-14 text-xl font-bold text-white">{t('products.title')}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {topProducts.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
