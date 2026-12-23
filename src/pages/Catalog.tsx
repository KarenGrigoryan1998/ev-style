/**
 * Catalogue: pick a car, then (optionally) a category. Kept simple on purpose — products come first, texts are at the bottom.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CATEGORIES, findModel, type CategoryId, type ModelId } from '@/config/catalog'
import { brandOfModel } from '@/config/brands'
import { Seo } from '@/components/layout/Seo'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { FAQ } from '@/components/sections/FAQ'
import { CarStage } from '@/components/car/CarStage'
import { ModelRail } from '@/components/car/ModelRail'
import { ProductCard } from '@/components/product/ProductCard'
import { MoreProductsNote } from '@/components/product/MoreProductsNote'
import { ExpandableText } from '@/components/ui/ExpandableText'
import { useLang } from '@/hooks/useLang'
import { useModelName } from '@/hooks/useModelName'
import { useFaqItems } from '@/hooks/useFaqItems'
import { getProducts } from '@/lib/products'
import { carToOpen, setMyCar } from '@/lib/myCar'
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo'

const MODEL_FAQ_IDS = ['modelFit', 'preorderTime', 'installation', 'deliveryPayment']

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 self-center rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
        active ? 'border-ev/50 bg-ev/15 text-ev' : 'border-white/[0.08] text-mist-300 hover:border-white/20 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

export default function Catalog() {
  const { t, lang, to } = useLang()
  const modelName = useModelName()
  const navigate = useNavigate()
  const { model: modelParam } = useParams()
  const { pathname, search: query, state } = useLocation()
  const [search] = useSearchParams()
  const raw = modelParam ?? search.get('model')
  const model: ModelId | null = findModel(raw)?.id ?? null

  const [picked, setCategory] = useState<CategoryId | null>(null)

  const setModel = (id: ModelId | null) =>
    navigate(to(id ? `/catalog/${id.toLowerCase()}` : '/catalog'), { replace: true, state: { keepScroll: true } })

  // A returning visitor goes straight to their car; choosing a car remembers it
  useIsoLayoutEffect(() => {
    const car = carToOpen(pathname, query, state)
    if (car) navigate(to(`/catalog/${car.toLowerCase()}`), { replace: true })
    else if (model) setMyCar(model)
  }, [pathname, model]) // eslint-disable-line react-hooks/exhaustive-deps

  // The texts above the cars differ per model: hold the car area at the same spot on screen when switching
  const carArea = useRef<HTMLDivElement>(null)
  const areaTop = useRef<number | null>(null)
  useIsoLayoutEffect(() => {
    if (areaTop.current === null || !carArea.current) return
    window.scrollBy({ top: carArea.current.getBoundingClientRect().top - areaTop.current, behavior: 'instant' })
    areaTop.current = null
  }, [model])

  const modelDisplayName = model ? modelName(model) : ''
  const brand = model ? brandOfModel(model) : undefined
  const faqItems = useFaqItems(MODEL_FAQ_IDS, { model: modelDisplayName })

  const crumbs = [
    { name: t('common.home'), path: '/' },
    brand ? { name: brand.name, path: `/brand/${brand.id}` } : { name: t('catalog.title'), path: '/catalog' },
    ...(model ? [{ name: modelDisplayName }] : []),
  ]

  const fits = useMemo(
    () =>
      getProducts()
        .filter((p) => !model || p.models.includes(model))
        .sort((a, b) => Number(b.featured) - Number(a.featured)),
    [model],
  )
  // Only categories that have something for this car
  const categories = CATEGORIES.filter((c) => fits.some((p) => p.category === c))
  const category = picked && categories.includes(picked) ? picked : null
  const list = category ? fits.filter((p) => p.category === category) : fits

  return (
    <div className="pb-20 pt-28 [overflow-anchor:none] sm:pt-32">
      <Seo
        title={model ? t('meta.catalogModelTitle', { model: modelDisplayName }) : t('meta.catalogTitle')}
        description={model ? t('meta.catalogModelDescription', { model: modelDisplayName }) : t('catalog.subtitle')}
        path={model ? `/catalog/${model.toLowerCase()}` : '/catalog'}
        jsonLd={[
          breadcrumbJsonLd(
            lang,
            crumbs.map((c) => ({ name: c.name, path: c.path })),
          ),
          ...(model ? [faqJsonLd(faqItems.map((i) => ({ q: i.title, a: i.content })))] : []),
        ]}
      />
      <div className="container">
        <Breadcrumbs items={crumbs} className="mb-4" />
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
          {model ? t('catalog.modelH1', { model: modelDisplayName }) : t('catalog.title')}
        </h1>
        {!model && <p className="mt-3 max-w-xl text-mist-400">{t('catalog.subtitle')}</p>}

        <div
          ref={carArea}
          className="mt-5 sm:mt-7"
          onClickCapture={(e) => {
            areaTop.current = e.currentTarget.getBoundingClientRect().top
          }}
        >
          {model && <CarStage model={model} compact />}
          <div className={`flex items-stretch gap-2.5 ${model ? 'mt-3' : ''}`}>
            <Pill active={!model} onClick={() => {
                setMyCar(null)
                setModel(null)
              }}>
              {t('catalog.all')}
            </Pill>
            <ModelRail value={model} linkTo={(id) => to(`/catalog/${id.toLowerCase()}`)} label={t('catalog.model')} className="min-w-0 flex-1" />
          </div>
        </div>

        {categories.length > 1 && (
          <div role="group" aria-label={t('catalog.category')} className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            <Pill active={!category} onClick={() => setCategory(null)}>
              {t('catalog.allCategories')}
            </Pill>
            {categories.map((c) => (
              <Pill key={c} active={category === c} onClick={() => setCategory(c)}>
                {t(`categories.${c}`)}
              </Pill>
            ))}
          </div>
        )}

        <p className="mt-5 text-sm text-mist-400">
          <span aria-live="polite">{t('catalog.results', { count: list.length })}</span>
          <span className="text-mist-500"> · </span>
          <span className="text-ev">{t('trust.preorder')}</span>
        </p>
        {list.length ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((p, i) => (
              // Re-keyed per filter so the cards rise in again after every change
              <li key={`${model}-${category}-${p.id}`} className="pop-in" style={{ animationDelay: `${Math.min(i, 11) * 45}ms` }}>
                <ProductCard product={p} model={model ?? undefined} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="card mt-4 p-8 text-center text-mist-300">{t('catalog.empty')}</p>
        )}

        <MoreProductsNote placement="catalog" className="mt-10" />

        {model && (
          <div className="mt-14 max-w-3xl">
            <ExpandableText text={t('catalog.modelIntro', { model: modelDisplayName })} />
            {brand && (
              <Link to={to(`/brand/${brand.id}`)} className="mt-4 inline-block text-sm font-medium text-ev hover:underline">
                {t('catalog.backToBrand', { brand: brand.name })}
              </Link>
            )}
          </div>
        )}
        {model && <FAQ ids={MODEL_FAQ_IDS} vars={{ model: modelDisplayName }} inline className="mt-12 max-w-3xl" />}
      </div>
    </div>
  )
}
