import { css } from '@emotion/react'
import { Card, CardId, isHero } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { Coins } from '@gamepark/nidavellir/coins/Coins'
import { Coin } from '@gamepark/nidavellir/material/Coin'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { ExchangeCoin } from '@gamepark/nidavellir/rules/helpers/ExchangeCoin'
import { TurnOrder } from '@gamepark/nidavellir/rules/helpers/TurnOrder'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { MaterialLogProps, usePlayerName } from '@gamepark/react-game'
import { CreateItem, CustomMove, DeleteItem, isMoveItemType, isStartPlayerTurn, isStartRule, MaterialGame, MoveItem } from '@gamepark/rules-api'
import { merge, orderBy } from 'es-toolkit/compat'
import { FC, Fragment, ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { getNotch } from '../material/tokens/tracks'
import { useCardTexts } from '../material/useCardTexts'
import { armyClasses } from '../score/armyClasses'
import { getGain } from '../score/getGain'
import { getHeroName } from '../table/heroName'
import { colors, displayFont } from '../theme/theme'
import { LogPicture } from './LogPicture'
import { getLostDistinctions } from './NidavellirLog'

type MoveLog = FC<MaterialLogProps<MoveItem>>

/** The card once moved: the move may reveal it */
const getMovedCard = (move: MoveItem, game: MaterialGame): CardId => {
  const item = game.items[MaterialType.Card]![move.itemIndex]
  return merge(structuredClone(item), move.reveal).id as CardId
}

const getCoin = (index: number, game: MaterialGame): Coin => game.items[MaterialType.Coin]![index].id as Coin

/** A sentence with the name of the player, and its pictures */
const Sentence: FC<{ i18nKey: string; player?: PlayerId; values?: Record<string, unknown>; pictures?: ReactNode[]; children?: ReactNode }> = ({ i18nKey, player, values, pictures = [], children }) => {
  const name = usePlayerName(player)
  return (
    <span css={sentenceCss}>
      <span>
        <Trans i18nKey={i18nKey} values={{ player: name, ...values }} components={pictures.map((picture, index) => <span key={index}>{picture}</span>)} />
      </span>
      {children}
    </span>
  )
}

const CardPicture: FC<{ id: CardId }> = ({ id }) => <LogPicture type={MaterialType.Card} id={id} />
const CoinPicture: FC<{ id: Coin }> = ({ id }) => <LogPicture type={MaterialType.Coin} id={id} />

const ClassIcon: FC<{ type: DwarfType }> = ({ type }) => {
  const { t } = useTranslation()
  return (
    <span css={classCss} style={{ background: armyClasses[type].color }} title={t(`dwarf-card.class.${type}`)}>
      <img src={armyClasses[type].icon} alt={t(`dwarf-card.class.${type}`)} css={type !== DwarfType.Neutral && whiteCss} />
    </span>
  )
}

/** A power is used: who gives it, what it does, then the cards it moves. All of them are centered on the same line */
const PowerSentence: FC<{ power: Card; i18nKey: string; player?: PlayerId; pictures?: ReactNode[] }> = ({ power, pictures = [], ...props }) => {
  const { t } = useTranslation()
  const { getName } = useCardTexts()
  return (
    <div css={powerCss}>
      <CardPicture id={{ front: power } as CardId} />
      <div>
        <b css={titleCss}>{t('log.power', { card: getName(power) })}</b>
        <Sentence {...props} />
      </div>
      {pictures.map((picture, index) => (
        <Fragment key={index}>
          {index > 0 && <span>{t('log.power.for')}</span>}
          {picture}
        </Fragment>
      ))}
    </div>
  )
}

/** The points it changed at once */
const Gain: FC<{ move: MoveItem; game: MaterialGame; player: PlayerId }> = ({ move, game, player }) => {
  const { t } = useTranslation()
  const gain = getGain(game, move, player)
  if (!gain) return null
  return (
    <b css={gainCss}>
      {gain > 0 ? '+' : '−'}
      {t('log.points', { points: Math.abs(gain) })}
    </b>
  )
}

export const RoundLog: FC<{ game?: MaterialGame; context?: { game: MaterialGame } }> = ({ game, context }) => {
  const { t } = useTranslation()
  const { memory } = (context?.game ?? game)!
  return <b css={titleCss}>{t('log.round', { age: memory[Memory.Age], round: memory[Memory.Round] })}</b>
}

/** The cards of the tavern, then the coins in the order of the turn. A tie shows the gems that broke it */
export const TavernLog: FC<MaterialLogProps> = ({ move, context }) => {
  const { t } = useTranslation()
  const { game, action } = context
  const rules = new NidavellirRules(game)
  const tavern: number = rules.remind(Memory.Tavern)
  const cards = rules.material(MaterialType.Card).location(LocationType.Tavern).locationId(tavern).sort((item) => item.location.x!)
  const coins = rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).locationId(tavern)
  const getGem = (player?: PlayerId): number => rules.material(MaterialType.Gem).player(player).getItem()?.id ?? 0
  const turnOrder = new TurnOrder(game)
  const bids = orderBy(
    coins.getItems<Coin>().map((coin) => ({ player: coin.location.player as PlayerId, coin: coin.id, value: turnOrder.getCoinValue(coin), gem: getGem(coin.location.player) })),
    ['value', 'gem'],
    ['desc', 'desc']
  )
  // Uline has just bid: the tavern was told when the others revealed their coins
  const bid = action.move
  const isUlineBid = isMoveItemType(MaterialType.Coin)(bid) && game.items[MaterialType.Coin]![bid.itemIndex].location.id === tavern && isAfterUline(rules, action.playerId)
  const isWaiting = isStartPlayerTurn(move) && move.id === RuleId.UlineBid
  return (
    <div css={tavernCss}>
      <b css={titleCss}>{t(isUlineBid ? 'log.order' : 'log.tavern', { tavern: t(`tavern.${tavern}`) })}</b>
      {!isUlineBid && (
        <span css={rowCss}>
          {cards.getItems<CardId>().map((card, index) => (
            <CardPicture key={index} id={card.id as CardId} />
          ))}
        </span>
      )}
      <span css={rowCss}>
        {bids.map(({ player, coin, value, gem }) => (
          <span key={player} css={bidCss}>
            <CoinPicture id={coin} />
            {bids.filter((other) => other.value === value).length > 1 && <LogPicture type={MaterialType.Gem} id={gem} />}
            <PlayerName player={player} />
          </span>
        ))}
      </span>
      {isWaiting && <Sentence i18nKey="log.uline.wait" player={move.player} />}
    </div>
  )
}

