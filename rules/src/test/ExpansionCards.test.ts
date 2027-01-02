import { isCustomMoveType, isDeleteItemType, isMoveItemType, MaterialItem, MaterialMove } from '@gamepark/rules-api'
import { beforeEach, describe, expect, it } from 'vitest'
import { Card, CardDeck, CardId } from '../cards/Cards'
import { DwarfType } from '../cards/DwarfType'
import { Coins } from '../coins/Coins'
import { Coin } from '../material/Coin'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerBoardSpace } from '../material/PlayerBoardSpace'
import { CustomMoveType } from '../moves/CustomMoveType'
import { Memory } from '../rules/Memory'
import { RuleId } from '../rules/RuleId'
import { Score } from '../rules/helpers/Score'
import { run, seedRandom, setup, TestRules } from './playGame'

const { Blacksmith, Hunter, Miner, Explorer, Warrior } = DwarfType
let rules: TestRules

const cards = () => rules.material(MaterialType.Card)
const find = (front: Card) => cards().id((id: CardId) => id.front === front)
const place = (front: Card, location: MaterialItem['location']) => {
  const index = find(front).getIndexes().find((i) => cards().getItem(i).location.player === undefined)
  if (index === undefined) throw new Error(`No ${Card[front]} left`)
  const x = cards().location(location.type).player(location.player).locationId(location.id).length
  rules.game.items[MaterialType.Card]![index].location = { x, ...location } as never
  return index
}
const army = (player: number, id: DwarfType, ...fronts: Card[]) => fronts.map((front) => place(front, { type: LocationType.Army, id, player }))
const command = (player: number, ...fronts: Card[]) => fronts.map((front) => place(front, { type: LocationType.CommandZone, player }))
const give = (type: MaterialType, item: MaterialItem) => (rules.game.items[type] ??= []).push(item as never)
const play = (move: MaterialMove | undefined) => {
  expect(move, 'this move should be legal').toBeDefined()
  run(rules, move as never)
}
const legal = (player: number) => rules.getLegalMoves(player) as MaterialMove[]
/** Moves of a given card */
const movesOf = (player: number, front: Card) => legal(player).filter((move) => isMoveItemType(MaterialType.Card)(move) && (cards().getItem(move.itemIndex).id as CardId).front === front)
const custom = (player: number, type: CustomMoveType) => legal(player).filter((move) => isCustomMoveType(type)(move))
const score = (player: number) => new Score(rules.game, player)
const ruleId = () => rules.game.rule?.id
const coinsOf = (player: number) => rules.material(MaterialType.Coin).player(player).getItems<Coin>().map((coin) => Coins[coin.id].value).sort((a, b) => a - b)

/** The first tavern opens: player 1 bids 5, player 2 bids 4 and player 3 bids 3 */
const openTavern = (options: { players?: number; thingvellir?: boolean; idavoll?: boolean }, tavern: Card[]) => {
  const players = options.players ?? 3
  seedRandom(1)
  rules = setup({ ...options, players })
  cards().location(LocationType.Tavern).locationId(1).getIndexes().forEach((index) => (rules.game.items[MaterialType.Card]![index].location = { type: LocationType.Age1Deck, x: 100 + index } as never))
  tavern.forEach((front, x) => {
    const index = find(front).filter((item) => item.location.type === LocationType.Age1Deck || item.location.type === LocationType.Age2Deck || item.location.type === LocationType.MythologyDeck).getIndexes()[0]
    rules.game.items[MaterialType.Card]![index].location = { type: LocationType.Tavern, id: 1, x } as never
  })
}
const bid = (bids = [Coin.Coin5, Coin.Coin4, Coin.Coin3]) => {
  for (const player of rules.players) {
    const coins = rules.material(MaterialType.Coin).player(player)
    const first = coins.location(LocationType.Hand).id(bids[player - 1]).getIndexes()[0]
    const others = coins.location(LocationType.Hand).getIndexes().filter((index) => index !== first)
    ;[first, ...others].forEach((index, i) => (rules.game.items[MaterialType.Coin]![index].location = { type: LocationType.PlayerBoard, id: PlayerBoardSpace.LaughingGoblin + i, player } as never))
  }
  run(rules, rules.startRule(RuleId.BidRevelation) as never)
}

