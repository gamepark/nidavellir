import { css } from '@emotion/react'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Tavern, taverns } from '@gamepark/nidavellir/material/Tavern'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { useLegalMoves, usePlay } from '@gamepark/react-game'
import { isCustomMoveType, isMoveItemType, MaterialMove, MaterialMoveBuilder } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { isTableCovered, isTavernHidden } from '../locator/TableLayout'
import { placeCss } from './placeCss'
import { useTable } from './useTable'

/**
 * The taverns that wait are small while another one is open: a click anywhere on them shows their cards.
 * On a wide screen, their cards can still be touched one by one.
 */
export const WaitingTaverns: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const play = usePlay()
  // Some effects take or swap the cards of any tavern: they must stay within reach
  const moves = useLegalMoves<MaterialMove>()
  const isPlayable = (tavern: Tavern) => {
    const cards = rules.material(MaterialType.Card).location(LocationType.Tavern).locationId(tavern).getIndexes()
    return moves.some(
      (move) =>
        (isMoveItemType(MaterialType.Card)(move) && cards.includes(move.itemIndex)) || (isCustomMoveType(CustomMoveType.SwapCards)(move) && cards.some((index) => move.data.includes(index)))
    )
  }
  if (isTableCovered(context)) return null
  return taverns
    .filter((tavern) => !isTavernHidden(tavern, context) && places.getTavern(tavern, context).isBehind)
    .map((tavern) => (
      <button
        key={tavern}
        css={[placeCss(places.getTavern(tavern, context).area), buttonCss, places.isPortrait && !isPlayable(tavern) && aboveCss]}
        aria-label={t(`tavern.${tavern}`)}
        onClick={() => play(MaterialMoveBuilder.displayLocationHelp({ type: LocationType.Tavern, id: tavern }), { transient: true })}
      />
    ))
}

const buttonCss = css`
  padding: 0;
  border: 0;
  border-radius: 0.5em;
  background: none;
  cursor: pointer;
`

/** On a phone, the cards are too small for a finger: the whole tavern is one button */
const aboveCss = css`
  transform: translateZ(8em);
`
