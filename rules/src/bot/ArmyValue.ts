import { MaterialRulesPart } from '@gamepark/rules-api'
import { sum, sumBy } from 'es-toolkit/compat'
import { Card, CardId, isGiant, isMercenary } from '../cards/Cards'
import { MythologyDescription } from '../cards/MythologyCards'
import { Cards } from '../cards/Cards'
import { DwarfType, dwarfTypes } from '../cards/DwarfType'
import { Distinctions } from '../cards/Distinctions'
import { distinctions } from '../material/Distinction'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { taverns } from '../material/Tavern'
import { PlayerId } from '../player/Player'
import Army from '../rules/helpers/Army'
import { Camp } from '../rules/helpers/Camp'
import { Score } from '../rules/helpers/Score'
import { Memory, Pending } from '../rules/Memory'
import { RuleId } from '../rules/RuleId'

/** What the bot expects from a hero that comes later, and from each distinction */
export const HERO_VALUE = 15
const DISTINCTION_VALUE = 7

/** What a card brings later, when all the game remains to be played. Its points of the end of the game are already in the score */
const futureValues: Partial<Record<Card, number>> = {
  [Card.Uline]: 9,
  [Card.Jarika]: 8,
  [Card.Zolkur]: 4,
  [Card.Draupnir]: 6,
  [Card.Svalinn]: 8,
  [Card.Hrafnsmerki]: 5,
  [Card.Mjollnir]: 6,
  [Card.FafnirBaleygr]: 14,
  [Card.Brisingamens]: -5,
  [Card.Odin]: 8,
  [Card.Svafa]: 9,
  [Card.Olrun]: 9,
  [Card.Hildr]: 9,
  [Card.Brynhildr]: 9,
  [Card.Sigrdrifa]: 7
}

/** What the effects that the bot does not play in its head are worth */
const effectValues: Partial<Record<RuleId, number>> = {
  [RuleId.RecruitHero]: HERO_VALUE,
  [RuleId.Grid]: 7,
  [RuleId.Bonfur]: -5,
  [RuleId.Dagda]: -10,
  [RuleId.Hofud]: 8,
  [RuleId.PickCamp]: 10,
  [RuleId.PickDiscard]: 9,
  [RuleId.PlaceSpecialCard]: 6,
  [RuleId.Skymir]: 18,
  [RuleId.Frigg]: 11,
  [RuleId.Hrungnir]: 10,
  [RuleId.Khrad]: 10,
  [RuleId.Vidofnir]: 5
}

/** What the game of a player is worth: the points they have, and those they can expect from the cards that remain to be taken */
export class ArmyValue extends MaterialRulesPart {
  constructor(
    game: ConstructorParameters<typeof MaterialRulesPart>[0],
    readonly player: PlayerId
  ) {
    super(game)
  }

  get value(): number {
    const score = new Score(this.game, this.player)
    return (
      score.score -
      score.warriorMajority +
      this.warriorMajority +
      this.columnsPotential +
      this.linesPotential +
      this.distinctionsPotential +
      this.coinsPotential +
      this.cardsPotential +
      this.pendingValue
    )
  }

  /** The share of the game that remains, from 1 to 0 */
  get remainingTime() {
    return this.remainingCards / this.totalCards
  }

  /** One card per tavern until the end of the game */
  get remainingCards() {
    const taverns = this.game.rule?.id === RuleId.Bids ? 3 : 3 - (this.remind<number | undefined>(Memory.Tavern) ?? 0)
    return Math.max(0, this.totalCards - 3 * this.remind(Memory.Round) + taverns)
  }

  get totalCards() {
    return taverns.length * ((this.game.players.length <= 3 ? 8 : 6) + (this.remind(Memory.Idavoll) ? 1 : 0))
  }

  private get army() {
    return new Army(this.game, this.player)
  }

  private get cards(): Card[] {
    return this.material(MaterialType.Card)
      .player(this.player)
      .location(({ type }) => type === LocationType.Army || type === LocationType.CommandZone)
      .getItems<CardId>()
      .map((item) => item.id.front!)
  }

