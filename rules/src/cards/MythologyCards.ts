import { DwarfDescription } from './DwarfDescription'
import { DwarfType } from './DwarfType'

export type MythologyDescription = Partial<DwarfDescription> & {
  /** Points of an Ase */
  points?: number
  /** The class a giant captures */
  captures?: DwarfType
  /** Points of a Valkyrie, for each notch of her Strength track */
  track?: number[]
}

const { Warrior, Explorer, Blacksmith, Hunter, Miner } = DwarfType

export const Gymir: MythologyDescription = { captures: Explorer }
export const Surt: MythologyDescription = { captures: Warrior }
export const Thrivaldi: MythologyDescription = { captures: Blacksmith }
export const Skymir: MythologyDescription = { captures: Hunter }
export const Hrungnir: MythologyDescription = { captures: Miner }

export const Durathor: MythologyDescription = { types: Hunter, grades: { [Hunter]: [0] } }
export const Garm: MythologyDescription = { types: Explorer, grades: { [Explorer]: [9, 0] } }
export const Hreasvelg: MythologyDescription = { types: Blacksmith, grades: { [Blacksmith]: [0] } }
export const Nidhogg: MythologyDescription = { types: Warrior, grades: { [Warrior]: [5] } }
export const Ratatosk: MythologyDescription = { types: Miner, grades: { [Miner]: [2] } }

export const Freya: MythologyDescription = { points: 15 }
export const Loki: MythologyDescription = { points: 8 }
export const Frigg: MythologyDescription = { points: 12 }
export const Odin: MythologyDescription = { points: 0 }
export const Thor: MythologyDescription = { points: 8 }

export const Svafa: MythologyDescription = { track: [0, 4, 8, 16] }
export const Olrun: MythologyDescription = { track: [0, 3, 6, 10, 16] }
export const Hildr: MythologyDescription = { track: [0, 8, 16, 0] }
export const Brynhildr: MythologyDescription = { track: [0, 3, 6, 10, 16] }
export const Sigrdrifa: MythologyDescription = { track: [0, 0, 8, 16] }
