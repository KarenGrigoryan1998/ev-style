import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, m, useInView, useIsPresent, type Variants } from 'framer-motion'
import { carShape } from '@/config/carShapes'
import { useLang } from '@/hooks/useLang'
import { getProductsByModel, imgSrc } from '@/lib/products'
import { CarArt } from './CarArt'

const drive: Variants = {
  away: { x: '-125%' },
  // Waits a moment so the previous car is out of the way
  here: { x: '0%', transition: { delay: 0.35, duration: 1.7, ease: [0.16, 1, 0.3, 1] } },
  gone: { x: '125%', transition: { duration: 0.65, ease: [0.6, 0, 0.9, 0.4] } },
}

function DrivingCar({ model, seen, compact }: { model: string; seen: boolean; compact: boolean }) {
  const present = useIsPresent()
  const state = !present ? 'car-gone' : seen ? 'car-run' : ''
  return (
    <m.div
      variants={drive}
      initial="away"
      animate={seen ? 'here' : 'away'}
      exit="gone"
      className={`pointer-events-none absolute inset-x-0 mx-auto flex w-[94%] justify-center ${compact ? 'bottom-[9%] max-w-[360px] sm:max-w-[500px]' : 'bottom-[10%] max-w-[800px]'}`}
    >
      <CarArt model={model} animated className={`w-full ${state}`} />
    </m.div>
  )
}

/** The road: the chosen car drives in, brakes and switches its lights on; the previous one leaves on the right. */
export function CarStage({ model, compact = false }: { model: string; compact?: boolean }) {
  const { lang, to } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.35 })
  const shown = [...getProductsByModel(model)]
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .filter((p) => p.images[0])
    .slice(0, 4)

  return (
    <div
      ref={ref}
      className={`car-stage relative overflow-hidden rounded-3xl border border-white/[0.07] ${compact ? 'h-[170px] sm:h-[260px]' : 'h-[300px] sm:h-[420px] lg:h-[480px]'}`}
    >
      <div className="absolute inset-x-0 top-0 h-[78%] bg-grid-fade [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_bottom,black,transparent_70%)]" aria-hidden />
      <AnimatePresence initial={false}>
        <m.p
          key={model}
          aria-hidden
          initial={{ opacity: 0, x: 90 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -90 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-none absolute inset-x-0 text-center font-black leading-none tracking-tighter text-white/[0.07] ${
            compact ? 'top-2 text-[6rem] sm:top-3 sm:text-[10rem]' : 'top-16 text-[7.5rem] sm:top-10 sm:text-[15rem] lg:text-[18rem]'
          }`}
        >
          {carShape(model).tag}
        </m.p>
      </AnimatePresence>

      {/* Road */}
      <div className="absolute inset-x-0 bottom-0 h-[24%] border-t border-white/[0.08] bg-gradient-to-b from-night-800 to-night-950" aria-hidden>
        <div key={model} className={`road-dashes absolute inset-x-0 top-[74%] h-[3px] ${seen ? 'is-moving' : ''}`} />
      </div>

      <AnimatePresence>
        <DrivingCar key={model} model={model} seen={seen} compact={compact} />
      </AnimatePresence>

      {/* A few accessories that fit this car */}
      {!compact && (
        <ul key={`p-${model}`} className="absolute inset-x-3 top-3 flex justify-between sm:inset-x-6 sm:top-6 sm:justify-end sm:gap-3">
          {shown.map((p, i) => (
            <m.li
              key={p.id}
              initial={{ opacity: 0, y: 40, scale: 0.6 }}
              animate={seen ? { opacity: 1, y: 0, scale: 1 } : undefined}
              transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 1 + i * 0.09 }}
            >
              <Link
                to={to(`/product/${p.slug}`)}
                title={p.name[lang]}
                aria-label={p.name[lang]}
                className="block h-14 w-14 overflow-hidden rounded-2xl border border-white/15 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-ev hover:shadow-glow sm:h-[4.5rem] sm:w-[4.5rem]"
              >
                <img src={imgSrc(p.images[0], 480)} alt="" width={72} height={72} loading="lazy" className="h-full w-full object-cover" />
              </Link>
            </m.li>
          ))}
        </ul>
      )}
    </div>
  )
}