beforeEach(() => seedRandom(1))

describe('Thingvellir', () => {
  const three = [Card.WarriorGrade3_1, Card.Hunter1, Card.Blacksmith1]

  it('lets only the highest bid go to the camp', () => {
    openTavern({ thingvellir: true }, three)
    bid()
    expect(cards().location(LocationType.Camp).length).toBe(5)
    const camp = legal(1).filter((move) => isMoveItemType(MaterialType.Card)(move) && cards().getItem(move.itemIndex).location.type === LocationType.Camp)
    expect(camp.length).toBe(5)
    play(movesOf(1, Card.Hunter1)[0])
    expect(rules.game.rule?.player).toBe(2)
    expect(legal(2).length).toBe(2)
  })

  it('lets Fafnir Báleygr go to the camp when the first player did not', () => {
    openTavern({ thingvellir: true }, three)
    command(2, Card.FafnirBaleygr)
    bid()
    play(movesOf(1, Card.Hunter1)[0])
    expect(legal(2).length).toBe(2 + cards().location(LocationType.Camp).length)
    play(legal(2).find((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.CommandZone))
    expect(rules.remind(Memory.CampVisited)).toBe(true)
  })

  it('makes the first of 2 players discard a card of the tavern after the camp', () => {
    openTavern({ thingvellir: true, players: 2 }, three)
    bid()
    const camp = cards().location(LocationType.Camp).id((id: CardId) => id.front! < Card.FafnirBaleygr).getIndex()
    play(legal(1).find((move) => isMoveItemType(MaterialType.Card)(move) && move.itemIndex === camp))
    expect(ruleId()).toBe(RuleId.CampDiscard)
    expect(legal(1).length).toBe(3)
    play(movesOf(1, Card.WarriorGrade3_1)[0])
    expect(rules.game.rule?.player).toBe(2)
    expect(legal(2).length).toBe(2)
  })

  it('counts the points of the artefacts', () => {
    openTavern({ thingvellir: true }, three)
    command(1, Card.Megingjord, Card.Jarnglofi, Card.Svalinn, Card.Hrafnsmerki, Card.Mjollnir, Card.Draupnir, Card.Skaa, Card.Jarika)
    army(1, Hunter, Card.Hunter1, Card.Hunter2, Card.Aral, Card.MercenaryHunterMiner)
    rules.memorize(Memory.CoinValues, [15, 21, 7, 9], 1)
    expect(score(1).getArtefact(Card.Megingjord)).toBe(28)
    expect(score(1).getArtefact(Card.Jarnglofi)).toBe(24)
    expect(score(1).getArtefact(Card.Svalinn)).toBe(15)
    expect(score(1).getArtefact(Card.Hrafnsmerki)).toBe(5)
    expect(score(1).getArtefact(Card.Mjollnir)).toBe(10)
    expect(score(1).getArtefact(Card.Draupnir)).toBe(12)
    expect(score(1).neutral).toBe(17 + 8)
    expect(score(1).hunter).toBe(25)
  })

  /** Player 1 has a card in every class but the warriors, and takes one */
  const completeLine = () => {
    army(1, Hunter, Card.Hunter2)
    army(1, Blacksmith, Card.Blacksmith2)
    army(1, Miner, Card.MinerGrade0_1)
    army(1, Explorer, Card.ExplorerGrade5_1)
    bid()
    play(movesOf(1, Card.WarriorGrade3_1)[0])
  }

  it('recruits a hero of the expansion for a line of grades, but never with Megingjord', () => {
    openTavern({ thingvellir: true }, three)
    completeLine()
    expect(ruleId()).toBe(RuleId.RecruitHero)
    expect(movesOf(1, Card.Holda).length).toBe(1)
    openTavern({ thingvellir: true }, three)
    command(1, Card.Megingjord)
    completeLine()
    expect(rules.game.rule?.player).toBe(2)
  })

  it('does not give a second hero for the first line after Gjallarhorn', () => {
    openTavern({ thingvellir: true }, three)
    command(1, Card.Skaa)
    completeLine()
    expect(rules.game.rule?.player).toBe(2)
  })

  it('places the doubles of Olwyn in two different classes', () => {
    openTavern({ thingvellir: true }, three)
    completeLine()
    play(movesOf(1, Card.Olwyn)[0])
    expect(ruleId()).toBe(RuleId.PlaceSpecialCard)
    expect(legal(1).length).toBe(5)
    play(movesOf(1, Card.OlwynDouble)[0])
    expect(legal(1).length).toBe(4)
    play(movesOf(1, Card.OlwynDouble)[0])
    expect(find(Card.OlwynDouble).location(LocationType.Army).player(1).length).toBe(2)
    expect(rules.game.rule?.player).toBe(2)
  })

  it('gives +10 to the lowest coin with Khrad, and 2 more with Jarika', () => {
    openTavern({ thingvellir: true }, three)
    completeLine()
    play(movesOf(1, Card.Khrad)[0])
    expect(coinsOf(1)).toEqual([0, 3, 4, 5, 12])
    openTavern({ thingvellir: true }, three)
    command(1, Card.Jarika)
    rules.memorize(Memory.FreeHeroes, 1, 1)
    completeLine()
    play(movesOf(1, Card.Khrad)[0])
    expect(coinsOf(1)).toEqual([0, 3, 4, 5, 14])
  })

  it('takes a card of the discard pile with Andumia, a royal offering included', () => {
    openTavern({ thingvellir: true }, three)
    place(Card.RoyalOffering3, { type: LocationType.Discard, id: MaterialType.Card })
    place(Card.WarriorGrade9_1, { type: LocationType.Discard, id: MaterialType.Card })
    completeLine()
    play(movesOf(1, Card.Andumia)[0])
    expect(ruleId()).toBe(RuleId.PickDiscard)
    expect(legal(1).length).toBe(2)
    play(movesOf(1, Card.RoyalOffering3)[0])
    expect(ruleId()).toBe(RuleId.TransformCoin)
    play(legal(1).find((move) => isMoveItemType(MaterialType.Coin)(move) && rules.material(MaterialType.Coin).getItem(move.itemIndex).id === Coin.Coin2))
    // Player 1 bid 5: the 2 becomes a 5
    expect(coinsOf(1)).toEqual([0, 3, 4, 5, 5])
    expect(rules.game.rule?.player).toBe(2)
  })

  const takeFromCamp = (front: Card) => {
    const index = find(front).getIndex()
    rules.game.items[MaterialType.Card]![index].location = { type: LocationType.Camp, x: 9 } as never
    bid()
    play(movesOf(1, front)[0])
  }

  it('shares +2 and +3 between the coins of the pouch, or gives +5 beside the exchange coin', () => {
    openTavern({ thingvellir: true }, three)
    takeFromCamp(Card.Vidofnir)
    expect(ruleId()).toBe(RuleId.Vidofnir)
    const pouch = rules.material(MaterialType.Coin).player(1).locationId((id) => id === PlayerBoardSpace.Pouch1 || id === PlayerBoardSpace.Pouch2)
    if (pouch.id(Coin.Coin0).length) throw new Error('The exchange coin should not be in the pouch here')
    expect(legal(1).length).toBe(4)
    play(custom(1, CustomMoveType.TransformCoin)[0])
    expect(rules.game.rule?.player).toBe(2)
  })

  it('makes every other player discard a warrior with Höfud, and Thor protects his player', () => {
    openTavern({ thingvellir: true, idavoll: true }, three)
    army(2, Warrior, Card.WarriorGrade5_1, Card.WarriorGrade6_1)
    army(3, Warrior, Card.WarriorGrade7_1)
    const [thor] = command(3, Card.Thor)
    give(MaterialType.PowerToken, { location: { type: LocationType.OnCard, parent: thor, player: 3 } } as never)
    takeFromCamp(Card.Hofud)
    expect(ruleId()).toBe(RuleId.HofudDiscard)
    expect(legal(2).length).toBe(2)
    expect(legal(3).length).toBe(2)
    play(legal(3).find((move) => isDeleteItemType(MaterialType.PowerToken)(move)))
    play(legal(2)[0])
    expect(cards().location(LocationType.Army).player(2).length).toBe(1)
    expect(cards().location(LocationType.Army).player(3).length).toBe(1)
    expect(ruleId()).toBe(RuleId.ElvalandTurn)
    expect(rules.game.rule?.player).toBe(2)
  })

  it('takes the exchange coin away with Járnglófi, at the end of the tavern when it is the current bid', () => {
    openTavern({ thingvellir: true }, three)
    takeFromCamp(Card.Jarnglofi)
    expect(coinsOf(1)).toEqual([2, 3, 4, 5])
    openTavern({ thingvellir: true }, three)
    const index = find(Card.Jarnglofi).getIndex()
    rules.game.items[MaterialType.Card]![index].location = { type: LocationType.Camp, x: 9 } as never
    command(1, Card.FafnirBaleygr)
    bid([Coin.Coin0, Coin.Coin4, Coin.Coin3])
    play(movesOf(2, Card.Hunter1)[0])
    play(movesOf(3, Card.Blacksmith1)[0])
    play(movesOf(1, Card.Jarnglofi)[0])
    // No exchange, and the coin is gone for the next tavern
    expect(coinsOf(1)).toEqual([2, 3, 4, 5])
    expect(rules.remind(Memory.Tavern)).toBe(2)
  })

  it('enrolls the mercenaries from the player who has the most, who can also be the last', () => {
    openTavern({ thingvellir: true }, three)
    command(1, Card.MercenaryWarriorExplorer1, Card.MercenaryHunterMiner)
    command(2, Card.MercenaryBlacksmithMiner)
    run(rules, rules.startPlayerTurn(RuleId.EndOfAge, 3) as never)
    expect(ruleId()).toBe(RuleId.EnrollmentOrder)
    expect(rules.game.rule?.player).toBe(1)
    play(custom(1, CustomMoveType.Pass)[0])
    expect(rules.game.rule?.player).toBe(2)
    expect(legal(2).length).toBe(2)
    play(legal(2)[0])
    expect(rules.game.rule?.player).toBe(1)
    play(legal(1)[0])
    play(legal(1)[0])
    expect(cards().location(LocationType.CommandZone).player(1).id(({ front }: CardId) => front! >= 600 && front! < 650).length).toBe(0)
  })
})

describe('Idavoll', () => {
  const three = [Card.ExplorerGrade9_1, Card.Hunter1, Card.Blacksmith1]
  const giveGiant = (player: number, giant: Card, type: DwarfType) => {
    const [parent] = command(player, giant)
    give(MaterialType.CaptureToken, { id: type, location: { type: LocationType.OnCard, parent, player } } as never)
  }
  const giveGod = (player: number, god: Card) => {
    const [parent] = command(player, god)
    give(MaterialType.PowerToken, { location: { type: LocationType.OnCard, parent, player } } as never)
  }

  it('fills the tavern of the dragon with mythology cards for 3 rounds', () => {
    openTavern({ idavoll: true }, three)
    expect(cards().location(LocationType.Tavern).locationId(2).getItems<CardId>().every((card) => card.id.back === CardDeck.Mythology)).toBe(true)
    expect(cards().location(LocationType.MythologyDeck).length).toBe(17)
  })

  it('counts a captured explorer three times, outside the army', () => {
    openTavern({ idavoll: true }, three)
    giveGiant(1, Card.Gymir, Explorer)
    bid()
    const moves = movesOf(1, Card.ExplorerGrade9_1)
    expect(moves.length).toBe(2)
    play(moves.find((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Captured))
    expect(score(1).getMythology(Card.Gymir)).toBe(27)
    expect(score(1).explorer).toBe(0)
    expect(rules.material(MaterialType.CaptureToken).length).toBe(0)
  })

  it('makes a giant useless when his card joins the army', () => {
    openTavern({ idavoll: true }, three)
    giveGiant(1, Card.Gymir, Explorer)
    bid()
    play(movesOf(1, Card.ExplorerGrade9_1).find((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Army))
    expect(rules.material(MaterialType.CaptureToken).length).toBe(0)
    expect(score(1).getMythology(Card.Gymir)).toBe(0)
  })

  it('recruits a hero who does not count with Thrivaldi', () => {
    openTavern({ idavoll: true }, three)
    giveGiant(1, Card.Thrivaldi, Blacksmith)
    army(1, Warrior, Card.WarriorGrade3_1)
    bid()
    play(movesOf(1, Card.Blacksmith1).find((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Captured))
    expect(ruleId()).toBe(RuleId.RecruitHero)
    // Only one class to discard from: Dagda is impossible
    expect(movesOf(1, Card.Dagda).length).toBe(0)
    play(movesOf(1, Card.Skaa)[0])
    expect(rules.remind(Memory.FreeHeroes, 1)).toBe(1)
  })

  it('improves every coin but the exchange coin with Hrungnir', () => {
    openTavern({ idavoll: true }, [Card.MinerGrade1_1, Card.Hunter1, Card.Blacksmith1])
    giveGiant(1, Card.Hrungnir, Miner)
    bid()
    play(movesOf(1, Card.MinerGrade1_1).find((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Captured))
    // 5 becomes 7, and 2, 3, 4 become 5 (no 4 in the treasure), 5 and 6
    expect(coinsOf(1)).toEqual([0, 5, 5, 6, 7])
    // Player 1 still played first, with a bid of 5
    expect(rules.game.rule?.player).toBe(2)
  })

  it('keeps 2 of the 5 cards of Skymir, then plays their effects', () => {
    openTavern({ idavoll: true }, three)
    giveGiant(1, Card.Skymir, Hunter)
    bid()
    const deck = cards().location(LocationType.MythologyDeck).length
    play(movesOf(1, Card.Hunter1).find((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Captured))
    expect(cards().location(LocationType.Hand).player(1).length).toBe(5)
    play(legal(1)[0])
    expect(cards().location(LocationType.Hand).player(1).length).toBe(4)
    play(legal(1)[0])
    expect(cards().location(LocationType.Hand).length).toBe(0)
    expect(cards().location(LocationType.MythologyDeck).length).toBe(deck - 2)
  })

  it('reserves a card with Loki until his owner has played', () => {
    openTavern({ idavoll: true }, three)
    giveGod(3, Card.Loki)
    run(rules, rules.startPlayerTurn(RuleId.Loki, 3) as never)
    const reserved = cards().location(LocationType.Tavern).locationId(1).id((id: CardId) => id.front === Card.ExplorerGrade9_1).getIndex()
    play(legal(3).find((move) => isMoveItemType(MaterialType.PowerToken)(move) && move.location.parent === reserved))
    expect(ruleId()).toBe(RuleId.Bids)
    bid()
    expect(legal(1).length).toBe(2)
    play(legal(1)[0])
    // Only one card is left for player 2: it is played at once, and player 3 gets the reserved one
    expect(cards().getItem(reserved).location.player).toBe(3)
    expect(rules.material(MaterialType.PowerToken).length).toBe(0)
  })

  it('swaps two cards of two taverns with Freya', () => {
    openTavern({ idavoll: true }, three)
    giveGod(2, Card.Freya)
    run(rules, rules.startPlayerTurn(RuleId.Freya, 2) as never)
    const swap = custom(2, CustomMoveType.SwapCards)[0]
    const [first, second] = (swap as { data: number[] }).data
    const taverns = [first, second].map((index) => cards().getItem(index).location.id)
    play(swap)
    expect([first, second].map((index) => cards().getItem(index).location.id)).toEqual(taverns.reverse())
    expect(cards().location(LocationType.Tavern).length).toBe(9)
    expect(ruleId()).toBe(RuleId.Bids)
  })

  it('draws 3 cards with Frigg and keeps one', () => {
    openTavern({ idavoll: true }, three)
    giveGod(1, Card.Frigg)
    bid()
    const deck = cards().location(LocationType.Age1Deck).length
    play(movesOf(1, Card.Hunter1).find((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Age1Deck))
    expect(ruleId()).toBe(RuleId.Frigg)
    expect(cards().location(LocationType.Hand).player(1).length).toBe(3)
    play(legal(1)[0])
    expect(cards().location(LocationType.Age1Deck).length).toBe(deck)
    // The card that went back is under the deck, with the two others
    const hunter = cards().location(LocationType.Age1Deck).getItems<CardId>().filter((card) => card.location.x! < 3)
    expect(hunter.some((card) => card.id.front === Card.Hunter1)).toBe(true)
    expect(rules.game.rule?.player).not.toBe(1)
  })

  it('swaps a neutral hero with Odin at the end of the turn', () => {
    openTavern({ idavoll: true }, three)
    giveGod(1, Card.Odin)
    command(1, Card.Skaa)
    bid()
    play(movesOf(1, Card.Hunter1)[0])
    expect(ruleId()).toBe(RuleId.Odin)
    const grid = find(Card.Grid).getIndex()
    play(custom(1, CustomMoveType.SwapHeroes).find((move) => (move as { data: number[] }).data[1] === grid))
    expect(ruleId()).toBe(RuleId.Grid)
    play(legal(1)[0])
    expect(find(Card.Skaa).getItem()!.location.type).toBe(LocationType.HeroesDeck)
    expect(rules.game.rule?.player).toBe(2)
  })

  it('moves the Valkyries down their track, up to the last notch', () => {
    openTavern({ idavoll: true }, three)
    const [brynhildr, olrun] = command(1, Card.Brynhildr, Card.Olrun)
    for (const parent of [brynhildr, olrun]) give(MaterialType.ForceToken, { location: { type: LocationType.OnCard, parent, player: 1, x: 0 } } as never)
    give(MaterialType.ClassToken, { id: Hunter, location: { type: LocationType.OnCard, parent: olrun, player: 1 } } as never)
    bid()
    expect(score(1).getMythology(Card.Brynhildr)).toBe(3)
    play(movesOf(1, Card.Hunter1)[0])
    expect(score(1).getMythology(Card.Olrun)).toBe(3)
  })

  it('counts the animals with their class', () => {
    openTavern({ idavoll: true }, three)
    // The example of the rulebook: 7 x 8 = 56
    army(1, Miner, Card.MinerGrade0_1, Card.MinerGrade0_2, Card.MinerGrade1_1, Card.MinerGrade1_2, Card.Ratatosk, Card.Zoral)
    expect(score(1).miner).toBe(56)
    army(1, Explorer, Card.Garm, Card.ExplorerGrade5_1)
    expect(score(1).explorer).toBe(9 + 0 + 5 + 3)
    army(1, Warrior, Card.Nidhogg, Card.WarriorGrade3_1)
    expect(score(1).warrior).toBe(5 + 3 + 4 + 5)
  })
})
