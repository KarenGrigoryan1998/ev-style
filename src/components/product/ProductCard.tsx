import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Product } from '@/lib/types'
import { useLang } from '@/hooks/useLang'
import { useModelName } from '@/hooks/useModelName'
import { formatProductPrice } from '@/lib/formatPrice'
import { imgSrc, productAlt } from '@/lib/products'
import { ProductImage } from './ProductImage'
import { ProductBadges } from './ProductBadges'
import { ColorDots } from './ColorDots'
import { pointerGlow } from '@/hooks/usePointerGlow'
import { Chip } from '@/components/ui/Chip'
import { MessengerIcon } from '@/components/ui/BrandIcons'
import { buttonClass } from '@/components/ui/Button'
import { ContactButton } from '@/components/ui/ContactButton'

interface Props {
  product: Product
  /** Selected car model (named in the order message; the list of fitting cars is then hidden) */
  model?: string
}

export function ProductCard({ product, model }: Props) {
  const { lang, t, to } = useLang()
  const modelName = useModelName()
  const name = product.name[lang]
  const price = formatProductPrice(product)
  const detailsUrl = to(`/product/${product.slug}`)
  const [color, setColor] = useState('')
  // The product page opens in the same colour, and the order message names it
  const linkState = color ? { color } : undefined
  const orderName = color ? `${name} (${t(`colors.${color}`)})` : name

  return (
    <article
      {...pointerGlow}
      className="tilt spotlight group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-night-850 shadow-card hover:border-ev/25 hover:shadow-[0_30px_60px_-30px_rgba(113,219,61,.35)]">
      <Link to={detailsUrl} state={linkState} className="relative block overflow-hidden" tabIndex={-1} aria-hidden>
        <ProductImage
          base={product.images[(product.colorPhotos?.[color] ?? 1) - 1]}
          alt={productAlt(product, lang)}
          className="aspect-square transition-transform duration-700 group-hover:scale-[1.04]"
          placeholderText={t('products.noPhoto')}
        />
        {/* Second photo appears on hover (downloaded only when the card is on screen, mouse devices only, not over a chosen colour) */}
        {product.images[1] && !color && (
          <img
            src={imgSrc(product.images[1], 480)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 hidden h-full w-full scale-105 object-cover opacity-0 transition-all duration-700 group-hover:scale-100 group-hover:opacity-100 [@media(hover:hover)]:block"
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night-850 to-transparent" />
        <ProductBadges single product={product} className="absolute left-2 right-2 top-2 sm:left-3 sm:right-3 sm:top-3" />
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-3 sm:gap-3 sm:p-5">
        {!model && (
          <div className="flex flex-wrap gap-1" aria-label={t('products.compatible')}>
            {product.models.slice(0, 3).map((m) => (
              <Chip key={m}>{modelName(m, true)}</Chip>
            ))}
            {product.models.length > 3 && (
              <Chip title={product.models.slice(3).map((m) => modelName(m)).join(', ')}>+{product.models.length - 3}</Chip>
            )}
          </div>
        )}

        <h3 className="text-sm font-semibold leading-snug text-white sm:text-base">
          <Link to={detailsUrl} state={linkState} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {name}
          </Link>
        </h3>
        {product.variants && product.variants.length > 0 && (
          <p className="-mt-1 text-xs leading-snug text-mist-400">{product.variants.map((v) => v.name[lang]).join(' · ')}</p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5">
          {price ? (
            <p className="text-base font-bold tracking-tight text-white sm:text-lg">{price}</p>
          ) : (
            <ContactButton
              channel="messenger"
              placement="product"
              product={product}
              orderName={orderName}
              model={model}
              className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-2 text-xs font-medium sm:py-1 text-mist-300 transition-colors hover:border-ev/40 hover:bg-ev/10 hover:text-ev sm:text-sm"
            >
              <MessengerIcon size={14} className="shrink-0" />
              <span className="sm:hidden">{t('common.priceAskShort')}</span>
              <span className="hidden sm:inline">{t('common.priceAsk')}</span>
            </ContactButton>
          )}
          <ColorDots product={product} selected={color} onSelect={setColor} />
        </div>

        <div className="relative z-10 grid grid-cols-1 gap-2 pt-1 sm:grid-cols-[1fr_auto]">
          <ContactButton
            channel="messenger"
            placement="product"
            product={product}
            orderName={orderName}
            model={model}
            aria-label={`${t('common.orderMessenger')}: ${name}`}
            className={buttonClass('facebook', 'md', 'w-full min-w-0 !h-11 !px-2 text-sm max-[359px]:!gap-1.5 max-[359px]:!px-1 max-[359px]:!text-[13px] sm:!px-3')}
          >
            <MessengerIcon size={18} className="shrink-0" />
            <span className="truncate">{t('common.order')}</span>
          </ContactButton>
          <Link to={detailsUrl} state={linkState} className={buttonClass('secondary', 'md', '!hidden !h-11 !w-11 !px-0 sm:!inline-flex')} aria-label={`${t('common.details')}: ${name}`}>
            <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  )
}