const isAfterUline = (rules: NidavellirRules, player?: PlayerId) =>
  rules
    .material(MaterialType.Card)
    .location(LocationType.CommandZone)
    .player(player)
    .getItems<CardId>()
    .some((card) => (card.id as CardId).front === Card.Uline)

const PlayerName: FC<{ player: PlayerId }> = ({ player }) => <>{usePlayerName(player)}</>

export const RecruitLog: MoveLog = ({ move, context: { game } }) => {
  const { t } = useTranslation()
  const card = getMovedCard(move, game)
  const player: PlayerId = move.location.player!
  const hero = isHero(card.front!) ? getHeroName(t(`hero.name.${card.front}`)) : undefined
  return (
    <Sentence i18nKey={hero ? 'log.recruit.hero' : 'log.recruit'} player={player} values={{ hero }} pictures={[<CardPicture id={card} />]}>
      <ClassIcon type={getColumn(move)} />
      <Gain move={move} game={game} player={player} />
    </Sentence>
  )
}

const getColumn = ({ location }: MoveItem): DwarfType =>
  location.type === LocationType.Army ? location.id : DwarfType.Neutral

export const KeepLog: MoveLog = ({ move, context: { game } }) => {
  const card = getMovedCard(move, game)
  const player: PlayerId = move.location.player!
  return (
    <Sentence i18nKey="log.keep" player={player} pictures={[<CardPicture id={card} />]}>
      <ClassIcon type={getColumn(move)} />
      <Gain move={move} game={game} player={player} />
    </Sentence>
  )
}

