import { Card, CardDeck, CardId, Cards, isAnyClassCard, isHero, isRoyalOffering } from '@gamepark/nidavellir/cards/Cards'
import { DwarfDescription, getTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { HeroDescription } from '@gamepark/nidavellir/cards/HeroDescription'
import { RoyalOfferingDescription } from '@gamepark/nidavellir/cards/RoyalOfferingDescription'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { MaterialHelpProps, PlayMoveButton, useLegalMoves, usePlayerId, useRules } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { Trans, useTranslation } from 'react-i18next'
import { CardText } from '../../dialog/CardText'
import { ClassCards } from '../../score/ClassCards'
import { getHeroName, getHeroNickname } from '../../table/heroName'
import { moveButtonCss } from '../../theme/moveButtonCss'
import { getCardFamily } from '../useCardTexts'
import { BroughtCard } from './BroughtCard'
import { ClassScore } from './ClassScore'
import { ColumnButton } from './ColumnButton'
import { ExpansionCardHelp } from './ExpansionCardHelp'
import { GiantButton } from './GiantButton'
import { HelpActions } from './HelpActions'
import { FullRule, HelpTitle, panelCss } from './HelpParts'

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
      <HelpTitle>{t('rule.age-deck', { age })}</HelpTitle>
      <p css={panelCss}>
        <Trans
          i18nKey="rule.age-deck.remaining"
          defaults="There are currently {remaining, plural, one{# card} other{# cards}} in this deck."
          values={{ remaining: rules.material(MaterialType.Card).location(item.location!.type).length }}
        >
          <strong />
        </Trans>
        {'\n'}
        {t(isAgeEnded ? 'rule.age-deck.ended' : started ? 'rule.age-deck.round' : 'rule.age-deck.not-started', { age, round: getRemainingRound(rules) })}
      </p>
      <p>
        <Trans
          i18nKey="rule.age-deck.purpose"
          defaults="A game is divided into 2 Ages.\nAt {players} players, each Age consists of {round} rounds\n\nAt the start of each round of the Age {age}, {tavernCards} cards are drawn from here and placed in each tavern."
          values={{ players, age, drawnCards: (players === 2 ? 3 : players) * 3, tavernCards: players === 2 ? 3 : players, round: players < 4 ? 4 : 3 }}
        >
          <strong />
        </Trans>
      </p>
      <ClassCards />
    </>
  )
}

const CardRule = (props: MaterialHelpProps) => {
  const { item } = props
  const cardId = item.id as CardId
  if (cardId.front !== undefined && isRoyalOffering(cardId.front)) {
    return <RoyalOfferingRules {...props} />
  }

  if (cardId.front !== undefined && (getCardFamily(cardId.front) || isAnyClassCard(cardId.front)) && !isHero(cardId.front)) {
    return <ExpansionCardHelp {...props} />
  }
  if ((cardId.front !== undefined && isHero(cardId.front)) || cardId.back === CardDeck.Hero) {
    return <HeroRules {...props} />
  }

  return <DwarfRules {...props} />
}

const DwarfRules = (props: MaterialHelpProps) => {
  const { item, itemIndex, closeDialog } = props
  const { t } = useTranslation()
  const me = usePlayerId()
  const { front, back } = item.id as CardId
  const legalMoves = useLegalMoves<MoveItem>((move) => isMoveItemType(MaterialType.Card)(move) && move.itemIndex === itemIndex)
  const take = legalMoves.find((move) => move.location.type === LocationType.Army)
  const discard = legalMoves.find((move) => move.location.type === LocationType.Discard)
  const player = item.location?.type === LocationType.Army ? item.location.player : me
  const captured = legalMoves.find((move) => move.location.type === LocationType.Captured)
  if (front === undefined && back === CardDeck.Mythology) return <HelpTitle>{t('card.mythology')}</HelpTitle>
  if (front === undefined && (back === CardDeck.Camp1 || back === CardDeck.Camp2)) return <HelpTitle>{t('camp.name')}</HelpTitle>
  if (front === undefined) return <HelpTitle>{t('rule.age-deck', { age: back === CardDeck.Age2 ? 2 : 1 })}</HelpTitle>

  const type = getTypes(Cards[front] as DwarfDescription)[0]
  return (
    <>
      <HelpTitle type={type}>{t(`dwarf-card.class.${type}`)}</HelpTitle>
      <p>{t(`help.class.${type}`)}</p>
      {player !== undefined && <ClassScore type={type} player={player} />}
      <ClassCards type={type} />
      <HelpActions>
        {take && captured ? <GiantButton {...props} /> : take && <ColumnButton move={take} only {...props} />}
        {discard && (
          <PlayMoveButton move={discard} onPlay={closeDialog} css={moveButtonCss}>
            {t('rule.card.moves.discard')}
          </PlayMoveButton>
        )}
      </HelpActions>
    </>
  )
}

