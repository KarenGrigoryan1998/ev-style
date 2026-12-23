/** Remembers the visitor's car (last model they chose), so the catalogue opens on it and order messages name it */
import { findModel, type ModelId } from '@/config/catalog'
import type { Product } from './types'

const KEY = 'evstyle-car'

export function getMyCar(): ModelId | null {
  try {
    return findModel(localStorage.getItem(KEY))?.id ?? null
  } catch {
    return null
  }
}

export function setMyCar(id: ModelId | null) {
  try {
    if (id) localStorage.setItem(KEY, id)
    else localStorage.removeItem(KEY)
  } catch {
    /* storage blocked — the site works the same, it just doesn't remember */
  }
}

/** The remembered car, only when this product fits it */
export function myCarFor(product?: Product): ModelId | undefined {
  const car = getMyCar()
  return car && product?.models.includes(car) ? car : undefined
}

/** Car to open when someone enters the plain catalogue ("all products" links and the "All" button pass a state to skip it) */
export function carToOpen(pathname: string, search: string, state: unknown): ModelId | null {
  const s = state as { showAll?: boolean; keepScroll?: boolean } | null
  if (!/\/catalog\/?$/.test(pathname) || new URLSearchParams(search).has('model') || s?.showAll || s?.keepScroll) return null
  return getMyCar()
}
