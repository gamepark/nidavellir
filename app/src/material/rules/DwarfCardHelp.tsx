import { css } from '@emotion/react'
import { Card, CardDeck, CardId, Cards, isHero, isRoyalOffering } from '@gamepark/nidavellir/cards/Cards'
import { DwarfDescription, getTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { RoyalOfferingDescription } from '@gamepark/nidavellir/cards/RoyalOfferingDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { MaterialHelpProps, PlayMoveButton, useLegalMoves, usePlayerId, usePlayerName, useRules } from '@gamepark/react-game'
import { isMoveItemType, MaterialItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { ColumnButton } from './ColumnButton'
import { moveButtonCss } from '../../theme/moveButtonCss'

export const DwarfCardHelp = (props: MaterialHelpProps) => {
  const { item } = props
  const deck = item.location?.type === LocationType.Age1Deck || item.location?.type === LocationType.Age2Deck
  if (deck) {
    return <AgeDeckRule {...props} />
  }

  return (
    <>
      <CardRule {...props} />
    </>
  )
}

const AgeDeckRule = (props: MaterialHelpProps) => {
  const { item } = props
  const rules = useRules<NidavellirRules>()!
  const age = item.location?.type === LocationType.Age1Deck ? 1 : 2
  const currentAge = rules.remind(Memory.Age)
  const players = rules.players.length
  const { t } = useTranslation()
  const started = currentAge >= age
  const isAgeEnded = currentAge > age
  return (
    <>
      <h2 css={norse}>{t('rule.age-deck', { age })}</h2>
      <p>
        <Trans
          i18nKey="rule.age-deck.purpose"
          defaults="A game is divided into 2 Ages.\nAt {players} players, each Age consists of {round} rounds\n\nAt the start of each round of the Age {age}, {tavernCards} cards are drawn from here and placed in each tavern."
          values={{
            players,
            age,
            drawnCards: (players === 2 ? 3 : players) * 3,
            tavernCards: players === 2 ? 3 : players,
            round: players < 4 ? 4 : 3
          }}
        >
          <strong />
        </Trans>
      </p>
      <hr />
      <p>
        <Trans
          i18nKey="rule.age-deck.remaining"
          defaults="There are currently {remaining, plural, one{# card} other{# cards}} in this deck."
          values={{
            remaining: rules.material(MaterialType.Card).location(item.location!.type).length
          }}
        >
          <strong />
        </Trans>
      </p>
      <p>
        {!started && <Trans i18nKey="rule.age-deck.not-started" defaults="Age {age} is not started yet." values={{ age }} />}
        {started && (
          <Trans
            i18nKey="rule.age-deck.round"
            defaults="It remains {round, plural, one{1 round} other{# rounds}}"
            values={{ round: getRemainingRound(rules) }}
          />
        )}
        {isAgeEnded && <Trans i18nKey="rule.age-deck.ended" defaults="This age is ended" />}
      </p>
    </>
  )
}

const CardRule = (props: MaterialHelpProps) => {
  const { item } = props
  const cardId = item.id as CardId
  if (cardId.front !== undefined && isRoyalOffering(cardId.front)) {
    return <RoyalOfferingRules {...props} />
  }

  if ((cardId.front !== undefined && isHero(cardId.front)) || cardId.back === CardDeck.Hero) {
    return <HeroRules {...props} />
  }

  return <DwarfRules {...props} />
}

const DwarfRules = (props: MaterialHelpProps) => {
  const { item, itemIndex, closeDialog } = props
  const { t } = useTranslation()

  // TODO: can be multiple type
  const cardId = item.id as CardId
  const type = cardId.front ? getTypes(Cards[cardId.front] as DwarfDescription)?.[0] : undefined
  const dwarfClass = type ?? item.location?.id
  const legalMoves = useLegalMoves()
  const chooseDwarfCard = legalMoves.find(
    (move) => isMoveItemType(MaterialType.Card)(move) && move.itemIndex === itemIndex && move.location.type === LocationType.Army
  )
  const discard = legalMoves.find(
    (move) => isMoveItemType(MaterialType.Card)(move) && move.itemIndex === itemIndex && move.location.type === LocationType.Discard
  )

  return (
    <>
      <h2 css={[title, norse]}>
        <span
          css={css`
            flex: 1;
          `}
        >
          {t(`dwarf-card.class.${dwarfClass}`)}
        </span>
      </h2>
      {chooseDwarfCard && <ColumnButton move={chooseDwarfCard} {...props} />}
      {discard && (
        <PlayMoveButton move={discard} onPlay={closeDialog} css={moveButtonCss}>
          {t('rule.card.moves.discard')}
        </PlayMoveButton>
      )}
      <CardLocationRule {...props} />
      {dwarfClass && (
        <p>
          <Trans i18nKey={`rule.dwarf-card.class.${dwarfClass}`}>
            <strong />
          </Trans>
        </p>
      )}
      <ScoreRules {...props} />
    </>
  )
}

const RoyalOfferingRules = (props: MaterialHelpProps) => {
  const { item, itemIndex, closeDialog } = props
  const { t } = useTranslation()

  const legalMoves = useLegalMoves()
  const discard = legalMoves.find(
    (move) => isMoveItemType(MaterialType.Card)(move) && move.itemIndex === itemIndex && move.location.type === LocationType.Discard
  )
  return (
    <>
      <h2 css={[title, norse]}>
        <span
          css={css`
            flex: 1;
          `}
        >
          {t('royal-offering.name')}
        </span>
      </h2>
      {discard && (
        <PlayMoveButton move={discard} onPlay={closeDialog} css={moveButtonCss}>
          {t('rule.card.moves.royal-offering')}
        </PlayMoveButton>
      )}
      <CardLocationRule {...props} />
      <p>
        <Trans
          i18nKey="rule.royal-offering"
          defaults="When choosing the Royal Offering card, you will gain a Transform a Coin effect.\n\nTransform a Coin: Select a coin on your board to discard, then you will gain a new coin with a new value equals to the discarded coin value +{additionalValue} (obtained by this card) from the Royal Treasure.\n\nThis card is placed in discard once chosen."
          values={{ additionalValue: (Cards[(item.id as CardId).front!] as RoyalOfferingDescription).bonus }}
        >
          <strong />
        </Trans>
      </p>
    </>
  )
}

const HeroRules = (props: MaterialHelpProps) => {
  const { t } = useTranslation()
  const { item } = props
  const cardId = item.id as CardId
  const visible = cardId.front !== undefined
  return (
    <>
      <h2 css={[title, norse, normal]}>
        <span
          css={css`
            flex: 1;
          `}
        >
          <Trans i18nKey={visible ? `hero.name.${cardId.front}` : 'hero.name'}>
            <strong css={rightMargin} />
          </Trans>
        </span>
      </h2>
      <ChooseHeroMoves {...props} />
      <CardLocationRule {...props} />
      <p>{t('rule.recruitment')}</p>
      <hr />
      {visible && (
        <p>
          <Trans i18nKey={`rule.hero.${cardId.front}`} values={getValues(cardId.front!)}>
            <strong />
          </Trans>
        </p>
      )}
      {visible && <ScoreRules {...props} />}
    </>
  )
}

const getValues = (card: Card) => {
  if (card === Card.Grid) {
    return { additionalValue: 7 }
  }

  return undefined
}

const ChooseHeroMoves: FC<MaterialHelpProps> = (props) => {
  const { itemIndex } = props
  const chooseHeroMoves = useLegalMoves(
    (move) =>
      isMoveItemType(MaterialType.Card)(move) &&
      move.itemIndex === itemIndex &&
      (move.location.type === LocationType.Army || move.location.type === LocationType.CommandZone)
  )
  if (!chooseHeroMoves.length) return null

  return (
    <div css={buttonContainer}>
      {chooseHeroMoves.map((move) => (
        <ColumnButton key={JSON.stringify(move)} move={move} {...props} />
      ))}
    </div>
  )
}

const CardLocationRule = (props: MaterialHelpProps) => {
  const { item } = props
  const location = item.location
  const { t } = useTranslation()
  const playerId = usePlayerId()
  const player = usePlayerName(item.location?.player)
  switch (location?.type) {
    case LocationType.Army:
      return (
        <>
          <p>{item.location?.player === playerId ? t('rule.card.army.mine') : t('rule.card.army', { player })}</p>
          <hr />
        </>
      )
    case LocationType.CommandZone:
      return (
        <>
          <p>{item.location?.player === playerId ? t('rule.card.command-zone.mine') : t('rule.card.command-zone', { player })}</p>
          <hr />
        </>
      )
    case LocationType.Hand:
      return (
        <>
          <p>{item.location?.player === playerId ? t('rule.card.hand.mine') : t('rule.card.hand', { player })}</p>
          <hr />
        </>
      )
    case LocationType.Discard:
      return (
        <>
          <p>{t('rule.card.discard')}</p>
          <hr />
        </>
      )
    case LocationType.Tavern:
      return (
        <>
          <p>{t('rule.card.tavern', { tavern: t(`tavern.${item.location?.id}`) })}</p>
          <hr />
        </>
      )
  }

  return null
}

const ScoreRules = (props: MaterialHelpProps) => {
  const { item } = props
  const { t } = useTranslation()
  const rules = useRules<NidavellirRules>()!
  const game = rules.game
  const me = usePlayerId()
  const player = usePlayerName(item.location?.player)
  switch (item.location?.type) {
    case LocationType.Army: {
      const score = new Score(game, item.location.player!).get(item.location.id)
      const itsMe = item.location?.player === me
      if ((item.id as CardId).front === Card.Thrud) return null
      return (
        <>
          <hr />
          <p>
            {t(itsMe ? `rule.army.score.mine.${item.location.id}` : `rule.army.score.${item.location.id}`, {
              score,
              player,
              number: rules
                .material(MaterialType.Card)
                .location(LocationType.Army)
                .locationId(item.location.id)
                .player(item.location?.player)
                .filter((item) => !getTypes(Cards[(item.id as CardId).front!] as DwarfDescription).includes(DwarfType.Neutral)).length
            })}
          </p>
        </>
      )
    }
    case LocationType.CommandZone: {
      const score = new Score(game, item.location.player!).get(item.location.id)
      const itsMe = item.location?.player === me
      return (
        <>
          <hr />
          <p>
            <Trans i18nKey={itsMe ? 'rule.command-zone.score.mine' : 'rule.command-zone.score'} values={{ score, player }}>
              <strong />
            </Trans>
          </p>
        </>
      )
    }
  }

  return null
}

const getRoundPerAge = (rule: NidavellirRules) => {
  const playerCount = rule.game.players.length
  if (playerCount <= 3) {
    return 4
  }

  return 3
}

const getRemainingRound = (rule: NidavellirRules) => {
  const playerCount = rule.game.players.length
  const round = rule.remind(Memory.Round)
  const age = rule.remind(Memory.Age)
  if (playerCount <= 3) {
    return age * getRoundPerAge(rule) - round + 1
  }

  return age * getRoundPerAge(rule) - round + 1
}

export const isSameLocation = (item: Partial<MaterialItem>, other: MaterialItem) => {
  return item.location?.type === other.location.type && item.location.id === other.location.id && item.location.player === other.location.player
}

const buttonContainer = css`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 11em), 1fr));
  grid-gap: 0.5em;
  margin-bottom: 1em;

  > button {
    text-align: left;
  }
`

const normal = css`
  font-weight: normal;
`

const norse = css`
  font-family: Norse, Arial, serif;
`

const title = css`
  display: flex;
  justify-content: center;
  align-items: center;
  padding-top: 0.1em;
`

const rightMargin = css`
  margin-right: 0.1em;
`
