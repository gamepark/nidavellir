import { Material, MaterialGame, MaterialRulesPart } from '@gamepark/rules-api'
import { sum } from 'es-toolkit/compat'
import { ArtefactDescription } from '../../cards/CampCards'
import { Card, CardId, Cards, isArtefact, isHero, isMercenary, isMythology } from '../../cards/Cards'
import { DwarfDescription } from '../../cards/DwarfDescription'
import { DwarfType, dwarfTypes } from '../../cards/DwarfType'
import { MythologyDescription } from '../../cards/MythologyCards'
import { Coins } from '../../coins/Coins'
import { Coin } from '../../material/Coin'
import { Gem } from '../../material/Gem'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { PlayerId } from '../../player/Player'
import { Memory } from '../Memory'
import Army from './Army'
import { CoinGains } from './CoinGains'

export class Score extends MaterialRulesPart {
  private army: Army
  private commandZone: Material

  constructor(
    game: MaterialGame,
    readonly player: PlayerId
  ) {
    super(game)
    this.army = new Army(game, player)
    this.commandZone = this.material(MaterialType.Card).player(this.player).location(LocationType.CommandZone)
  }

  get(type?: DwarfType) {
    switch (type) {
      case DwarfType.Warrior:
        return this.warrior
      case DwarfType.Hunter:
        return this.hunter
      case DwarfType.Miner:
        return this.miner
      case DwarfType.Blacksmith:
        return this.blacksmith
      case DwarfType.Explorer:
        return this.explorer
      default:
        return this.neutral
    }
  }

  get blacksmith() {
    const numberOfRanks = this.army.countGradesOfType(DwarfType.Blacksmith)
    if (numberOfRanks === 0) {
      return 0
    }

    return sum(Array.from(Array(numberOfRanks)).map((_, index) => 3 + index))
  }

  get hunter() {
    const numberOfRanks = this.army.countGradesOfType(DwarfType.Hunter)
    return numberOfRanks * numberOfRanks
  }

  get explorer() {
    const gradeScore = this.army.sumGradesOfType(DwarfType.Explorer)

    const grades = this.army.countGradesOfType(DwarfType.Explorer)
    const garm = this.army.getCard(Card.Garm).length ? grades : 0
    const iduun = this.army.getCard(Card.Idunn)
    if (iduun.length) {
      return gradeScore + 2 * grades + garm
    }

    return gradeScore + garm
  }

  get miner() {
    return (this.army.sumGradesOfType(DwarfType.Miner) + this.ratatosk) * this.army.countGradesOfType(DwarfType.Miner)
  }

  get warrior() {
    const gradeScore = this.army.sumGradesOfType(DwarfType.Warrior)
    const nidhogg = this.army.getCard(Card.Nidhogg).length ? 2 * this.army.countGradesOfType(DwarfType.Warrior) : 0
    return gradeScore + nidhogg + this.warriorMajority
  }

  /** One more point for two grades of miner worth 0, before the multiplication */
  get ratatosk() {
    if (!this.army.getCard(Card.Ratatosk).length) return 0
    return Math.floor(this.army.countGradesWorthNothing(DwarfType.Miner) / 2)
  }

  get warriorMajority() {
    if (this.army.hasMajorityOf(DwarfType.Warrior) && this.army.getCardOfType(DwarfType.Warrior).length) {
      return this.maximumCoinValue
    }

    return 0
  }

  /** With the special gem, which counts with the gold coins */
  get coinsTotal() {
    return this.remind(Memory.TotalCoinValue, this.player) + this.specialGem
  }

  get specialGem() {
    return this.material(MaterialType.Gem).player(this.player).id(Gem.Gem6).length ? 3 : 0
  }

  get maximumCoinValue() {
    // The memory of the base game never goes down, even when the treasure only has a lower coin left
    const gains = new CoinGains(this.game, this.player)
    if (gains.hasExpansion) return Math.max(...gains.values)
    return Coins[this.remind(Memory.MaxCoinId, this.player) as Coin].value
  }

  get coins() {
    return this.material(MaterialType.Coin).player(this.player).getItems()
  }

  get neutral() {
    const gradeScore = sum(this.commandZone.getItems<CardId>().flatMap((item) => (Cards[item.id.front!] as DwarfDescription).grades?.[DwarfType.Neutral] ?? 0))

    return gradeScore + this.dwergBrothers + this.astrid
  }

  get astrid() {
    if (!this.commandZone.id((id: CardId) => id.front === Card.Astrid).length) return 0
    return this.maximumCoinValue
  }

  get dwergBrothers() {
    const dwergBrothers = this.commandZone.filter<CardId>((item) =>
      [Card.DwergAesir, Card.DwergSigmir, Card.DwergJungir, Card.DwergYmir, Card.DwergBergelmir].includes(item.id.front!)
    )

    if (!dwergBrothers.length) return 0
    return [13, 40, 81, 108, 135][dwergBrothers.length - 1]
  }

  get score() {
    return this.warrior + this.hunter + this.miner + this.blacksmith + this.explorer + this.coinsTotal + this.neutral + this.artefacts + this.mythology
  }

  /** Thingvellir */
  get artefacts() {
    if (!this.remind(Memory.Thingvellir)) return 0
    return sum(this.getCards(isArtefact).map((card) => this.getArtefact(card)))
  }

  getArtefact(card: Card): number {
    switch (card) {
      case Card.Draupnir:
        return 6 * new CoinGains(this.game, this.player).highCoins
      case Card.Svalinn:
        return 5 * this.getCards(isHero).length
      case Card.Hrafnsmerki:
        return 5 * this.getCards(isMercenary).length
      case Card.Mjollnir:
        return 2 * Math.max(...dwarfTypes.map((type) => this.army.countGradesOfType(type)))
      default:
        return (Cards[card] as ArtefactDescription).points ?? 0
    }
  }

  /** Idavoll: the animals are counted with their class */
  get mythology() {
    if (!this.remind(Memory.Idavoll)) return 0
    return sum(this.getCards(isMythology).map((card) => this.getMythology(card)))
  }

  getMythology(card: Card): number {
    const { points = 0, track } = Cards[card] as MythologyDescription
    if (track) {
      const index = this.commandZone.id((id: CardId) => id.front === card).getIndex()
      return track[this.material(MaterialType.ForceToken).parent(index).getItem()?.location.x ?? 0]
    }
    if (card === Card.Gymir) return 3 * this.getCapturedValue(card)
    if (card === Card.Surt) return this.getCaptured(card).length ? this.maximumCoinValue : 0
    return points
  }

  getCaptured(giant: Card) {
    const index = this.commandZone.id((id: CardId) => id.front === giant).getIndex()
    return this.material(MaterialType.Card).location(LocationType.Captured).parent(index)
  }

  getCapturedValue(giant: Card) {
    return sum(this.getCaptured(giant).getItems<CardId>().flatMap((item) => Object.values((Cards[item.id.front!] as DwarfDescription).grades ?? {}).flat()))
  }

  private getCards(isKind: (card: Card) => boolean): Card[] {
    return this.material(MaterialType.Card)
      .player(this.player)
      .location((location) => location.type === LocationType.CommandZone || location.type === LocationType.Army)
      .getItems<CardId>()
      .map((item) => item.id.front!)
      .filter(isKind)
  }
}