export const RoyalOfferingLog: MoveLog = ({ move, context: { game } }) => (
  <Sentence i18nKey={game.rule?.id === RuleId.ElvalandTurn ? 'log.offering' : 'log.keep'} player={game.rule?.player} pictures={[<CardPicture id={getMovedCard(move, game)} />]} />
)

/** Thrud, moved by the card that would have covered her, and Ylud at the end of an age */
export const MoveCardLog: MoveLog = ({ move, context: { game } }) => {
  const { getName } = useCardTexts()
  const card = getMovedCard(move, game)
  const player: PlayerId = move.location.player!
  return (
    <Sentence i18nKey="log.move" player={player} values={{ hero: getName(card.front!) }} pictures={[<CardPicture id={card} />]}>
      <ClassIcon type={getColumn(move)} />
      <Gain move={move} game={game} player={player} />
    </Sentence>
  )
}

export const CommandZoneLog: MoveLog = ({ move, context: { game } }) => {
  const { t } = useTranslation()
  const card = getMovedCard(move, game)
  return <Sentence i18nKey="log.command-zone" player={move.location.player} values={{ hero: getHeroName(t(`hero.name.${card.front}`)) }} pictures={[<CardPicture id={card} />]} />
}

export const DiscardLog: MoveLog = ({ move, context: { game } }) => {
  const { location } = game.items[MaterialType.Card]![move.itemIndex]
  const player: PlayerId = location.player!
  return (
    <Sentence i18nKey="log.discard" player={player} pictures={[<CardPicture id={getMovedCard(move, game)} />]}>
      <ClassIcon type={location.id} />
      <Gain move={move} game={game} player={player} />
    </Sentence>
  )
}

export const LeftoverLog: MoveLog = ({ move, context: { game } }) => <Sentence i18nKey="log.leftover" pictures={[<CardPicture id={getMovedCard(move, game)} />]} />

export const NoPioneerLog: MoveLog = ({ move, context: { game } }) => <Sentence i18nKey="log.no-pioneer" pictures={[<CardPicture id={getMovedCard(move, game)} />]} />

export const DrawLog: FC<MaterialLogProps> = ({ context: { game } }) => {
  const { draw, keep } = game.memory[Memory.DrawCard] ?? { draw: 3, keep: 1 }
  return <Sentence i18nKey="log.draw" player={game.rule?.player} values={{ draw, keep }} />
}

export const UlineLog: FC<MaterialLogProps> = ({ context: { game } }) => <Sentence i18nKey="log.uline.hand" player={game.rule?.player} />

/** The coin improved left just before, by the choice of the player */
export const TransformLog: MoveLog = ({ move, context: { game, action } }) => {
  const choice = action.move
  if (!isMoveItemType(MaterialType.Coin)(choice)) return null
  return <Sentence i18nKey="log.transform" player={move.location.player} pictures={[<CoinPicture id={getCoin(choice.itemIndex, game)} />, <CoinPicture id={getCoin(move.itemIndex, game)} />]} />
}

export const TradeLog: FC<MaterialLogProps<CustomMove>> = ({ move, context: { game } }) => {
  const indexes: number[] = move.data
  const [low, high] = orderBy(indexes.map((index) => getCoin(index, game)), [(coin) => Coins[coin].value], ['asc'])
  // The coins of an opponent are unknown until they are turned over
  if (!low || !high) return <Sentence i18nKey="log.trade" player={game.rule?.player} pictures={[]} />
  const taken = new ExchangeCoin(game, new NidavellirRules(game).material(MaterialType.Coin).index(indexes)).treasureCoin.getItem<Coin>()!.id
  return <Sentence i18nKey="log.trade" player={game.rule?.player} pictures={[low, high, game.memory[Memory.Zolkur]?.[game.rule?.player ?? 0] ? low : high, taken].map((coin, index) => <CoinPicture key={index} id={coin} />)} />
}

