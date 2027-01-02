import { css } from '@emotion/react'
import { Card, CardId, Cards, isAnyClassCard, isHero, isMercenary, isRoyalOffering } from '@gamepark/nidavellir/cards/Cards'
import { DwarfDescription, getTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { Distinctions } from '@gamepark/nidavellir/cards/Distinctions'
import { Coins } from '@gamepark/nidavellir/coins/Coins'
import { Coin } from '@gamepark/nidavellir/material/Coin'
import { Distinction } from '@gamepark/nidavellir/material/Distinction'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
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
import { useTranslation } from 'react-i18next'
import { signs } from '../material/signs'
import { getNotch } from '../material/tokens/tracks'
import { getCardFamily, useCardTexts } from '../material/useCardTexts'
import { armyClasses } from '../score/armyClasses'
import { getGain } from '../score/getGain'
import { colors, displayFont } from '../theme/theme'
import { LogArt, LogPicture } from './LogPicture'
import { getGemOf, getLostDistinctions } from './NidavellirLog'

type MoveLog = FC<MaterialLogProps<MoveItem>>

/** The card once moved: the move may reveal it */
const getMovedCard = (move: MoveItem, game: MaterialGame): CardId => {
  const item = game.items[MaterialType.Card]![move.itemIndex]
  return merge(structuredClone(item), move.reveal).id as CardId
}

const getCoin = (index: number, game: MaterialGame): Coin => game.items[MaterialType.Coin]![index].id as Coin

/** The coin once moved: the move may reveal it */
const getMovedCoin = (move: MoveItem, game: MaterialGame): Coin | undefined => (move.reveal?.id ?? getCoin(move.itemIndex, game)) as Coin | undefined

const PlayerName: FC<{ player?: PlayerId }> = ({ player }) => <>{usePlayerName(player)}</>

const CardPicture: FC<{ id: CardId }> = ({ id }) => <LogPicture type={MaterialType.Card} id={id} />
const CoinPicture: FC<{ id: Coin }> = ({ id }) => <LogPicture type={MaterialType.Coin} id={id} />

/** A card inside a sentence: "a Hunter", "Aral"… */
const useCardObject = () => {
  const { t } = useTranslation()
  const { getName } = useCardTexts()
  return (card: Card) => {
    if (isRoyalOffering(card)) return t('log.card.offering')
    if (isMercenary(card)) return t('log.card.mercenary')
    if (isHero(card) || getCardFamily(card) || isAnyClassCard(card)) return getName(card)
    return t('log.card.dwarf', { type: t(`dwarf-card.class.${getTypes(Cards[card] as DwarfDescription)[0]}`) })
  }
}

type LineProps = {
  /** Who does it, or what it is about when nobody does it */
  title?: ReactNode
  text: ReactNode
  /** The piece it is about: its picture fills the end of the line */
  art?: { type: MaterialType; id: CardId | number }
  children?: ReactNode
}

/** One line of the book: who, what they do, and the pieces on the right */
const Line: FC<LineProps> = ({ title, text, art, children }) => (
  <div css={[lineCss, art && artLineCss]}>
    <span css={wordsCss}>
      {title && <b css={nameCss}>{title}</b>}
      <span>{text}</span>
    </span>
    {art && <LogArt {...art} />}
    {children}
  </div>
)

/** The class that receives or loses the card, and the points it changes at once */
const Pennant: FC<{ type: DwarfType; gain?: number }> = ({ type, gain }) => {
  const { t } = useTranslation()
  return (
    <span css={pennantCss} style={{ background: armyClasses[type].color }}>
      <img src={armyClasses[type].icon} alt={t(`dwarf-card.class.${type}`)} css={type !== DwarfType.Neutral && whiteCss} />
      {!!gain && (
        <b aria-label={t('log.points', { points: gain })}>
          {gain > 0 ? '+' : '−'}
          {Math.abs(gain)}
        </b>
      )}
    </span>
  )
}

/** Coins, or any other pieces, at the end of the line */
const Pieces: FC<{ children: ReactNode }> = ({ children }) => <span css={piecesCss}>{children}</span>

const Arrow = () => (
  <svg viewBox="0 0 26 18" css={arrowCss} aria-hidden>
    <path d="M1 9H22M15 2 23 9 15 16" fill="none" stroke="currentColor" strokeWidth="3.4" />
  </svg>
)

const TradeArrow = () => (
  <svg viewBox="0 0 30 18" css={arrowCss} aria-hidden>
    <path d="M4 9H26M10 2 3 9 10 16M20 2 27 9 20 16" fill="none" stroke="currentColor" strokeWidth="3.4" />
  </svg>
)

/** A power is used: the Ase who gives it, what it does, then the cards it moves */
const PowerLine: FC<{ power: Card; i18nKey: string; player?: PlayerId; cards?: CardId[] }> = ({ power, i18nKey, player, cards = [] }) => {
  const { t } = useTranslation()
  const { getName } = useCardTexts()
  return (
    <div css={lineCss}>
      <LogArt type={MaterialType.Card} id={{ front: power } as CardId} isWide />
      <span css={[wordsCss, powerWordsCss]}>
        <b css={godCss}>{getName(power)}</b>
        <span>
          <b>
            <PlayerName player={player} />
          </b>{' '}
          {t(i18nKey)}
        </span>
      </span>
      {cards.length > 0 && (
        <span css={piecesCss}>
          {cards.map((card, index) => (
            <Fragment key={index}>
              {index > 0 && <b css={againstCss}>{t('log.power.for')}</b>}
              <CardPicture id={card} />
            </Fragment>
          ))}
        </span>
      )}
    </div>
  )
}

/** What a player does with a card */
const CardLine: FC<{ i18nKey: string; card: CardId; player?: PlayerId; values?: Record<string, unknown>; children?: ReactNode }> = ({ i18nKey, card, player, values, children }) => {
  const { t } = useTranslation()
  const getCardObject = useCardObject()
  return (
    <Line title={player !== undefined && <PlayerName player={player} />} text={t(i18nKey, { card: getCardObject(card.front!), ...values })} art={{ type: MaterialType.Card, id: card }}>
      {children}
    </Line>
  )
}

/** A line without a card: a player, and what they do */
const PlayerLine: FC<{ i18nKey: string; player?: PlayerId; values?: Record<string, unknown>; children?: ReactNode }> = ({ i18nKey, player, values = {}, children }) => {
  const { t } = useTranslation()
  return (
    <Line title={<PlayerName player={player} />} text={t(i18nKey, values)}>
      {children && <Pieces>{children}</Pieces>}
    </Line>
  )
}

export const RoundLog: FC<{ game?: MaterialGame; context?: { game: MaterialGame } }> = ({ game, context }) => {
  const { t } = useTranslation()
  const { memory } = (context?.game ?? game)!
  return <b css={roundCss}>{t('log.round', { age: memory[Memory.Age], round: memory[Memory.Round] })}</b>
}

/** The cards of the tavern, then the coins in the order of the turn. A tie shows the gems that broke it */
export const TavernLog: FC<MaterialLogProps> = ({ move, context }) => {
  const { t } = useTranslation()
  const { game, action } = context
  const rules = new NidavellirRules(game)
  const tavern: Tavern = rules.remind(Memory.Tavern)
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
      <img src={signs[tavern]} alt="" css={signCss} />
      <div css={tavernCardsCss}>
        <b css={tavernNameCss}>{isUlineBid ? t('log.order', { tavern: t(`tavern.${tavern}`) }) : t(`tavern.${tavern}`)}</b>
        {!isUlineBid && (
          <span css={rowCss}>
            {cards.getItems<CardId>().map((card, index) => (
              <CardPicture key={index} id={card.id as CardId} />
            ))}
          </span>
        )}
        {isWaiting && (
          <span>
            <PlayerName player={move.player} /> {t('log.do.uline.wait')}
          </span>
        )}
      </div>
      <div css={bidsCss}>
        {bids.map(({ player, coin, value, gem }) => (
          <span key={player} css={bidCss}>
            <CoinPicture id={coin} />
            {bids.filter((other) => other.value === value).length > 1 && <LogPicture type={MaterialType.Gem} id={gem} />}
            <b>
              <PlayerName player={player} />
            </b>
          </span>
        ))}
      </div>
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

const getColumn = ({ location }: MoveItem): DwarfType =>
  location.type === LocationType.Army ? location.id : DwarfType.Neutral

/** A card joins an army: its class, and the points it brings at once */
const ArmyLine: FC<{ i18nKey: string; move: MoveItem; game: MaterialGame }> = ({ i18nKey, move, game }) => {
  const player: PlayerId = move.location.player!
  return (
    <CardLine i18nKey={i18nKey} card={getMovedCard(move, game)} player={player}>
      <Pennant type={getColumn(move)} gain={getGain(game, move, player)} />
    </CardLine>
  )
}

export const RecruitLog: MoveLog = ({ move, context: { game } }) => <ArmyLine i18nKey="log.do.recruit" move={move} game={game} />

export const KeepLog: MoveLog = ({ move, context: { game } }) => <ArmyLine i18nKey="log.do.keep" move={move} game={game} />

/** Thrud, moved by the card that would have covered her, and Ylud at the end of an age */
export const MoveCardLog: MoveLog = ({ move, context: { game } }) => <ArmyLine i18nKey="log.do.move" move={move} game={game} />

export const RoyalOfferingLog: MoveLog = ({ move, context: { game } }) => (
  <CardLine i18nKey={game.rule?.id === RuleId.ElvalandTurn ? 'log.do.offering' : 'log.do.keep'} card={getMovedCard(move, game)} player={game.rule?.player} />
)

export const CommandZoneLog: MoveLog = ({ move, context: { game } }) => (
  <CardLine i18nKey="log.do.command-zone" card={getMovedCard(move, game)} player={move.location.player}>
    <Pennant type={DwarfType.Neutral} />
  </CardLine>
)

export const DiscardLog: MoveLog = ({ move, context: { game } }) => {
  const { location } = game.items[MaterialType.Card]![move.itemIndex]
  const player: PlayerId = location.player!
  return (
    <CardLine i18nKey="log.do.discard" card={getMovedCard(move, game)} player={player}>
      <Pennant type={location.id} gain={getGain(game, move, player)} />
    </CardLine>
  )
}

export const LeftoverLog: MoveLog = ({ move, context: { game } }) => <CardLine i18nKey="log.do.leftover" card={getMovedCard(move, game)} />

export const NoPioneerLog: MoveLog = ({ move, context: { game } }) => <CardLine i18nKey="log.do.no-pioneer" card={getMovedCard(move, game)} />

export const DrawLog: FC<MaterialLogProps> = ({ context: { game } }) => {
  const { draw, keep } = game.memory[Memory.DrawCard] ?? { draw: 3, keep: 1 }
  return <PlayerLine i18nKey="log.do.draw" player={game.rule?.player} values={{ draw, keep }} />
}

export const UlineLog: FC<MaterialLogProps> = ({ context: { game } }) => <CardLine i18nKey="log.do.uline.hand" card={{ front: Card.Uline } as CardId} player={game.rule?.player} />

/** The coin improved left just before, by the choice of the player */
export const TransformLog: MoveLog = ({ move, context: { game, action } }) => {
  const choice = action.move
  if (!isMoveItemType(MaterialType.Coin)(choice)) return null
  return <TransformLine player={move.location.player} from={getCoin(choice.itemIndex, game)} to={getCoin(move.itemIndex, game)} />
}

const TransformLine: FC<{ player?: PlayerId; from: Coin; to: Coin }> = ({ player, from, to }) => (
  <PlayerLine i18nKey="log.do.transform" player={player}>
    <CoinPicture id={from} />
    <Arrow />
    <CoinPicture id={to} />
  </PlayerLine>
)

/** Both coins are added, and one of them becomes the sum */
export const TradeLog: FC<MaterialLogProps<CustomMove>> = ({ move, context: { game } }) => {
  const indexes: number[] = move.data
  const [low, high] = orderBy(indexes.map((index) => getCoin(index, game)), [(coin) => Coins[coin].value], ['asc'])
  const player: PlayerId | undefined = game.rule?.player
  // The coins of an opponent are unknown until they are turned over
  if (!low || !high) return <PlayerLine i18nKey="log.do.trade" player={player} />
  const taken = new ExchangeCoin(game, new NidavellirRules(game).material(MaterialType.Coin).index(indexes)).treasureCoin.getItem<Coin>()!.id
  const [kept, traded] = game.memory[Memory.Zolkur]?.[player ?? 0] ? [high, low] : [low, high]
  return (
    <PlayerLine i18nKey="log.do.trade" player={player}>
      <CoinPicture id={kept} />
      <b>+</b>
      <CoinPicture id={traded} />
      <Arrow />
      <CoinPicture id={taken} />
    </PlayerLine>
  )
}

/** One of the coins that the same card improves. The coin of an opponent may be hidden until this move */
export const ImproveLog: MoveLog = ({ move, context: { game } }) => {
  const from = getMovedCoin(move, game)
  const player: PlayerId | undefined = game.items[MaterialType.Coin]![move.itemIndex].location.player
  if (!from) return <PlayerLine i18nKey="log.do.transform" player={player} />
  const revealed: MaterialGame = structuredClone(game)
  revealed.items[MaterialType.Coin]![move.itemIndex].id = from
  const coin = new NidavellirRules(revealed).material(MaterialType.Coin).index(move.itemIndex)
  const taken = new ExchangeCoin(revealed, coin, game.memory[Memory.TransformBonus]).treasureCoin.getItem<Coin>()!.id
  return <TransformLine player={player} from={from} to={taken} />
}

export const HuntingMasterLog: MoveLog = ({ move, context: { game } }) => <TransformLine player={move.location.player} from={Coin.Coin0} to={getCoin(move.itemIndex, game)} />

export const LostCoinLog: MoveLog = ({ move, context: { game } }) => {
  const coin = getMovedCoin(move, game)
  return (
    <PlayerLine i18nKey="log.do.lost-coin" player={game.items[MaterialType.Coin]![move.itemIndex].location.player}>
      {coin && <CoinPicture id={coin} />}
    </PlayerLine>
  )
}

export const GemLog: MoveLog = ({ move, context: { game } }) => (
  <PlayerLine i18nKey="log.do.gem" player={move.location.player}>
    <LogPicture type={MaterialType.Gem} id={game.items[MaterialType.Gem]![move.itemIndex].id as number} />
  </PlayerLine>
)

/** After a tie, two players trade their gems. Each gem is beside the player who had it */
export const GemTradeLog: MoveLog = ({ move, context: { game } }) => {
  const from: PlayerId | undefined = game.items[MaterialType.Gem]![move.itemIndex].location.player
  const to: PlayerId | undefined = move.location.player
  const [high, low] = orderBy([from, to], [(player) => getGemOf(player, game)], ['desc'])
  return (
    <PlayerLine i18nKey="log.do.gem.trade" player={high} values={{ player: usePlayerName(low) }}>
      <LogPicture type={MaterialType.Gem} id={getGemOf(high, game)!} />
      <TradeArrow />
      <LogPicture type={MaterialType.Gem} id={getGemOf(low, game)!} />
    </PlayerLine>
  )
}

const getCard = (index: number, game: MaterialGame) => game.items[MaterialType.Card]![index].id as CardId

export const RecoverLog: MoveLog = ({ move, context: { game } }) => <CardLine i18nKey="log.do.recover" card={getCard(move.itemIndex, game)} player={game.rule?.player} />

/** With 2 players, whoever goes to the camp also discards a card of the tavern */
export const CampDiscardLog: FC<MaterialLogProps<MoveItem | DeleteItem>> = ({ move, context: { game } }) => (
  <CardLine i18nKey="log.do.camp.discard" card={getCard(move.itemIndex, game)} player={game.rule?.player} />
)

export const CaptureLog: MoveLog = ({ move, context: { game } }) => {
  const { getName } = useCardTexts()
  const giant = getCard(move.location.parent!, game)
  return <CardLine i18nKey="log.do.capture" card={getCard(move.itemIndex, game)} player={game.rule?.player} values={{ giant: getName(giant.front!) }} />
}

export const OdinLog: MoveLog = ({ move, context: { game } }) => <PowerLine power={Card.Odin} i18nKey="log.do.odin" player={game.rule?.player} cards={[getCard(move.itemIndex, game)]} />

export const FriggLog: MoveLog = ({ move, context: { game } }) => <PowerLine power={Card.Frigg} i18nKey="log.do.frigg" player={game.rule?.player} cards={[getCard(move.itemIndex, game)]} />

export const LokiLog: MoveLog = ({ move, context: { game } }) => <PowerLine power={Card.Loki} i18nKey="log.do.loki" player={game.rule?.player} cards={[getCard(move.location.parent!, game)]} />

export const FreyaLog: FC<MaterialLogProps<CustomMove>> = ({ move, context: { game } }) => (
  <PowerLine power={Card.Freya} i18nKey="log.do.freya" player={game.rule?.player} cards={(move.data as number[]).map((index) => getCard(index, game))} />
)

export const ThorLog: FC<MaterialLogProps<DeleteItem>> = ({ move, context: { game } }) => (
  <PowerLine power={Card.Thor} i18nKey="log.do.thor" player={game.items[MaterialType.PowerToken]![move.itemIndex].location.player} />
)

export const OlrunLog: FC<MaterialLogProps<CreateItem>> = ({ move, context: { game } }) => (
  <CardLine i18nKey="log.do.olrun" card={{ front: Card.Olrun } as CardId} player={game.rule?.player}>
    <Pennant type={move.item.id as DwarfType} />
  </CardLine>
)

/** The token of a Valkyrie goes down */
export const ValkyrieLog: MoveLog = ({ move, context: { game } }) => {
  const token = game.items[MaterialType.ForceToken]![move.itemIndex]
  const valkyrie = getCard(token.location.parent!, game)
  return <CardLine i18nKey="log.do.valkyrie" card={valkyrie} player={token.location.player} values={{ points: getNotch(valkyrie.front!, move.location.x ?? 0).value }} />
}

export const AgeEndLog: FC<MaterialLogProps> = ({ context: { game } }) => {
  const { t } = useTranslation()
  return <b css={roundCss}>{t('log.age-end', { age: game.memory[Memory.Age] })}</b>
}

export const DistinctionLog: MoveLog = ({ move, context: { game } }) => {
  const { t } = useTranslation()
  const id: Distinction = game.items[MaterialType.Distinction]![move.itemIndex].id
  return (
    <Line title={<PlayerName player={move.location.player} />} text={t('log.do.distinction', { distinction: t(`distinction.title.${id}`) })} art={{ type: MaterialType.Distinction, id }}>
      <Pennant type={Distinctions[id].majorityOf} />
    </Line>
  )
}

export const LostDistinctionsLog: FC<MaterialLogProps> = ({ move, context: { game } }) => {
  const { t } = useTranslation()
  if (!isStartRule(move) && !isStartPlayerTurn(move)) return null
  const lost = getLostDistinctions(move.id, game)
  return (
    <Line title={t('log.tie')} text={t('log.do.distinction.none', { distinctions: lost.map((id) => t(`distinction.title.${id}`)).join(', ') })}>
      <Pieces>
        {lost.map((id) => (
          <LogPicture key={id} type={MaterialType.Distinction} id={id} />
        ))}
      </Pieces>
    </Line>
  )
}

/** Every coin is revealed at the end: the pouch and the hand were secret */
export const FinalCoinsLog: FC<MaterialLogProps> = ({ context: { game } }) => {
  const { t } = useTranslation()
  const rules = new NidavellirRules(game)
  const players = orderBy(rules.players, [(player) => rules.getScore(player)], ['desc'])
  return (
    <div css={finalCss}>
      <b css={tavernNameCss}>{t('log.final')}</b>
      {players.map((player) => (
        <Fragment key={player}>
          <b>
            <PlayerName player={player} />
          </b>
          <b css={scoreCss}>{t('log.points', { points: rules.getScore(player) })}</b>
          <span css={coinsCss}>
            {orderBy(rules.material(MaterialType.Coin).player(player).getItems<Coin>(), [(coin) => Coins[coin.id].value], ['asc']).map((coin, index) => (
              <CoinPicture key={index} id={coin.id} />
            ))}
          </span>
        </Fragment>
      ))}
    </div>
  )
}

const lineCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6em;
`

const wordsCss = css`
  display: grid;
  gap: 0.15em;
  min-width: 0;
  font-size: 0.92em;
  line-height: 1.15;
  overflow-wrap: anywhere;
`

/** Leaves the end of the line to the picture */
const artLineCss = css`
  > span:first-of-type {
    z-index: 1;
    max-width: calc(100% - 8em);
  }
`

const nameCss = css`
  font: bold 1.4em / 1 ${displayFont};
`

const powerWordsCss = css`
  z-index: 1;
`

const godCss = css`
  font: bold 1.9em / 1 ${displayFont};
  color: ${colors.gold};
`

const againstCss = css`
  font-family: ${displayFont};
  font-size: 1.1em;
`

const piecesCss = css`
  z-index: 1;
  flex: none;
  display: flex;
  align-items: center;
  gap: 0.4em;
`

const arrowCss = css`
  width: 1.5em;
  color: ${colors.darkGold};
`

const pennantCss = css`
  position: absolute;
  top: 0;
  right: 0.7em;
  z-index: 1;
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 0.15em;
  width: 3.2em;
  height: 3.4em;
  padding-top: 0.35em;
  clip-path: polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%);
  color: #fff;
  pointer-events: none;

  > img {
    height: 1.2em;
  }

  > b {
    font: bold 1.3em / 1 ${displayFont};
  }
`

const whiteCss = css`
  filter: brightness(0) invert(1);
`

/** The name of a round, between two lines */
const roundCss = css`
  display: flex;
  align-items: center;
  gap: 0.5em;
  font: bold 1.6em / 1 ${displayFont};
  text-align: center;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 0.08em;
    background: linear-gradient(90deg, transparent, currentColor);
  }

  &::after {
    transform: scaleX(-1);
  }
