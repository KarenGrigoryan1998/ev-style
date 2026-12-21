/** Brand hub (/brand/:brand) — short intro, models with a representative photo each, and top products across the brand. */
import { Link, useParams } from 'react-router-dom'
import { Seo } from '@/components/layout/Seo'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductImage } from '@/components/product/ProductImage'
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
        <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-mist-300">{t('brand.intro', { brand: brand.name })}</p>

        <h2 className="mt-12 text-xl font-bold text-white">{t('brand.modelsTitle')}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {brand.models.map((m) => {
            const sample = products.find((p) => p.models.includes(m))
            return (
              <li key={m}>
                <Link
                  to={to(`/catalog/${m.toLowerCase()}`)}
                  className="group block overflow-hidden rounded-2xl border border-white/[0.06] bg-night-850 transition-colors hover:border-ev/30"
                >
                  <ProductImage
                    base={sample?.images[0]}
                    alt={modelName(m)}
                    className="aspect-square transition-transform duration-500 group-hover:scale-[1.03]"
                    placeholderText={t('products.noPhoto')}
                  />
                  <p className="p-3 text-sm font-semibold text-white">{modelName(m)}</p>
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