/** One of the coins that the same card improves */
export const ImproveLog: MoveLog = ({ move, context: { game } }) => {
  const coin = new NidavellirRules(game).material(MaterialType.Coin).index(move.itemIndex)
  const taken = new ExchangeCoin(game, coin, game.memory[Memory.TransformBonus]).treasureCoin.getItem<Coin>()!.id
  return <Sentence i18nKey="log.transform" player={coin.getItem()!.location.player} pictures={[<CoinPicture id={getCoin(move.itemIndex, game)} />, <CoinPicture id={taken} />]} />
}

export const LostCoinLog: MoveLog = ({ move, context: { game } }) => (
  <Sentence i18nKey="log.lost-coin" player={game.items[MaterialType.Coin]![move.itemIndex].location.player} pictures={[<CoinPicture id={getCoin(move.itemIndex, game)} />]} />
)

const getCard = (index: number, game: MaterialGame) => game.items[MaterialType.Card]![index].id as CardId

export const RecoverLog: MoveLog = ({ move, context: { game } }) => <Sentence i18nKey="log.recover" player={game.rule?.player} pictures={[<CardPicture id={getCard(move.itemIndex, game)} />]} />

export const CaptureLog: MoveLog = ({ move, context: { game } }) => (
  <Sentence i18nKey="log.capture" player={game.rule?.player} pictures={[<CardPicture id={getCard(move.itemIndex, game)} />, <CardPicture id={getCard(move.location.parent!, game)} />]} />
)

export const OdinLog: MoveLog = ({ move, context: { game } }) => <PowerSentence power={Card.Odin} i18nKey="log.odin" player={game.rule?.player} pictures={[<CardPicture id={getCard(move.itemIndex, game)} />]} />

export const FriggLog: MoveLog = ({ move, context: { game } }) => <PowerSentence power={Card.Frigg} i18nKey="log.frigg" player={game.rule?.player} pictures={[<CardPicture id={getCard(move.itemIndex, game)} />]} />

export const LokiLog: MoveLog = ({ move, context: { game } }) => <PowerSentence power={Card.Loki} i18nKey="log.loki" player={game.rule?.player} pictures={[<CardPicture id={getCard(move.location.parent!, game)} />]} />

export const FreyaLog: FC<MaterialLogProps<CustomMove>> = ({ move, context: { game } }) => (
  <PowerSentence power={Card.Freya} i18nKey="log.freya" player={game.rule?.player} pictures={(move.data as number[]).map((index) => <CardPicture key={index} id={getCard(index, game)} />)} />
)

export const ThorLog: FC<MaterialLogProps<DeleteItem>> = ({ move, context: { game } }) => <PowerSentence power={Card.Thor} i18nKey="log.thor" player={game.items[MaterialType.PowerToken]![move.itemIndex].location.player} />

export const OlrunLog: FC<MaterialLogProps<CreateItem>> = ({ move, context: { game } }) => (
  <Sentence i18nKey="log.olrun" player={game.rule?.player}>
    <ClassIcon type={move.item.id as DwarfType} />
  </Sentence>
)

/** The token of a Valkyrie goes down */
export const ValkyrieLog: MoveLog = ({ move, context: { game } }) => {
  const { getName } = useCardTexts()
  const token = game.items[MaterialType.ForceToken]![move.itemIndex]
  const { front } = getCard(token.location.parent!, game)
  return <Sentence i18nKey="log.valkyrie" player={token.location.player} values={{ valkyrie: getName(front!), points: getNotch(front!, move.location.x ?? 0).value }} />
}

/** With 2 players, whoever goes to the camp also discards a card of the tavern */
export const CampDiscardLog: FC<MaterialLogProps<MoveItem | DeleteItem>> = ({ move, context: { game } }) => (
  <Sentence i18nKey="log.camp.discard" player={game.rule?.player} pictures={[<CardPicture id={getCard(move.itemIndex, game)} />]} />
)

