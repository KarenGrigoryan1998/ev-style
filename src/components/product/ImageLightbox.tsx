import { useEffect, useRef } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { imgSrc, imgSrcSet } from '@/lib/products'
import { useLang } from '@/hooks/useLang'

interface Props {
  images: string[]
  index: number
  alt: string
  onClose: () => void
  onChange: (i: number) => void
}

/** Full-screen photo viewer: swipe or arrow keys/buttons to move between photos, tap outside or Esc to close */
export function ImageLightbox({ images, index, alt, onClose, onChange }: Props) {
  const { t } = useLang()
  const touch = useRef<number | null>(null)
  const count = images.length
  const prev = () => onChange((index - 1 + count) % count)
  const next = () => onChange((index + 1) % count)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && count > 1) prev()
      if (e.key === 'ArrowRight' && count > 1) next()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, count])

  return (
    <AnimatePresence>
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={alt}
        className="fixed inset-0 z-[70] flex items-center justify-center bg-night-950/95 backdrop-blur-xl"
        onClick={onClose}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current == null) return
          const dx = e.changedTouches[0].clientX - touch.current
          touch.current = null
          if (count < 2 || Math.abs(dx) < 40) return
          dx > 0 ? prev() : next()
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('product.close')}
          className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20"
        >
          <X size={22} aria-hidden />
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                prev()
              }}
              aria-label={t('product.prev')}
              className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 sm:left-4"
            >
              <ChevronLeft size={24} aria-hidden />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                next()
              }}
              aria-label={t('product.next')}
              className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 sm:right-4"
            >
              <ChevronRight size={24} aria-hidden />
            </button>
          </>
        )}

        <img
          key={images[index]}
          src={imgSrc(images[index], 960)}
          srcSet={imgSrcSet(images[index])}
          sizes="100vw"
          alt={alt}
          className="max-h-[85vh] max-w-[92vw] select-none object-contain"
          onClick={(e) => e.stopPropagation()}
        />

        {count > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {index + 1} / {count}
          </div>
        )}
      </m.div>
    </AnimatePresence>
  )
}
