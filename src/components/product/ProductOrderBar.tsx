import { useEffect, useState, type RefObject } from 'react'
import { MessengerIcon } from '@/components/ui/BrandIcons'
import { buttonClass } from '@/components/ui/Button'
import { ContactButton } from '@/components/ui/ContactButton'
import { useLang } from '@/hooks/useLang'
import type { Product } from '@/lib/types'

interface Props {
  product: Product
  orderName: string
  /** The page's own order buttons: the floating one is only there until the visitor reaches them */
  mainButtons: RefObject<HTMLElement>
}

/** Phones, product page only: one floating order button instead of the general contact bar */
export function ProductOrderBar({ product, orderName, mainButtons }: Props) {
  const { t } = useLang()
  const [reached, setReached] = useState(false)

  useEffect(() => {
    const el = mainButtons.current
    if (!el) return
    // The huge top margin makes "already scrolled past" count as reached too
    const io = new IntersectionObserver(([e]) => setReached(e.isIntersecting), { rootMargin: '100000px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [mainButtons, product.id])

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[calc(env(safe-area-inset-bottom)+.875rem)] transition-[opacity,transform,visibility] duration-300 md:hidden ${reached ? 'invisible translate-y-4 opacity-0' : ''}`}
    >
      <ContactButton
        channel="messenger"
        placement="sticky"
        product={product}
        orderName={orderName}
        className={buttonClass('facebook', 'md', 'pointer-events-auto !h-12 !px-7 shadow-[0_10px_30px_-6px_rgba(0,0,0,.7)]')}
      >
        <MessengerIcon size={20} className="shrink-0" />
        {t('common.order')}
      </ContactButton>
    </div>
  )
}
