import { css } from '@emotion/react'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves, usePlay } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { uniqBy } from 'es-toolkit'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { cardRatio, getOpenView, getSeats, getTavernCardPosition, isTavernHidden } from '../locator/TableLayout'
import { getGain } from '../score/getGain'
import { displayFont } from '../theme/theme'
import { placeCss } from './placeCss'
import { useTable } from './useTable'

/** Under each card you can take: the button that takes it, with the points it brings right now, so that nobody has to open the scoring board */
export const TakeCardButtons: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const play = usePlay()
  const moves = useLegalMoves<MoveItem>(isMoveItemType(MaterialType.Card))
  if (player === undefined || rules.game.rule?.id !== RuleId.ElvalandTurn || getOpenView(context) !== undefined) return null
  const cards = rules.material(MaterialType.Card).location(LocationType.Tavern)
  const isNarrow = places.isPortrait && getSeats(context) > 3
  return (
    <>
      {uniqBy(
        moves.filter((move) => cards.getIndexes().includes(move.itemIndex)),
        (move) => move.itemIndex
      )
        .filter((move) => !isTavernHidden(cards.getItem(move.itemIndex).location.id, context))
        .map((move) => {
          const { location } = cards.getItem(move.itemIndex)
          const { cardWidth } = places.getTavern(location.id, context)
          const { x, y } = getTavernCardPosition(location.id, location.x!, context)
          return (
            <button
              key={move.itemIndex}
              css={[placeCss({ x: x - cardWidth / 2, y: y + (cardWidth * cardRatio) / 2 + 0.5, width: cardWidth, height: 4.8 }), buttonCss, isNarrow && narrowCss]}
              onClick={() => play(move)}
            >
              <span>{t('tavern.card.take')}</span>
              {/* A royal offering improves a coin: it brings no points by itself */}
              {move.location.type === LocationType.Army && <span>+{getGain(rules.game, move, player)}</span>}
            </button>
          )
        })}
    </>
  )
}

const buttonCss = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1em;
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
  flex-direction: column;
  gap: 0;

  > span {
    font-size: 2.2em;
  }
`
