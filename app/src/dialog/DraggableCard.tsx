import { useDraggable } from '@dnd-kit/core'
import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { FC, PropsWithChildren } from 'react'
import { createPortal } from 'react-dom'
import { CardFace } from './CardFace'
import { Piece } from './Piece'

type DraggableCardProps = {
  card: Card
  /** Of the card in the game: once dropped, the framework plays its move, as if it was taken from the table */
  index: number
  width: number
}

/** A card of a panel that can be dragged like the piece it stands for. What is given as children lies on it */
export const DraggableCard: FC<PropsWithChildren<DraggableCardProps>> = ({ card, index, width, children }) => {
  const { listeners, setNodeRef, node, transform, isDragging } = useDraggable({ id: `panel_${index}`, data: { type: MaterialType.Card, index, displayIndex: 0 } })
  return (
    <div ref={setNodeRef} css={[placeCss, isDragging && draggedCss]} {...listeners}>
      <CardFace card={card} width={width} isPlayable />
      {children}
      {isDragging && transform && node.current && <Held card={card} origin={node.current.getBoundingClientRect()} x={transform.x} y={transform.y} />}
    </div>
  )
}

/** Out of the panel, that would cut it */
const Held: FC<{ card: Card; origin: DOMRect; x: number; y: number }> = ({ card, origin, x, y }) =>
  createPortal(
    <div css={heldCss} style={{ left: origin.left, top: origin.top, translate: `${x}px ${y}px`, fontSize: `${origin.width}px` }}>
      <Piece type={MaterialType.Card} itemId={{ front: card }} width={1} />
    </div>,
    document.body
  )

const placeCss = css`
  position: relative;
  touch-action: none;
  cursor: grab;
`

const draggedCss = css`
  opacity: 0.25;
  cursor: grabbing;

  [popover] {
    opacity: 0;
  }
`

const heldCss = css`
  position: fixed;
  z-index: 1050;
  rotate: 4deg;
  scale: 1.1;
  filter: drop-shadow(0 0.06em 0.08em #000c);
  pointer-events: none;
`