export const HuntingMasterLog: MoveLog = ({ move, context: { game } }) => (
  <Sentence i18nKey="log.transform" player={move.location.player} pictures={[<CoinPicture id={Coin.Coin0} />, <CoinPicture id={getCoin(move.itemIndex, game)} />]} />
)

export const GemLog: MoveLog = ({ move, context: { game } }) => (
  <Sentence
    i18nKey={game.rule?.id === RuleId.GemTrade ? 'log.gem.trade' : 'log.gem'}
    player={move.location.player}
    pictures={[<LogPicture type={MaterialType.Gem} id={game.items[MaterialType.Gem]![move.itemIndex].id as number} />]}
  />
)

export const AgeEndLog: FC<MaterialLogProps> = ({ context: { game } }) => {
  const { t } = useTranslation()
  return <b css={titleCss}>{t('log.age-end', { age: game.memory[Memory.Age] })}</b>
}

export const DistinctionLog: MoveLog = ({ move, context: { game } }) => {
  const { t } = useTranslation()
  const id = game.items[MaterialType.Distinction]![move.itemIndex].id as number
  return <Sentence i18nKey="log.distinction" player={move.location.player} values={{ distinction: t(`distinction.title.${id}`) }} pictures={[<LogPicture type={MaterialType.Distinction} id={id} />]} />
}

export const LostDistinctionsLog: FC<MaterialLogProps> = ({ move, context: { game } }) => {
  const { t } = useTranslation()
  if (!isStartRule(move) && !isStartPlayerTurn(move)) return null
  const lost = getLostDistinctions(move.id, game)
  return (
    <Sentence i18nKey="log.distinction.none" values={{ distinctions: lost.map((id) => t(`distinction.title.${id}`)).join(', ') }}>
      {lost.map((id) => (
        <LogPicture key={id} type={MaterialType.Distinction} id={id} />
      ))}
    </Sentence>
  )
}

/** Every coin is revealed at the end: the pouch and the hand were secret */
export const FinalCoinsLog: FC<MaterialLogProps> = ({ context: { game } }) => {
  const { t } = useTranslation()
  const rules = new NidavellirRules(game)
  const players = orderBy(rules.players, [(player) => rules.getScore(player)], ['desc'])
  return (
    <div css={tavernCss}>
      <b css={titleCss}>{t('log.final')}</b>
      {players.map((player) => (
        <span key={player} css={rowCss}>
          <span css={finalNameCss}>
            <PlayerName player={player} /> <b>{t('log.points', { points: rules.getScore(player) })}</b>
          </span>
          {orderBy(rules.material(MaterialType.Coin).player(player).getItems<Coin>(), [(coin) => Coins[coin.id].value], ['asc']).map((coin, index) => (
            <CoinPicture key={index} id={coin.id} />
          ))}
        </span>
      ))}
    </div>
  )
}

const sentenceCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.2em 0.5em;
  line-height: 1.35;
`

const titleCss = css`
  font-family: ${displayFont};
  font-size: 1.35em;
  color: ${colors.gold};
`

const powerCss = css`
  display: flex;
  align-items: center;
  gap: 0.4em;

  > div {
    display: grid;
    gap: 0.2em;
    min-width: 0;
    margin: 0 0.1em;
    line-height: 1.1;
  }

  > button {
    flex: none;

    /* A little smaller, for all of them to fit in the width of a phone */
    > img {
      height: 2.7em;
    }
  }
`

const tavernCss = css`
  display: grid;
  gap: 0.4em;
`

const rowCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3em 0.6em;
`

const bidCss = css`
  display: inline-flex;
  align-items: center;
  gap: 0.25em;
`

const finalNameCss = css`
  min-width: 10em;
`

const classCss = css`
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.6em;
  height: 1.6em;
  border-radius: 0.2em;

  > img {
    height: 1.2em;
  }
`

const whiteCss = css`
  filter: brightness(0) invert(1);
`

const gainCss = css`
  color: ${colors.gold};
`
