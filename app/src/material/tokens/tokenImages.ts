import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import CaptureBlacksmith from '../../images/tokens/capture-blacksmith.png'
import CaptureExplorer from '../../images/tokens/capture-explorer.png'
import CaptureHunter from '../../images/tokens/capture-hunter.png'
import CaptureMiner from '../../images/tokens/capture-miner.png'
import CaptureWarrior from '../../images/tokens/capture-warrior.png'

export const captureImages: Record<number, string> = {
  [DwarfType.Blacksmith]: CaptureBlacksmith,
  [DwarfType.Hunter]: CaptureHunter,
  [DwarfType.Miner]: CaptureMiner,
  [DwarfType.Explorer]: CaptureExplorer,
  [DwarfType.Warrior]: CaptureWarrior
}
