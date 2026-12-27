import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { MoveItem } from '@gamepark/rules-api'
import { FC, PropsWithChildren } from 'react'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { keepInside, readableWidth } from '../locator/readableCard'
import { useCardTexts } from '../material/useCardTexts'
import { useOpenCard } from './CardPages'
import { useChoose } from './ChoiceButton'
import { Piece } from './Piece'
import { useLongPress } from './useLongPress'

type CardFaceProps = {
  card: Card
  /** In em of the dialog */
  width: number
  isSelected?: boolean
  /** It can be chosen, and it is not yet */
  isPlayable?: boolean
  /** By default, a click opens its sheet */
  onClick?: () => void
  /** By default, a long press opens its sheet too. On the table, it plays the move of the card: the same here when there is only one */
  move?: MoveItem
  className?: string
}

/** A card in a dialog. What is given as children lies on it */
export const CardFace: FC<PropsWithChildren<CardFaceProps>> = ({ card, width, isSelected, isPlayable, onClick, move, className, children }) => {
  const { getName } = useCardTexts()
  const openCard = useOpenCard()
  const choose = useChoose()
  const { isLongPress, ...longPress } = useLongPress(() => (move ? choose(move) : openCard(card)))
  return (
    <button
      css={[cardCss, isSelected ? selectedCss : isPlayable && playableCss, width < readableWidth && hoverCss]}
      style={{ width: `${width}em` }}
      className={className}
      aria-label={getName(card)}
      aria-pressed={onClick && isSelected}
      onClick={() => {
        if (!onClick) openCard(card)
        else if (!isLongPress()) onClick()
      }}
      {...(onClick && longPress)}
      onContextMenu={(event) => event.preventDefault()}
      onPointerEnter={(event) => event.pointerType === 'mouse' && growReadable(event.currentTarget, width)}
    >
      <div css={faceCss}>
        <Piece type={MaterialType.Card} itemId={{ front: card }} width={width} />
        {children}
      </div>
    </button>
  )
}

const faceCss = css`
  position: relative;
`

const cardCss = css`
  && {
    position: relative;
    flex: none;
    display: block;
    min-height: 0;
    aspect-ratio: 5.4 / 8;
    padding: 0;
    border: 0;
    border-radius: 5% / 3.4%;
    background: none;
    box-shadow: 0 0.3em 0.9em #0009;
    cursor: pointer;
    user-select: none;
    -webkit-touch-callout: none;
  }
`

/** What cuts a card that would go further: the content of the dialog, that scrolls, or the screen */
const getBounds = (element: HTMLElement) => {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (getComputedStyle(parent).overflowY !== 'visible') return parent.getBoundingClientRect()
  }
  return new DOMRect(0, 0, window.innerWidth, window.innerHeight)
}

/** The card reaches the same size as on the table. It is only measured once, when the mouse arrives: the rest is the CSS below */
const growReadable = (element: HTMLElement, width: number) => {
  const { x, y, width: pixels, height } = element.getBoundingClientRect()
  const bounds = getBounds(element)
  const em = pixels / width
  const growth = Math.min(readableWidth / width, bounds.height / height)
  const center = { x: x + pixels / 2, y: y + height / 2 }
  const left = keepInside(center.x, pixels * growth, bounds.left, bounds.right) - center.x
  const top = keepInside(center.y, height * growth, Math.max(bounds.top, 0), Math.min(bounds.bottom, window.innerHeight)) - center.y
  element.style.setProperty('--hover', `translate(${left / em}em, ${top / em}em) scale(${growth})`)
}

/** The hover of the cards on the table: only what is drawn grows, the neighbours are still under the mouse */
const hoverCss = css`
  @media (hover: hover) {
    &&:hover {
      z-index: 3;

      > div {
        pointer-events: none;
        transform: var(--hover);
      }
    }
  }
`

const playableCss = css`
  && {
    outline: 0.3em solid #f0b532;
  }
`

/** It rises from the others */
const selectedCss = css`
  && {
    z-index: 1;
    outline: 0.7em solid #ffd15c;
    box-shadow: 0 0 3em #ffd15c80;
  }
`
