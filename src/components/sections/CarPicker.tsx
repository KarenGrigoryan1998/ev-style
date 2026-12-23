import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { CarStage } from '@/components/car/CarStage'
import { ModelRail } from '@/components/car/ModelRail'
import { useLang } from '@/hooks/useLang'
import { useModelName } from '@/hooks/useModelName'
import { getProductsByModel } from '@/lib/products'
import { getMyCar, setMyCar } from '@/lib/myCar'
import type { ModelId } from '@/config/catalog'

/** Home page: choose your car → it drives in, with a link to everything that fits it */
export function CarPicker() {
  const { t, to } = useLang()
  const modelName = useModelName()
  const [model, setModel] = useState<ModelId>('S07')
  // After hydration: show the car chosen last time
  useEffect(() => {
    const car = getMyCar()
    if (car) setModel(car)
  }, [])
  const choose = (id: ModelId) => {
    setModel(id)
    setMyCar(id)
  }
  return (
    <section id="car" className="section overflow-hidden" aria-labelledby="car-title">
      <div className="container">
        <SectionTitle id="car-title" eyebrow={t('carPicker.eyebrow')} title={t('carPicker.title')} subtitle={t('carPicker.subtitle')} />
        <Reveal>
          <CarStage model={model} />
        </Reveal>
        <ModelRail value={model} onSelect={choose} label={t('catalog.model')} className="mt-4" />
        <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-lg font-semibold text-white" aria-live="polite">
            {modelName(model)}
          </p>
          <Button to={to(`/catalog/${model.toLowerCase()}`)} size="lg" className="w-full sm:w-auto">
            {t('carPicker.cta', { count: getProductsByModel(model).length })}
            <ArrowRight size={18} aria-hidden />
          </Button>
        </div>
      </div>
    </section>
  )
}
