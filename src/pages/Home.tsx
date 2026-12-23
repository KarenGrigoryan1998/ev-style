import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Seo } from '@/components/layout/Seo'
import { Hero } from '@/components/sections/Hero'
import { CarPicker } from '@/components/sections/CarPicker'
import { ProductsGrid } from '@/components/sections/ProductsGrid'
import { HowToOrder } from '@/components/sections/HowToOrder'
import { WhyUs } from '@/components/sections/WhyUs'
import { Reviews } from '@/components/sections/Reviews'
import { FAQ } from '@/components/sections/FAQ'
import { FollowUs } from '@/components/sections/FollowUs'
import { Contact } from '@/components/sections/Contact'
import { SeoIntro } from '@/components/sections/SeoIntro'
import { useLang } from '@/hooks/useLang'
import { useFaqItems } from '@/hooks/useFaqItems'
import { storeJsonLd, faqJsonLd } from '@/lib/seo'
import { SCENES, SCENE_SIZES, sceneSrc, sceneSrcSet } from '@/config/scenes'
import faqIds from '@/data/faq.json'

export default function Home() {
  const { t, lang } = useLang()
  const { hash } = useLocation()
  // Same ids the visible <FAQ /> section renders below — JSON-LD must match what's on the page
  const faqItems = useFaqItems(faqIds as string[])
  // Arriving from another page with #section → scroll to it
  useEffect(() => {
    if (!hash) return
    const id = hash.slice(1)
    const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 80)
    return () => clearTimeout(timer)
  }, [hash])

  return (
    <>
      <Seo
        title={t('meta.title')}
        description={t('meta.description')}
        path="/"
        jsonLd={[storeJsonLd(lang), faqJsonLd(faqItems.map((i) => ({ q: i.title, a: i.content })))]}
        preloadImage={{
          href: sceneSrc(SCENES[0].id),
          srcSet: sceneSrcSet(SCENES[0].id),
          sizes: SCENE_SIZES,
        }}
      />
      <Hero />
      <CarPicker />
      <ProductsGrid />
      <HowToOrder />
      <WhyUs />
      <Reviews />
      <FAQ />
      <FollowUs />
      <Contact />
      <SeoIntro />
    </>
  )
}
