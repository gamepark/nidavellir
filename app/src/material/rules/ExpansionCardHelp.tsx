import { Card, CardId, isArtefact, isGiant, isMercenary } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { MaterialHelpProps, PlayMoveButton, useLegalMoves } from '@gamepark/react-game'
import { isDeleteItemType, isMoveItemType, MaterialMove, MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { CardLink } from '../../dialog/CardLink'
import { CardText } from '../../dialog/CardText'
import { usePowers } from '../../table/usePowers'
import { useTable } from '../../table/useTable'
import { moveButtonCss } from '../../theme/moveButtonCss'
import { getCardFamily, useCardTexts } from '../useCardTexts'
import { BroughtCard } from './BroughtCard'
import { ClassScore } from './ClassScore'
import { ColumnButton } from './ColumnButton'
import { HelpActions } from './HelpActions'
import { FullRule, HelpTitle, panelCss } from './HelpParts'

const destinations = [LocationType.Army, LocationType.CommandZone]

/** A card of the camp or of the mythology: when it plays, what it does, then what its family is */
export const ExpansionCardHelp: FC<MaterialHelpProps> = (props) => {
  const { item, itemIndex, closeDialog } = props
  const { t } = useTranslation()
  const { rules } = useTable()
  const { getName, getText } = useCardTexts()
  const power = usePowers().find(({ index }) => index === itemIndex)
  const card = (item.id as CardId).front!
  const family = getCardFamily(card)
  const moves = useLegalMoves<MaterialMove>(
    (move) => (isMoveItemType(MaterialType.Card)(move) || isDeleteItemType(MaterialType.Card)(move)) && move.itemIndex === itemIndex
  )
  const places = moves.filter((move): move is MoveItem => isMoveItemType(MaterialType.Card)(move) && destinations.includes(move.location.type!))
  const discard = moves.find((move) => isDeleteItemType(MaterialType.Card)(move) || (isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Discard))
  const { type, id, player } = item.location ?? {}
  const column: DwarfType | undefined = type === LocationType.Army ? id : undefined
  const isOwned = type === LocationType.CommandZone && player !== undefined
  const score = isOwned ? new Score(rules.game, player) : undefined
  const captured = isOwned && isGiant(card) ? score!.getCaptured(card).getItem<CardId>()?.id.front : undefined
  const isWaiting = isOwned && isGiant(card) && rules.material(MaterialType.CaptureToken).parent(itemIndex).length > 0
  return (
    <>
      <HelpTitle type={column} subtitle={family && t(`card.family.${family}`)}>
        {getName(card)}
      </HelpTitle>
      <p>
        <CardText card={card}>{getText(card)}</CardText>
      </p>
      <BroughtCard by={card} />
      {captured !== undefined && (
        <p>
          <Trans i18nKey="giant.holds" components={[<CardLink key={0} card={captured} />]} />
        </p>
      )}
      {isOwned && isGiant(card) && captured === undefined && !isWaiting && <p>{t('giant.lost')}</p>}
      {column !== undefined && player !== undefined && <ClassScore type={column} player={player} />}
      {score && !isMercenary(card) && !withoutPoints.includes(card) && (
        <p css={panelCss}>{t('card.worth', { score: isArtefact(card) ? score.getArtefact(card) : score.getMythology(card) })}</p>
      )}
      {family && !(isOwned && isGiant(card) && !isWaiting) && <p>{t(`card.family.${family}.help`)}</p>}
      {withRule.includes(card) && (
        <FullRule>
          <p>
            <CardText card={card}>{t(`card.rule.${card}`)}</CardText>
          </p>
        </FullRule>
      )}
      <HelpActions>
        {power && (
          <button
            css={moveButtonCss}
            onClick={() => {
              closeDialog()
              power.use()
            }}
          >
            {power.label}
          </button>
        )}
        {places.map((move) => (
          <ColumnButton key={JSON.stringify(move)} move={move} only={places.length === 1} {...props} />
        ))}
        {discard && (
          <PlayMoveButton move={discard} onPlay={closeDialog} css={moveButtonCss}>
            {t('rule.card.moves.discard')}
          </PlayMoveButton>
        )}
      </HelpActions>
    </>
  )
}

/** These giants give something at once, and nothing at the end */
const withoutPoints = [Card.Thrivaldi, Card.Skymir, Card.Hrungnir]

/** The cards whose text leaves a question open */
const withRule = [Card.FafnirBaleygr, Card.Vidofnir, Card.Megingjord, Card.Brisingamens, Card.Mjollnir, Card.Hofud, Card.Jarnglofi, Card.Gjallarhorn, Card.Loki, Card.Freya, Card.Frigg, Card.Odin, Card.Thrivaldi, Card.Skymir, Card.Garm, Card.Ratatosk, Card.Svafa]
