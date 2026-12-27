import { css } from '@emotion/react'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves, usePlay } from '@gamepark/react-game'
import { DeleteItem, isDeleteItemType, isMoveItemType, Location, MaterialMove, MoveItem } from '@gamepark/rules-api'
import { uniqBy } from 'es-toolkit'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { cardRatio, getCampCardPosition, getOpenView, getPlaces, getSeats, getTavernCardPosition, isTableCovered, isTavernHidden, Rect, TableContext, View } from '../locator/TableLayout'
import { displayFont } from '../theme/theme'
import { placeCss } from './placeCss'
import { useChangeView, useTable } from './useTable'

/** Under each card you can take: the button that takes it. The points it would bring are for the player to work out */
export const TakeCardButtons: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const play = usePlay()
  const changeView = useChangeView()
  const moves = useLegalMoves<MaterialMove>()
  const rule = rules.game.rule?.id
  if (player === undefined || (rule !== RuleId.ElvalandTurn && rule !== RuleId.CampDiscard) || isTableCovered(context)) return null
  const cards = rules.material(MaterialType.Card)
  const isReplacing = getOpenView(context) === View.Frigg
  const isNarrow = places.isPortrait && getSeats(context) > 3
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
          <button
            key={move.itemIndex}
            css={[placeCss(rect), buttonCss, (isNarrow || rect.width < 11) && narrowCss, isReplacing && replaceCss]}
            onClick={() => (hasGiant && !isReplacing ? changeView(View.Giant + move.itemIndex) : play(move))}
          >
            <span>{t(getLabel())}</span>
          </button>
        )
      })}
    </>
  )
}

const isCardMove = (move: MaterialMove): move is MoveItem | DeleteItem => isMoveItemType(MaterialType.Card)(move) || isDeleteItemType(MaterialType.Card)(move)

/** Frigg puts the card under the deck */
const isFriggMove = (move: MaterialMove) => isMoveItemType(MaterialType.Card)(move) && (move.location.type === LocationType.Age1Deck || move.location.type === LocationType.Age2Deck)

/** Under the card, in a tavern or at the camp */
const getButton = ({ type, id, x = 0 }: Location, context: TableContext): Rect | undefined => {
  const places = getPlaces()
  const isCamp = type === LocationType.Camp
  if (!isCamp && isTavernHidden(id, context)) return
  const position = isCamp ? getCampCardPosition(x, context) : getTavernCardPosition(id, x, context)
  const cardWidth = isCamp ? places.getCamp(context)?.cardWidth : places.getTavern(id, context).cardWidth
  if (!position || !cardWidth) return
  return { x: position.x - cardWidth / 2, y: position.y + (cardWidth * cardRatio) / 2 + 0.5, width: cardWidth, height: isCamp ? 4.5 : 4.8 }
}

const buttonCss = css`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 0.5em;
  background: linear-gradient(#ffd982, #e2a42c);
  box-shadow: 0 0.3em 0.8em #000a;
  color: #1d1506;
  transform: translateZ(1em);
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: linear-gradient(#ffe6a8, #f0b532);
    color: #1d1506;
  }

  > span {
    font: bold 2.7em/1 ${displayFont};
    white-space: nowrap;
  }
`

const narrowCss = css`
  > span {
    font-size: 2.2em;
  }
`

/** Not the usual choice: it uses the power of Frigg */
const replaceCss = css`
  background: linear-gradient(#cfe3f5, #7fa6c8);

  &:hover,
  &:focus-visible {
    background: linear-gradient(#e3f0fb, #94b9d9);
  }
`
