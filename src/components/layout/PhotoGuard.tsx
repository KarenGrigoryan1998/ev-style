import { useEffect } from 'react'
import { useLang } from '@/hooks/useLang'
import { showToast } from '@/lib/toast'

const MEDIA = 'img,video,canvas'

/**
 * Makes photos hard to take: no right-click / long-press "Save image", no dragging to the desktop.
 * (CSS part is in index.css. No website can block screenshots — that's what the EVStyle Armenia stamp is for.)
 */
export function PhotoGuard() {
  const { t } = useLang()
  useEffect(() => {
    const onMenu = (e: MouseEvent) => {
      // Some browsers offer "Save image" even when a link or overlay covers the photo → look underneath too
      const hit = (e.target as Element | null)?.closest?.(MEDIA) ?? document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.matches(MEDIA))
      if (!hit) return
      e.preventDefault()
      showToast(t('common.photoProtected'), 2000)
    }
    const onDrag = (e: DragEvent) => {
      const el = e.target as Element | null
      if (el?.matches?.(MEDIA) || el?.querySelector?.(MEDIA)) e.preventDefault()
    }
    document.addEventListener('contextmenu', onMenu)
    document.addEventListener('dragstart', onDrag)
    return () => {
      document.removeEventListener('contextmenu', onMenu)
      document.removeEventListener('dragstart', onDrag)
    }
  }, [t])
  return null
}
