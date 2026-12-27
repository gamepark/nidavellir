import { isMoveItemType, Location, Material, MaterialGame, MaterialItem, MaterialMove, MaterialRulesPart, MoveItem } from '@gamepark/rules-api'
import { Card, Cards, HeroesEffects, isDwarfDescription, isHero, isHeroDescription, isRoyalOffering, isRoyalOfferingDescription } from '../../cards/Cards'
import { CardId, isArtefact, isMercenary, isMythicalAnimal, isMythology, isSimpleDwarf } from '../../cards/Cards'
import { DwarfDescription, getTypes } from '../../cards/DwarfDescription'
import { DwarfType, dwarfTypes } from '../../cards/DwarfType'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { PlayerId } from '../../player/Player'
import { Effect, Memory, Pending, PreviousRule } from '../Memory'
import { RuleId } from '../RuleId'
import Army from './Army'
import { ArmyDiscard } from './ArmyDiscard'
import { Camp } from './Camp'
import { Mythology } from './Mythology'
import { Tavern } from './Tavern'
import { Trade } from './Trade'
import { TurnOrder } from './TurnOrder'

export default class PlayerTurn extends MaterialRulesPart {
  private heroCount: number

  constructor(
    game: MaterialGame,
    readonly player: PlayerId
  ) {
    super(game)
    this.heroCount = this.material(MaterialType.Card)
      .player(player)
      .filter<CardId>((item) => isHero(item.id.front!)).length
    this.heroCount -= this.remind(Memory.FreeHeroes, player) ?? 0
  }

  get endOfTurnMoves(): MaterialMove[] {
    if (this.canUseOdin) return [this.startPlayerTurn(RuleId.Odin, this.player)]
    const turnOrder = new TurnOrder(this.game, this.player)
    if (!turnOrder.isLastPlayer) return turnOrder.goToNextPlayerMoves

    const moves: MaterialMove[] = this.discardTavernMoves
    const trade = new Trade(this.game)
    if (this.game.rule?.id !== RuleId.GemTrade && trade.exists) {
      moves.push(...trade.goToGemExchangeMoves)
      return moves
    }

    moves.push(...new Tavern(this.game).end)
    return moves
  }

  get discardTavernMoves() {
    const cards = this.material(MaterialType.Card).location(LocationType.Tavern).locationId(this.tavern)
    if (!cards.length) return []

    if (this.hasExpansion) {
      const isLeavingGame = ({ front }: CardId) => isMythology(front!)
      return [
        ...cards.id(isLeavingGame).deleteItems(),
        ...cards.id((id: CardId) => !isLeavingGame(id)).moveItems({ type: LocationType.Discard, id: MaterialType.Card })
      ]
    }
    return cards.moveItems({ type: LocationType.Discard, id: MaterialType.Card })
  }

  get effect() {
    return this.remind<Effect>(Memory.Effect)
  }

  get goToEffect() {
    if (!this.effect) return []
    return [this.startRule(this.effect)]
  }

  get hasRecruitment() {
    return this.remind(Memory.Recruitments)
  }

  get goToRecruitment() {
    if (!this.hasRecruitment) return []
    return [this.startRule(RuleId.RecruitHero)]
  }

  get tavern() {
    return this.remind(Memory.Tavern)
  }

  get effectMoves(): MaterialMove[] {
    if (this.hasExpansion) return this.pendingMoves
    const moves = []
    const goToRecruitment = this.goToRecruitment
    if (goToRecruitment.length) {
      moves.push(...goToRecruitment)
      return moves
    }

    const effectMoves = this.goToEffect
    if (effectMoves.length) {
      moves.push(...effectMoves)
      return moves
    }

    if (this.previousRule) {
      moves.push(...this.moveToPreviousRule)
      return moves
    }

    return []
  }

  get goToEndOfTurn() {
    return [this.startRule(RuleId.EndOfTurn)]
  }

