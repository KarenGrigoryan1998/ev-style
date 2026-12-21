import { Link } from 'react-router-dom'
import { Seo } from '@/components/layout/Seo'
import { Button } from '@/components/ui/Button'
import { useLang } from '@/hooks/useLang'
import { useModelName } from '@/hooks/useModelName'
import { MODELS } from '@/config/catalog'

export default function NotFound() {
  const { t, to } = useLang()
  const modelName = useModelName()
  return (
    <div className="container grid min-h-[70vh] place-items-center pt-24 text-center">
      <Seo title={t('meta.notFoundTitle')} description={t('notFound.text')} path="/404" noindex />
      <div>
        <p className="text-gradient text-7xl font-black">404</p>
        <h1 className="mt-4 text-2xl font-bold text-white">{t('notFound.title')}</h1>
        <p className="mt-2 text-mist-400">{t('notFound.text')}</p>
        <Button to={to('/')} className="mt-8">
          {t('notFound.cta')}
        </Button>
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          <Link to={to('/catalog')} className="rounded-full border border-ev/40 bg-ev/10 px-3.5 py-1.5 text-sm text-ev">
            {t('catalog.title')}
          </Link>
          {MODELS.filter((m) => m.id !== 'OTHER').map((m) => (
            <Link
              key={m.id}
              to={to(`/catalog/${m.id.toLowerCase()}`)}
              className="rounded-full border border-white/[0.08] px-3.5 py-1.5 text-sm text-mist-300 transition-colors hover:border-ev/40 hover:text-ev"
            >
              {modelName(m.id)}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
