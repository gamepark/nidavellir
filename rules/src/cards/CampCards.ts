import { DwarfDescription } from './DwarfDescription'
import { DwarfType } from './DwarfType'

export type ArtefactDescription = Partial<DwarfDescription> & {
  /** Points at the end of the game. Those that depend on the army or the coins are in the class Score */
  points?: number
}

const { Warrior, Explorer, Blacksmith, Hunter, Miner } = DwarfType

const mercenary = (type1: DwarfType, points1: number, type2: DwarfType, points2: number): DwarfDescription => ({
  types: [type1, type2],
  grades: { [type1]: [points1], [type2]: [points2] }
})

export const MercenaryWarriorExplorer = mercenary(Warrior, 6, Explorer, 8)
export const MercenaryWarriorBlacksmith = mercenary(Warrior, 6, Blacksmith, 0)
export const MercenaryHunterExplorer = mercenary(Hunter, 0, Explorer, 8)
export const MercenaryHunterMiner = mercenary(Hunter, 0, Miner, 1)
export const MercenaryBlacksmithMiner = mercenary(Blacksmith, 0, Miner, 1)
export const MercenaryWarrior9Explorer = mercenary(Warrior, 9, Explorer, 11)
export const MercenaryHunterBlacksmith = mercenary(Hunter, 0, Blacksmith, 0)
export const MercenaryWarriorMiner = mercenary(Warrior, 6, Miner, 1)
export const MercenaryBlacksmithExplorer = mercenary(Blacksmith, 0, Explorer, 8)
export const MercenaryWarriorHunter = mercenary(Warrior, 6, Hunter, 0)
export const MercenaryExplorerMiner = mercenary(Explorer, 8, Miner, 1)

export const Vegvisir: ArtefactDescription = {
  types: Explorer,
  grades: { [Explorer]: [13] }
}

export const Megingjord: ArtefactDescription = { points: 28 }

/** 24 on the card and in the rulebook, 28 on the summary card: the card wins */
export const Jarnglofi: ArtefactDescription = { points: 24 }

/** An effect when it is taken, during the game, or points to calculate */
export const Artefact: ArtefactDescription = {}