  get moveToPreviousRule() {
    if (!this.previousRule) return []
    const previousRule = this.previousRule
    if (previousRule.id === this.ruleId || !previousRule?.player) return []
    return [this.startRule(previousRule.id)]
  }

  get ruleId() {
    return this.game.rule?.id
  }

  get previousRule() {
    return this.remind<PreviousRule>(Memory.PreviousRule)
  }

  onChooseCard(move: MoveItem): MaterialMove[] {
    if (this.hasExpansion) {
      this.queueEffects(move)
      return this.pendingMoves
    }
    const movedItem = this.material(MaterialType.Card).getItem(move.itemIndex)
    this.applyEffect(movedItem)

    const thrudMoves = this.mayMoveThrud(move)
    this.mayRecruitNewHeroes(move)

    if (thrudMoves.length) {
      return thrudMoves
    }

    return this.effectMoves
  }

  applyEffect(item: MaterialItem) {
    const cardId = (item.id as CardId).front!
    const description = Cards[cardId]

    if (isRoyalOfferingDescription(cardId, description)) {
      this.memorize(Memory.TransformBonus, description.bonus)
      this.memorize<Effect>(Memory.Effect, RuleId.TransformCoin)
    }

    if (isHeroDescription(cardId, description)) {
      const effect = HeroesEffects[cardId]
      if (effect) this.memorize<Effect>(Memory.Effect, effect)
    }
  }

  mayRecruitNewHeroes(move: MaterialMove) {
    const recruitHeroCount = this.computeRecruitHeroCount(move)
    if (recruitHeroCount > 0) {
      this.memorize(Memory.Recruitments, recruitHeroCount)
    }
  }

