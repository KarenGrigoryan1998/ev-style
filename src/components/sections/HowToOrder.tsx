import { useRef } from 'react'
import { m, useScroll, useSpring, useTransform } from 'framer-motion'
import { MessageCircle, MousePointerClick, PackageCheck, Truck } from 'lucide-react'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Reveal } from '@/components/ui/Reveal'
import { CarArt } from '@/components/car/CarArt'
import { useLang } from '@/hooks/useLang'

const STEPS = [
  { key: 's1', Icon: MousePointerClick },
  { key: 's2', Icon: MessageCircle },
  { key: 's3', Icon: PackageCheck },
  { key: 's4', Icon: Truck },
] as const

export function HowToOrder() {
  const { t } = useLang()
  // A small car drives from step 1 to step 4 as you scroll
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 22 })
  const left = useTransform(progress, [0, 1], ['0%', '88%'])
  return (
    <section id="how-to-order" className="section overflow-hidden bg-night-950" aria-labelledby="how-title">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px glow-line opacity-30" aria-hidden />
      <div className="container">
        <SectionTitle id="how-title" eyebrow={t('howTo.eyebrow')} title={t('howTo.title')} subtitle={t('howTo.subtitle')} />
        <div className="relative mb-5 hidden h-14 lg:block" aria-hidden>
            <div className="absolute inset-x-0 bottom-0 h-[2px] rounded bg-white/10" />
            <m.div style={{ scaleX: progress }} className="absolute inset-x-0 bottom-0 h-[2px] origin-left rounded bg-ev shadow-glow" />
            <m.div style={{ left }} className="absolute bottom-[-5px] w-[12%]">
              <CarArt model="S07" className="w-full" />
            </m.div>
          </div>
        <ol ref={ref} className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {STEPS.map(({ key, Icon }, i) => (
            <Reveal as="li" key={key} delay={i * 0.08} className="relative">
              {/* Phones: compact row (icon left, text right). sm+: tall card as before */}
              <div className="card flex h-full gap-4 p-4 sm:block sm:p-6">
                <div className="flex shrink-0 items-center gap-3 self-start sm:mb-5">
                  <span className="relative grid h-11 w-11 place-items-center rounded-2xl border border-ev/30 bg-night-900 text-ev shadow-glow sm:h-12 sm:w-12">
                    <Icon size={22} aria-hidden />
                  </span>
                  <span className="hidden text-4xl font-black text-white/[0.06] sm:inline">0{i + 1}</span>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white sm:text-lg">
                    <span className="text-ev sm:hidden">{i + 1}. </span>
                    {t(`howTo.steps.${key}.title`)}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-mist-400 sm:mt-2 sm:text-[15px]">{t(`howTo.steps.${key}.text`)}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
