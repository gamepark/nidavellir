import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { MaterialDescription } from '@gamepark/react-game'
import { cardDescription } from './DwarfCardDescription'
import { distinctionDescription } from './DistinctionCardDescription'
import { coinDescription } from './CoinDescription'
import { gemDescription } from './GemDescription'
import { ForceTokenDescription } from './tokens/ForceTokenDescription'
import { captureTokenDescription, classTokenDescription, powerTokenDescription } from './tokens/tokenDescriptions'

export const material: Partial<Record<MaterialType, MaterialDescription>> = {
  [MaterialType.Card]: cardDescription,
  [MaterialType.Distinction]: distinctionDescription,
  [MaterialType.Coin]: coinDescription,
  [MaterialType.Gem]: gemDescription,
  [MaterialType.PowerToken]: powerTokenDescription,
  [MaterialType.ForceToken]: new ForceTokenDescription(),
  [MaterialType.CaptureToken]: captureTokenDescription,
  [MaterialType.ClassToken]: classTokenDescription
}