  mayMoveThrud(move: MaterialMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Card)(move) || move.location.type !== LocationType.Army) return []

    const thrud = new Army(this.game, this.player).getCard(Card.Thrud)
    if (!thrud.length || thrud.getIndex() === move.itemIndex || thrud.getItem()?.location?.id !== move.location.id) return []

    return [this.startRule(RuleId.Thrud)]
  }

  computeRecruitHeroCount(move: MaterialMove): number {
    const army = new Army(this.game, this.player)
    if (!isMoveItemType(MaterialType.Card)(move) || move.location.type !== LocationType.Army) return 0

    const card = army.getItem(move.itemIndex)
    const gradesByTypes = {
      [DwarfType.Blacksmith]: army.countGradesOfType(DwarfType.Blacksmith, true),
      [DwarfType.Hunter]: army.countGradesOfType(DwarfType.Hunter, true),
      [DwarfType.Warrior]: army.countGradesOfType(DwarfType.Warrior, true),
      [DwarfType.Explorer]: army.countGradesOfType(DwarfType.Explorer, true),
      [DwarfType.Miner]: army.countGradesOfType(DwarfType.Miner, true)
    }

    const minGradesBeforeCard = Math.min(
      gradesByTypes[DwarfType.Blacksmith] - army.getCardGradesCount(card, DwarfType.Blacksmith, true),
      gradesByTypes[DwarfType.Hunter] - army.getCardGradesCount(card, DwarfType.Hunter, true),
      gradesByTypes[DwarfType.Warrior] - army.getCardGradesCount(card, DwarfType.Warrior, true),
      gradesByTypes[DwarfType.Explorer] - army.getCardGradesCount(card, DwarfType.Explorer, true),
      gradesByTypes[DwarfType.Miner] - army.getCardGradesCount(card, DwarfType.Miner, true)
    )

    const minGradesAfterCard = Math.min(
      gradesByTypes[DwarfType.Blacksmith],
      gradesByTypes[DwarfType.Hunter],
      gradesByTypes[DwarfType.Warrior],
      gradesByTypes[DwarfType.Explorer],
      gradesByTypes[DwarfType.Miner]
    )

    const recruitmentCount = minGradesAfterCard - minGradesBeforeCard
    // It's not possible to recruit more hero than the number of completed row
    if (this.heroCount >= minGradesAfterCard) {
      return 0
    }

    return recruitmentCount
  }

  getCardLocations(card: Card): Location[] {
    const description = Cards[card]

    if (isMythicalAnimal(card) || card === Card.Vegvisir) {
      return getTypes(description as DwarfDescription).map((type) => ({ type: LocationType.Army, id: type, player: this.player }))
    }

    if (isMythology(card) || isArtefact(card) || isMercenary(card)) {
      return [{ type: LocationType.CommandZone, player: this.player }]
    }

    if (card === Card.Thrud) {
      return dwarfTypes.map((type) => ({ type: LocationType.Army, id: type, player: this.player }))
    }

    if (isHeroDescription(card, description) && getTypes(description).includes(DwarfType.Neutral)) {
      return [{ type: LocationType.CommandZone, player: this.player }]
    }

    if (isDwarfDescription(card, description) || isHeroDescription(card, description)) {
      return getTypes(description).map((type) => ({ type: LocationType.Army, id: type, player: this.player }))
    }

    return [{ type: LocationType.Discard, id: MaterialType.Card }]
  }

  /** With an expansion, effects trigger one another: they wait in a pile, and the last one that came is played first */
  get hasExpansion(): boolean {
    return !!this.remind(Memory.Thingvellir) || !!this.remind(Memory.Idavoll)
  }

  get pending(): Pending[] {
    return this.remind<Pending[] | undefined>(Memory.Pending) ?? []
  }

  queue(...effects: Pending[]) {
    if (effects.length) this.memorize<Pending[]>(Memory.Pending, [...this.pending, ...effects])
  }

  /** The heroes of the lines come after the effect of the card, and Thrud gives way before anything else */
  queueEffects(move: MoveItem) {
    const movedItem = this.material(MaterialType.Card).getItem<CardId>(move.itemIndex)
    this.queue(...Array.from({ length: this.countLineHeroes(move) }, () => ({ id: RuleId.RecruitHero })))
    this.queue(...this.getCardEffects(movedItem.id.front!))
    if (this.mayMoveThrud(move).length) this.queue({ id: RuleId.Thrud })
  }

  countLineHeroes(move: MoveItem): number {
    if (new Camp(this.game).hasCard(this.player, Card.Megingjord)) return 0
    const count = this.computeRecruitHeroCount(move)
    if (count <= 0) return 0
    const army = new Army(this.game, this.player)
    const lines = Math.min(...dwarfTypes.map((type) => army.countGradesOfType(type, true)))
    const coming = this.pending.filter(({ id, free }) => id === RuleId.RecruitHero && !free).length
    return Math.max(0, Math.min(count, lines - this.heroCount - coming))
  }

  /** What a card does when it comes, the last one first */
  getCardEffects(card: Card): Pending[] {
    const description = Cards[card]
    if (isRoyalOfferingDescription(card, description)) return [{ id: RuleId.TransformCoin, bonus: description.bonus }]
    switch (card) {
      case Card.Olwyn:
        return [
          { id: RuleId.PlaceSpecialCard, card: Card.OlwynDouble },
          { id: RuleId.PlaceSpecialCard, card: Card.OlwynDouble }
        ]
      case Card.Zolkur:
        this.memorize(Memory.Zolkur, true, this.player)
        return []
      case Card.Brisingamens:
        return [{ id: RuleId.PickDiscard }, { id: RuleId.PickDiscard }]
      case Card.Gjallarhorn:
        return [{ id: RuleId.RecruitHero }]
      case Card.Vidofnir:
        return [{ id: RuleId.Vidofnir }]
      case Card.Hofud:
        return [{ id: RuleId.Hofud }]
      case Card.Hreasvelg:
        return [{ id: RuleId.PlaceSpecialCard, card: Card.Gullinbursti }]
      case Card.Olrun:
        return [{ id: RuleId.Olrun }]
      default: {
        const effect = HeroesEffects[card]
        return effect ? [{ id: effect }] : []
      }
    }
  }

  getCaptureEffects(giant: Card): Pending[] {
    switch (giant) {
      case Card.Thrivaldi:
        return [{ id: RuleId.RecruitHero, free: true }]
      case Card.Skymir:
        return [{ id: RuleId.Skymir }]
      case Card.Hrungnir:
        return [{ id: RuleId.Hrungnir }]
      default:
        return []
    }
  }

  /** The next effect that waits, or the rule that all of them interrupted */
  get pendingMoves(): MaterialMove[] {
    const pending = this.pending.slice()
    while (pending.length) {
      const effect = pending.pop()!
      if (!this.isPossible(effect)) continue
      this.applyPending(pending, effect)
      return [this.startPlayerTurn(effect.id, this.player)]
    }
    this.savePending(pending)
    const previousRule = this.previousRule
    if (!previousRule || previousRule.id === this.ruleId) return []
    return [this.startPlayerTurn(previousRule.id, this.player)]
  }

  applyPending(pending: Pending[], effect: Pending) {
    this.savePending(pending)
    if (effect.bonus !== undefined) this.memorize(Memory.TransformBonus, effect.bonus)
    if (effect.card !== undefined) this.memorize(Memory.SpecialCard, effect.card)
    if (effect.free) this.memorize(Memory.FreeHeroes, (count: number = 0) => count + 1, this.player)
  }

  /** For whoever could not tell that an effect was over, because of what is hidden: the rule that starts says which effect comes */
  followPending(next: RuleId) {
    const pending = this.pending.slice()
    const index = pending.map(({ id }) => id).lastIndexOf(next)
    if (index === -1) this.savePending([])
    else this.applyPending(pending.slice(0, index), pending[index])
  }

  savePending(pending: Pending[]) {
    if (pending.length) this.memorize<Pending[]>(Memory.Pending, pending)
    else this.forget(Memory.Pending)
  }

  /** An effect with nothing to choose from is lost */
  isPossible({ id, card }: Pending): boolean {
    switch (id) {
      case RuleId.PickDiscard:
        return this.pickableDiscard.length > 0
      case RuleId.PickCamp:
        return new Camp(this.game).cards.length > 0
      case RuleId.PlaceSpecialCard:
        return this.getReserve(card!).length > 0
      case RuleId.Skymir:
        return new Mythology(this.game).deck.length > 0
      case RuleId.Bonfur:
        return new ArmyDiscard(this.game, this.player).getColumns(DwarfType.Blacksmith).length > 0
      case RuleId.Dagda:
        return new ArmyDiscard(this.game, this.player).getColumns(DwarfType.Hunter).length > 0
      case RuleId.Hofud:
        return this.game.players.some((player) => player !== this.player && new ArmyDiscard(this.game, player).warriors.length > 0)
      default:
        return true
    }
  }

  /** The cards of the camp and of the mythology are never in this discard pile for Andumia and Brísingamens */
  get pickableDiscard() {
    return this.material(MaterialType.Card)
      .location(LocationType.Discard)
      .id(({ front }: CardId) => isSimpleDwarf(front!) || isRoyalOffering(front!))
  }

  getReserve(card: Card) {
    return this.material(MaterialType.Card)
      .location(LocationType.Reserve)
      .id((id: CardId) => id.front === card)
  }

  /** Someone who does not hold Odin, or a neutral hero to give back, is never asked */
  get canUseOdin(): boolean {
    const mythology = new Mythology(this.game)
    const cards = this.material(MaterialType.Card)
    return this.ruleId !== RuleId.Odin && mythology.hasPower(this.player, Card.Odin) && getNeutralHeroes(cards.player(this.player)).length > 0 && getNeutralHeroes(cards.location(LocationType.HeroesDeck)).length > 0
  }
}

export const getNeutralHeroes = (cards: Material) =>
  cards.id(({ front }: CardId) => front !== undefined && isHero(front) && getTypes(Cards[front] as DwarfDescription).includes(DwarfType.Neutral))
