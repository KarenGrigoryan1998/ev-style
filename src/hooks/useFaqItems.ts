import { useLang } from './useLang'

/** Resolves FAQ ids (src/data/faq.json keys) to translated q/a. `vars` fills {{placeholders}} like {{model}}. */
export function useFaqItems(ids: string[], vars?: Record<string, string>) {
  const { t } = useLang()
  return ids.map((id) => ({ id, title: t(`faq.items.${id}.q`, vars), content: t(`faq.items.${id}.a`, vars) }))
}
