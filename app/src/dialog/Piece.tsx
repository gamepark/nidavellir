import { css } from '@emotion/react'
import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { MaterialComponent } from '@gamepark/react-game'
import { FC, HTMLAttributes } from 'react'
import { coinDescription } from '../material/CoinDescription'
import { cardRatio } from '../locator/TableLayout'

type PieceProps = {
  type: MaterialType
  itemId: number | Partial<CardId>
  /** In em of its container */
  width: number
  /** It shines, like the pieces to play on the table */
  isPlayable?: boolean
} & HTMLAttributes<HTMLDivElement>

/** A card, a distinction or a coin out of the table: the same component as on it, at the size of the place it has */
export const Piece: FC<PieceProps> = ({ type, itemId, width, isPlayable, style, ...props }) => {
  const isCoin = type === MaterialType.Coin
  return (
    <div css={pieceCss} style={{ width: `${width}em`, height: `${isCoin ? width : width * cardRatio}em`, ...style }} {...props}>
      <MaterialComponent type={type} itemId={itemId} highlight={isPlayable} style={{ fontSize: `${width / (isCoin ? coinDescription.diameter : cardWidth)}em` }} />
    </div>
  )
}

const cardWidth = 5.4

const pieceCss = css`
  flex: none;
`
