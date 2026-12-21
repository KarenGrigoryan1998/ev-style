/**
 * Typed access to brands.json (car brand hubs). To add a brand: add an entry here (see SEO_CHANGES.md).
 */
import data from './brands.json'

export interface Brand {
  id: string
  name: string
  models: string[]
  published: boolean
}

export const BRANDS = data.brands as Brand[]

export const findBrand = (id: string | null | undefined) => BRANDS.find((b) => b.id.toLowerCase() === id?.toLowerCase())

/** The published brand that a model belongs to, if any (used for breadcrumbs and "other models of this brand") */
export const brandOfModel = (modelId: string) => BRANDS.find((b) => b.published && b.models.includes(modelId))