  /** The chances to have more grades than the others in a class when it counts */
  private getMajorityChances(type: DwarfType, remainingCards: number) {
    const mine = this.army.countGradesOfType(type, true)
    const others = this.game.players.filter((player) => player !== this.player).map((player) => new Army(this.game, player).countGradesOfType(type, true))
    const lead = mine - Math.max(...others)
    return 1 / (1 + Math.exp((-2.5 * lead) / (1 + remainingCards / 5) + (this.game.players.length - 2) * 0.3 * Math.min(1, remainingCards / 6)))
  }

  private get warriorMajority() {
    const score = new Score(this.game, this.player)
    if (this.remainingCards === 0) return score.warriorMajority
    return this.army.getCardOfType(DwarfType.Warrior).length ? this.getMajorityChances(DwarfType.Warrior, this.remainingCards) * score.maximumCoinValue : 0
  }

  /** The more grades a class of blacksmiths, hunters or miners has, the more each new one brings: the next ones make the first ones worth it */
  private get columnsPotential() {
    const coming = this.remainingCards / 7
    const army = this.army
    const blacksmiths = army.countGradesOfType(DwarfType.Blacksmith)
    const hunters = army.countGradesOfType(DwarfType.Hunter)
    const miners = army.countGradesOfType(DwarfType.Miner)
    return coming * (blacksmiths + 2 * hunters + miners + army.sumGradesOfType(DwarfType.Miner))
  }

  /** The next lines of 5 grades: each one brings a hero, if there is still time to complete it */
  private get linesPotential() {
    if (this.cards.includes(Card.Megingjord)) return 0
    const army = this.army
    const grades = dwarfTypes.map((type) => army.countGradesOfType(type, true))
    const lines = Math.min(...grades)
    return sum(
      [1, 2, 3].map((next) => {
        const missing = sumBy(grades, (count) => Math.max(0, lines + next - count))
        return HERO_VALUE * Math.max(0, 1 - missing / (0.75 * this.remainingCards + 0.5))
      })
    )
  }

  private get distinctionsPotential() {
    if (this.remind(Memory.Age) !== 1) return 0
    const remaining = Math.max(0, this.remainingCards - this.totalCards / 2)
    return sum(distinctions.map((distinction) => DISTINCTION_VALUE * this.getMajorityChances(Distinctions[distinction].majorityOf, remaining)))
  }

  /** Better coins win the next bids, and make the next exchanges better */
  private get coinsPotential() {
    const score = new Score(this.game, this.player)
    return this.remainingTime * (0.6 * (score.coinsTotal - score.specialGem - 14) + 0.3 * score.maximumCoinValue)
  }

  private get cardsPotential() {
    const time = this.remainingTime
    return sum(
      this.cards.map((card) => {
        if (card === Card.Ylud) return 14
        if (card === Card.Astrid) return 6 * time
        if (isMercenary(card)) return this.isInArmy(card) ? 0 : 8
        if (isGiant(card)) return this.isWaiting(card) ? 14 * Math.min(1, 2 * time) : 0
        return (futureValues[card] ?? 0) * time
      })
    )
  }

  private isInArmy(card: Card) {
    return this.army.getCard(card).length > 0
  }

  private isWaiting(giant: Card) {
    const { captures } = Cards[giant] as MythologyDescription
    return this.material(MaterialType.CaptureToken).player(this.player).id(captures).length > 0
  }

  /** A coin to improve */
  private get pendingBonus(): number {
    return this.remind<number | undefined>(Memory.TransformBonus) ?? 0
  }

  /** The effects that still wait for a choice */
  private get pendingValue() {
    const waiting = [...(this.remind<Pending[] | undefined>(Memory.Pending) ?? []).map(({ id }) => id), this.game.rule!.id as RuleId]
    const heroes = new Camp(this.game).isPlayed || this.remind(Memory.Idavoll) || this.game.rule!.id === RuleId.RecruitHero ? 0 : this.remind(Memory.Recruitments) || 0
    return heroes * HERO_VALUE + this.pendingBonus + sum(waiting.map((id) => effectValues[id] ?? 0))
  }
}
