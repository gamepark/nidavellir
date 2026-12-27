import { css } from '@emotion/react'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { ItemMenuButton, useLegalMoves, usePlay } from '@gamepark/react-game'
import { DeleteItem, isDeleteItemType, isMoveItemType, Location, MaterialMove, MoveItem } from '@gamepark/rules-api'
import { uniqBy } from 'es-toolkit'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GiantDialog } from '../dialog/GiantDialog'
import { cardRatio, getCampCardPosition, getOpenView, getPlaces, getTavernCardPosition, isTableCovered, isTavernHidden, plate, Rect, TableContext, View } from '../locator/TableLayout'
import { placeCss } from './placeCss'
import { runeButtonCss } from './runeButtonCss'
import { RunePlate } from './RunePlate'
import { useTable } from './useTable'

/** On each card you can take: the plate that takes it. The points it would bring are for the player to work out */
export const TakeCardButtons: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context } = useTable()
  const play = usePlay()
  /** The card that can also lie under a giant: the player must choose */
  const [awaited, setAwaited] = useState<number>()
  const moves = useLegalMoves<MaterialMove>()
  const rule = rules.game.rule?.id
  if (player === undefined || (rule !== RuleId.ElvalandTurn && rule !== RuleId.CampDiscard) || isTableCovered(context)) return null
  const cards = rules.material(MaterialType.Card)
  const isReplacing = getOpenView(context) === View.Frigg
  const getLabel = () => {
    if (rule === RuleId.CampDiscard) return 'rule.card.moves.discard'
    return isReplacing ? 'frigg.replace' : 'tavern.card.take'
  }
  const targets = uniqBy(moves.filter(isCardMove).filter((move) => isFriggMove(move) === isReplacing), (move) => move.itemIndex)
  return (
    <>
      {targets.map((move) => {
        const { location } = cards.getItem(move.itemIndex)
        const rect = getButton(location, context)
        if (!rect) return null
        const hasGiant = moves.some((other) => isMoveItemType(MaterialType.Card)(other) && other.itemIndex === move.itemIndex && other.location.type === LocationType.Captured)
        return (
          <div key={move.itemIndex} css={[placeCss(rect), frontCss, isReplacing && replaceCss]}>
            <ItemMenuButton x={0} y={0} css={runeButtonCss} aria-label={t(getLabel())} title={t(getLabel())} onClick={() => (hasGiant && !isReplacing ? setAwaited(move.itemIndex) : play(move))}>
              <RunePlate rune={rule === RuleId.CampDiscard ? 'discard' : isReplacing ? 'exchange' : 'army'} />
            </ItemMenuButton>
          </div>
        )
      })}
      {awaited !== undefined && <GiantDialog index={awaited} close={() => setAwaited(undefined)} />}
    </>
  )
}

const isCardMove = (move: MaterialMove): move is MoveItem | DeleteItem => isMoveItemType(MaterialType.Card)(move) || isDeleteItemType(MaterialType.Card)(move)

/** Frigg puts the card under the deck */
const isFriggMove = (move: MaterialMove) => isMoveItemType(MaterialType.Card)(move) && (move.location.type === LocationType.Age1Deck || move.location.type === LocationType.Age2Deck)

/** Large enough for a finger, on a phone */
const getPlateWidth = (isCamp: boolean) => (getPlaces().isPortrait ? (isCamp ? 5.8 : 6.4) : isCamp ? 4.6 : 5.6)

/** At the bottom of the card, in a tavern or at the camp */
const getButton = ({ type, id, x = 0 }: Location, context: TableContext): Rect | undefined => {
  const places = getPlaces()
  const isCamp = type === LocationType.Camp
  if (!isCamp && (isTavernHidden(id, context) || places.getTavern(id, context).isSignOnly)) return
  const position = isCamp ? getCampCardPosition(x, context) : getTavernCardPosition(id, x, context)
  const cardWidth = isCamp ? places.getCamp(context)?.cardWidth : places.getTavern(id, context).cardWidth
  if (!position || !cardWidth) return
  const width = getPlateWidth(isCamp)
  const height = width * plate.ratio
  // A little on the card: nothing is printed at its very bottom
  return { x: position.x - width / 2, y: position.y + (cardWidth * cardRatio) / 2 - cardWidth * 0.11, width, height }
}

/** Not the usual choice: it uses the power of Frigg */
const replaceCss = css`
  filter: hue-rotate(165deg) saturate(0.7);
`

const frontCss = css`
  transform: translateZ(3em);
`