const RoyalOfferingRules = (props: MaterialHelpProps) => {
  const { item, itemIndex, closeDialog } = props
  const { t } = useTranslation()
  const { bonus } = Cards[(item.id as CardId).front!] as RoyalOfferingDescription
  const discard = useLegalMoves<MoveItem>(
    (move) => isMoveItemType(MaterialType.Card)(move) && move.itemIndex === itemIndex && move.location.type === LocationType.Discard
  )[0]
  return (
    <>
      <HelpTitle>{t('royal-offering.name')}</HelpTitle>
      <p>{t('help.offering', { bonus })}</p>
      <FullRule>
        <p>{t('rule.royal-offering', { additionalValue: bonus })}</p>
      </FullRule>
      <HelpActions>
        {discard && (
          <PlayMoveButton move={discard} onPlay={closeDialog} css={moveButtonCss}>
            {t('rule.card.moves.royal-offering')}
          </PlayMoveButton>
        )}
      </HelpActions>
    </>
  )
}

const HeroRules = (props: MaterialHelpProps) => {
  const { t } = useTranslation()
  const { item, itemIndex } = props
  const { front } = item.id as CardId
  const me = usePlayerId()
  const moves = useLegalMoves<MoveItem>(
    (move) =>
      isMoveItemType(MaterialType.Card)(move) &&
      move.itemIndex === itemIndex &&
      (move.location.type === LocationType.Army || move.location.type === LocationType.CommandZone)
  )
  if (front === undefined) return <HelpTitle>{t('hero.name')}</HelpTitle>

  const place = item.location?.type === LocationType.HeroesDeck ? undefined : item.location
  const take = moves.length === 1 ? moves[0] : undefined
  const { type, id, player } = take?.location ?? place ?? {}
  const scoreType: DwarfType | undefined = type === LocationType.Army ? id : type === LocationType.CommandZone ? DwarfType.Neutral : undefined
  const owner = take ? me : player
  const name = t(`hero.name.${front}`)
  return (
    <>
      <HelpTitle type={scoreType} subtitle={getHeroNickname(name)}>
        {getHeroName(name)}
      </HelpTitle>
      <p>
        <CardText card={front}>{t(`hero.text.${front}`, { grades: (Cards[front] as HeroDescription).minGrades })}</CardText>
      </p>
      <BroughtCard by={front} />
      {front !== Card.Thrud && scoreType !== undefined && owner !== undefined && <ClassScore type={scoreType} player={owner} />}
      {heroesWithRule.includes(front) && (
        <FullRule>
          <p>
            <CardText card={front}>{t(`rule.hero.${front}`, { additionalValue: 7 })}</CardText>
          </p>
        </FullRule>
      )}
      {!place && (
        <FullRule title={t('help.recruit')}>
          <p>{t('rule.recruitment')}</p>
        </FullRule>
      )}
      <HelpActions>
        {moves.map((move) => (
          <ColumnButton key={JSON.stringify(move)} move={move} only={!!take} {...props} />
        ))}
      </HelpActions>
    </>
  )
}

/** The heroes whose text on the card does not tell everything */
const heroesWithRule = [Card.Bonfur, Card.Dagda, Card.Hourya, Card.Thrud, Card.Ylud, Card.Uline, Card.Grid]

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
