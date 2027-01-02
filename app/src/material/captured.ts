import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { MaterialRules } from '@gamepark/rules-api'

/** The card under a giant */
export const getCaptured = (giant: number | undefined, rules: Pick<MaterialRules, 'material'>) => {
  if (giant === undefined) return undefined
  const card = rules.material(MaterialType.Card).location(LocationType.Captured).parent(giant)
  return card.length ? card : undefined
}
