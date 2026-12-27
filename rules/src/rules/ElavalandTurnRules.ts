import { isMoveItemType, ItemMove, MaterialMove, MoveItem, PlayerTurnRule } from '@gamepark/rules-api'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Card, CardId, isCampCard, isMythology } from '../cards/Cards'
import { Camp } from './helpers/Camp'
import { Mythology } from './helpers/Mythology'
import PlayerTurn from './helpers/PlayerTurn'
import { Tavern } from './helpers/Tavern'
import { TavernRecruitment } from './helpers/TavernRecruitment'
import { Memory, PreviousRule } from './Memory'
import { FRIGG_CARDS } from './idavoll/FriggRules'
import { RuleId } from './RuleId'

class ElavalandTurnRules extends PlayerTurnRule {
  onRuleStart(): MaterialMove[] {
    const previousRule = this.remind<PreviousRule>(Memory.PreviousRule)
    if (this.game.rule?.id === previousRule?.id) {
      this.forget(Memory.PreviousRule)
      return new PlayerTurn(this.game, this.player).goToEndOfTurn
    }

    if (this.hasExpansion) return this.startWithExpansion

    const moves = this.chooseCardMoves
    if (moves.length === 1) {
      return moves
    }

    return []
  }

  getPlayerMoves() {
    if (this.hasExpansion) return this.expansionMoves
    return this.chooseCardMoves
  }

  get chooseCardMoves() {
    const playerTurn = new PlayerTurn(this.game, this.player)
    const tavern = this.tavern

    const cards = this.material(MaterialType.Card).location((location) => location.type === LocationType.Tavern && location.id === tavern)

    const moves = []
    for (const card of cards.getIndexes()) {
      const locations = playerTurn.getCardLocations(cards.getItem(card).id.front)
      moves.push(...locations.map((location) => cards.index(card).moveItem(location)))
    }

    return moves
  }

  afterItemMove(move: ItemMove) {
    if (!isMoveItemType(MaterialType.Card)(move)) return []
    if (this.hasExpansion) return this.afterChoiceWithExpansion(move)
    const cardsInTavern = this.material(MaterialType.Card).location(LocationType.Tavern).locationId(this.tavern)

    if (this.game.players.length === 2 && !cardsInTavern.length) return []
    // If the card was the last card in tavern for player. ignore it
    const playerTurn = new PlayerTurn(this.game, this.player)
    const choiceConsequences = playerTurn.onChooseCard(move)

    if (choiceConsequences.length) {
      this.memorize<PreviousRule>(Memory.PreviousRule, this.game.rule!)
      return choiceConsequences
    }

    return playerTurn.goToEndOfTurn
  }

  get hasExpansion() {
    return !!this.remind(Memory.Thingvellir) || !!this.remind(Memory.Idavoll)
  }

  get startWithExpansion(): MaterialMove[] {
    const moves = this.expansionMoves
    if (moves.length > 1) return []
    return moves.length ? moves : new PlayerTurn(this.game, this.player).goToEndOfTurn
  }

  /** The cards of the tavern, for the army or for a giant, those of the camp, and the power of Frigg */
  get expansionMoves(): MaterialMove[] {
    const cards = this.tavernCards
    const recruitment = new TavernRecruitment(this.game, this.player)
    const moves = cards.getIndexes().flatMap((index) => recruitment.getMoves(cards.index(index)))
    const camp = new Camp(this.game)
    if (camp.canVisit(this.player)) moves.push(...camp.getTakeMoves(this.player))
    if (this.canUseFrigg) moves.push(...cards.id(({ front }: CardId) => !isMythology(front!)).moveItems({ type: this.deck, x: 0 }))
    return moves
  }

  afterChoiceWithExpansion(move: MoveItem): MaterialMove[] {
    const root = this.game.rule!
    if (move.location.type === this.deck) {
      this.memorize<PreviousRule>(Memory.PreviousRule, root)
      return [...new Mythology(this.game).getPower(this.player, Card.Frigg).deleteItems(), this.startRule(RuleId.Frigg)]
    }
    const turn = new PlayerTurn(this.game, this.player)
    const card = this.material(MaterialType.Card).getItem<CardId>(move.itemIndex).id.front!
    const camp = new Camp(this.game)
    if (isCampCard(card)) {
      this.memorize(Memory.CampVisited, true)
      if (this.game.players.length === 2 && camp.isFirst(this.player)) turn.queue({ id: RuleId.CampDiscard })
    }
    // Someone else has the card of Loki in this tavern: it is free again once his owner has played
    const reservation = new Mythology(this.game).isPlayed ? new Mythology(this.game).getReservation(this.tavern).player(this.player).deleteItems() : []
    const recruitment = new TavernRecruitment(this.game, this.player).afterMove(move)
    const consequences = turn.pendingMoves
    if (!consequences.length) return [...reservation, ...recruitment, ...turn.goToEndOfTurn]
    this.memorize<PreviousRule>(Memory.PreviousRule, root)
    return [...reservation, ...recruitment, ...consequences]
  }

  /** Not for the last round of an age: the three cards would be those of its last tavern */
  get canUseFrigg() {
    const tavern = new Tavern(this.game)
    return new Mythology(this.game).hasPower(this.player, Card.Frigg) && !tavern.isLastRoundOfAge && tavern.ageDeck.length >= FRIGG_CARDS
  }

  get deck() {
    return this.remind(Memory.Age) === 1 ? LocationType.Age1Deck : LocationType.Age2Deck
  }

  get tavernCards() {
    return this.material(MaterialType.Card).location(LocationType.Tavern).locationId(this.tavern)
  }

  get tavern() {
    return this.remind(Memory.Tavern)
  }
}

export { ElavalandTurnRules }
