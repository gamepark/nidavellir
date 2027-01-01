import { css } from '@emotion/react'
import { Card, CardId } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { MaterialComponent } from '@gamepark/react-game'
import { FC } from 'react'
import { useOpenCard } from '../dialog/CardPages'
import { getColumnRect, getWaitingGiants, giantToken, isChoosingColumn } from '../locator/TableLayout'
import { captureTokenDescription } from '../material/tokens/tokenDescriptions'
import { useCardTexts } from '../material/useCardTexts'
import { placeCss } from './placeCss'
import { useTable } from './useTable'
import { colors } from '../theme/style'

/** A giant waits for the next card of a class: its token is also above the column of this class, and leads to the giant */
export const GiantTokens: FC = () => {
  const { rules, context, places } = useTable()
  const { getName } = useCardTexts()
  const openCard = useOpenCard()
  if (places.getArmy(context).isFolded || isChoosingColumn(context)) return null
  const tokenSize = captureTokenDescription.getSize(1)
  const tokenWidth = (giantToken * tokenSize.width) / tokenSize.height
  return (
    <>
      {getWaitingGiants(context).map(({ type, giant }) => {
        const card: Card = rules.material(MaterialType.Card).getItem<CardId>(giant).id.front!
        const { x, y, width } = getColumnRect(type, context)
        return (
          <button
            key={type}
            css={[placeCss({ x: x + (width - tokenWidth) / 2, y: y - giantToken * 0.75, width: tokenWidth, height: giantToken }), tokenCss]}
            aria-label={getName(card)}
            onClick={() => openCard(card)}
          >
            <MaterialComponent type={MaterialType.CaptureToken} itemId={type} style={{ fontSize: `${giantToken / tokenSize.height}em` }} />
          </button>
        )
      })}
    </>
  )
}

const tokenCss = css`
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  transform: translateZ(8em);
  /* For a finger: there is nothing to touch above it */
  &::after {
    content: '';
    position: absolute;
    inset: -1.2em -1.6em 0;
  }

  filter: drop-shadow(0 0.3em 0.4em ${colors.shadow});
`
