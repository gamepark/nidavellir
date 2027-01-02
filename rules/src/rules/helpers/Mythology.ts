import { Material, MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { Card, CardId, Cards } from '../../cards/Cards'
import { DwarfType } from '../../cards/DwarfType'
import { MythologyDescription } from '../../cards/MythologyCards'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { Tavern } from '../../material/Tavern'
import { PlayerId } from '../../player/Player'
import { Memory } from '../Memory'

/** The mythology cards fill the tavern of the Dancing Dragon during the first 3 rounds */
export const MYTHOLOGY_ROUNDS = 3
export const mythologyTavern = Tavern.DancingDragon

/** Idavoll: the gods, the giants and the Valkyries, with their tokens */
export class Mythology extends MaterialRulesPart {
  get isPlayed() {
    return !!this.remind(Memory.Idavoll)
  }

  get isEntering() {
    return this.isPlayed && this.remind(Memory.Round) <= MYTHOLOGY_ROUNDS
  }

  get deck() {
    return this.material(MaterialType.Card).location(LocationType.MythologyDeck)
  }

  getCard(player: PlayerId, card: Card): Material {
    return this.material(MaterialType.Card).player(player).id((id: CardId) => id.front === card)
  }

  /** The token of an Ase, still on the card: the power has not been used yet */
  getPower(player: PlayerId, card: Card): Material {
    return this.material(MaterialType.PowerToken).parent(this.getCard(player, card).getIndex())
  }

  hasPower(player: PlayerId, card: Card) {
    return this.isPlayed && this.getCard(player, card).length > 0 && this.getPower(player, card).length > 0
  }

  getPowerOwner(card: Card): PlayerId | undefined {
    return this.game.players.find((player) => this.hasPower(player, card))
  }

  /** The token with which Loki reserves a card of a tavern */
  get reservation() {
    return this.material(MaterialType.PowerToken).filter((token) => this.material(MaterialType.Card).getItem(token.location.parent!)?.location.type === LocationType.Tavern)
  }

  getReservation(tavern: Tavern) {
    return this.reservation.filter((token) => this.material(MaterialType.Card).getItem(token.location.parent!).location.id === tavern)
  }

  /** Only the owner of Loki can take the card he reserved */
  isReservedByAnother(cardIndex: number, player: PlayerId) {
    if (!this.isPlayed) return false
    const token = this.reservation.parent(cardIndex).getItem()
    return token !== undefined && token.location.player !== player
  }

  /** The giant of this player who waits for a card of this class */
  getGiant(player: PlayerId, type: DwarfType): number | undefined {
    if (!this.isPlayed) return undefined
    return this.material(MaterialType.CaptureToken).player(player).id(type).getItem()?.location.parent
  }

  /** The token of a Valkyrie goes down, and stops at the last notch */
  advance(player: PlayerId | undefined, valkyrie: Card, steps = 1): MaterialMove[] {
    if (player === undefined || !this.isPlayed || steps <= 0) return []
    const card = this.getCard(player, valkyrie)
    if (!card.length) return []
    const token = this.material(MaterialType.ForceToken).parent(card.getIndex())
    if (!token.length) return []
    const { track } = Cards[valkyrie] as MythologyDescription
    const x = token.getItem()!.location.x!
    const next = Math.min(track!.length - 1, x + steps)
    return next === x ? [] : [token.moveItem((item) => ({ ...item.location, x: next }))]
  }
}
