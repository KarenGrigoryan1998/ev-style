import { useRef } from 'react'
import { m, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, Check } from 'lucide-react'
import { Button, buttonClass } from '@/components/ui/Button'
import { ContactButton } from '@/components/ui/ContactButton'
import { MessengerIcon } from '@/components/ui/BrandIcons'
import { Reveal } from '@/components/ui/Reveal'
import { useLang } from '@/hooks/useLang'
import { HeroScene } from './HeroScene'

const TRUST = ['trust.delivery', 'trust.installation', 'trust.preorder', 'trust.photos'] as const

/** Entrance animations here are plain CSS (index.css → .rise / .rise-word) so they run before the scripts load */
export function Hero() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 110])
  const opacity = useTransform(scrollYProgress, [0, 0.65], [1, 0])
  const words = t('hero.title').split(' ')

  return (
    <section ref={ref} className="relative overflow-hidden" aria-labelledby="hero-title">
      <div className="relative xl:flex xl:min-h-[min(100svh,900px)] xl:items-center">
        <HeroScene />
        <div className="container pointer-events-none relative z-10 pb-12 pt-2 xl:pb-28 xl:pt-32">
          <m.div style={{ y, opacity }} className="pointer-events-auto xl:max-w-[29.5rem]">
            <p className="rise mb-5 inline-flex items-center gap-2 rounded-full border border-ev/25 bg-night-900/60 px-3 py-1.5 text-xs font-medium text-ev backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ev opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-ev" />
              </span>
              {t('hero.eyebrow')}
            </p>
            <h1 id="hero-title" className="text-[2.15rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl xl:text-[2.9rem]">
              {words.map((w, i) => (
                <span key={i}>
                  <span className="rise-word">
                    <span style={{ animationDelay: `${0.12 + i * 0.07}s` }}>{w}</span>
                  </span>{' '}
                </span>
              ))}
            </h1>
            <p className="rise mt-5 max-w-xl text-pretty text-base text-mist-300 sm:text-lg" style={{ animationDelay: '.45s' }}>
              {t('hero.subtitle')}
            </p>
            <div className="rise mt-8 flex flex-col gap-3 sm:w-max sm:flex-row" style={{ animationDelay: '.6s' }}>
              <Button href="#car" size="lg" className="btn-shine" icon={<ArrowDown size={18} aria-hidden />}>
                {t('hero.ctaPrimary')}
              </Button>
              <ContactButton channel="messenger" placement="hero" className={buttonClass('secondary', 'lg')}>
                <MessengerIcon size={20} className="text-[#4FA3FF]" />
                {t('hero.ctaSecondary')}
              </ContactButton>
            </div>
          </m.div>
        </div>
      </div>

      {/* Trust strip */}
      <div className="relative z-10 border-y border-white/[0.06] bg-night-850/70 backdrop-blur">
        <ul className="container grid grid-cols-1 gap-x-6 gap-y-3 py-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map((k, i) => (
            <Reveal as="li" key={k} delay={i * 0.07} y={12} className="flex items-center gap-3 text-sm text-mist-300">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ev/15 text-ev">
                <Check size={14} strokeWidth={3} aria-hidden />
              </span>
              {t(k)}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
