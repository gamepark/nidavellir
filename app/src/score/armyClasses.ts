import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import Images from '../images/Images'

/** The color and the icon of each class, on its pennant and in the score */
export const armyClasses: Record<DwarfType, { color: string; icon: string }> = {
  [DwarfType.Blacksmith]: { color: '#4c3a9c', icon: Images.BlacksmithIcon },
  [DwarfType.Hunter]: { color: '#0f7a45', icon: Images.HunterIcon },
  [DwarfType.Miner]: { color: '#dd7719', icon: Images.MinerIcon },
  [DwarfType.Explorer]: { color: '#2585c7', icon: Images.ExplorerIcon },
  [DwarfType.Warrior]: { color: '#a32c1f', icon: Images.WarriorIcon },
  [DwarfType.Neutral]: { color: '#33323a', icon: Images.CommandIcon }
}