`

const tavernCss = css`
  display: flex;
  gap: 0.6em;
`

const signCss = css`
  flex: none;
  align-self: flex-start;
  width: 4.4em;
  margin: -0.9em 0 -1em -0.2em;
  filter: drop-shadow(0 0.25em 0.3em ${colors.shadow});
`

const tavernCardsCss = css`
  flex: 1;
  display: grid;
  align-content: start;
  gap: 0.4em;
  min-width: 0;
`

const tavernNameCss = css`
  font: bold 1.4em / 1 ${displayFont};
  color: ${colors.lightGold};
`

/** Always on one line: the cards get narrower when there is no room for the five of them */
const rowCss = css`
  display: flex;
  gap: 0.35em;

  > button {
    flex: 0 1 2.03em;
    min-width: 0;

    > img {
      width: 100%;
      height: auto;
    }
  }
`

const bidsCss = css`
  display: grid;
  align-content: start;
  gap: 0.25em;
  max-width: 40%;
`

const bidCss = css`
  display: flex;
  align-items: center;
  gap: 0.35em;
  font-family: ${displayFont};
  font-size: 1.1em;
  line-height: 1;
  overflow-wrap: anywhere;

  img {
    height: 1.5em;
  }
`

const finalCss = css`
  display: grid;
  grid-template-columns: auto auto 1fr;
  align-items: center;
  gap: 0.5em 0.7em;
  font-family: ${displayFont};
  font-size: 1.05em;

  > b:first-of-type {
    grid-column: 1 / -1;
  }

  img {
    height: 1.7em;
  }
`

const scoreCss = css`
  color: ${colors.gold};
  white-space: nowrap;
`

const coinsCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.25em;
`
