import { Accordion } from '@/components/ui/Accordion'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Reveal } from '@/components/ui/Reveal'
import { buttonClass } from '@/components/ui/Button'
import { ContactButton } from '@/components/ui/ContactButton'
import { MessengerIcon } from '@/components/ui/BrandIcons'
import { useLang } from '@/hooks/useLang'
import { useFaqItems } from '@/hooks/useFaqItems'
import defaultFaqIds from '@/data/faq.json'

interface Props {
  /** Defaults to the full site FAQ (src/data/faq.json). Pass a subset for a model/brand hub FAQ. */
  ids?: string[]
  /** Fills {{placeholders}} in the FAQ text, e.g. { model: 'Deepal S07' } */
  vars?: Record<string, string>
  /** Page already has a container/section wrapper (model/brand hubs) — render inline instead of a full section */
  inline?: boolean
  className?: string
}

export function FAQ({ ids = defaultFaqIds as string[], vars, inline, className = '' }: Props) {
  const { t } = useLang()
  const items = useFaqItems(ids, vars)
  const body = (
    <>
      <SectionTitle id="faq-title" eyebrow={t('faq.eyebrow')} title={t('faq.title')} align={inline ? 'left' : 'center'} />
      <Reveal>
        <Accordion items={items} defaultOpen={items[0]?.id} />
      </Reveal>
      <div className={`mt-8 flex ${inline ? 'justify-start' : 'justify-center'}`}>
        <ContactButton channel="messenger" placement="faq" className={buttonClass('ghost', 'md')}>
          <MessengerIcon size={18} className="text-[#4FA3FF]" />
          {t('faq.more')}
        </ContactButton>
      </div>
    </>
  )
  if (inline) return <div className={className}>{body}</div>
  return (
    <section id="faq" className={`section bg-night-950 ${className}`} aria-labelledby="faq-title">
      <div className="container max-w-3xl">{body}</div>
    </section>
  )
}
