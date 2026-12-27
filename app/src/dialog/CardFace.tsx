import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { FC, PropsWithChildren } from 'react'
import { cardDescription } from '../material/DwarfCardDescription'
import { useCardTexts } from '../material/useCardTexts'
import { useOpenCard } from './CardPages'

type CardFaceProps = {
  card: Card
  /** In em of the dialog */
  width: number
  isSelected?: boolean
  /** It can be chosen, and it is not yet */
  isPlayable?: boolean
  /** By default, a click opens its sheet */
  onClick?: () => void
  /** Under the mouse, how much a small card grows, and from which point */
  hover?: { scale: number; origin: string }
  className?: string
}

/** A card in a dialog. What is given as children lies on it */
export const CardFace: FC<PropsWithChildren<CardFaceProps>> = ({ card, width, isSelected, isPlayable, onClick, hover, className, children }) => {
  const { getName } = useCardTexts()
  const openCard = useOpenCard()
  return (
    <button
      css={[cardCss, isSelected ? selectedCss : isPlayable && playableCss, hover && hoverCss(hover)]}
      style={{ width: `${width}em` }}
      className={className}
      aria-label={getName(card)}
      aria-pressed={onClick && isSelected}
      onClick={onClick ?? (() => openCard(card))}
    >
      <img src={cardDescription.images[card]} alt="" />
      {children}
    </button>
  )
}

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
  }

  > img:first-of-type {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
  }

  @media (hover: hover) {
    &:hover {
      filter: brightness(1.08);
    }
  }
`

/** Like the cards on the table: only what is drawn grows, the neighbours are still under the mouse */
const hoverCss = ({ scale, origin }: { scale: number; origin: string }) => css`
  @media (hover: hover) {
    &&:hover {
      z-index: 3;
      filter: none;

      > img:first-of-type {
        pointer-events: none;
        transform-origin: ${origin};
        transform: scale(${scale});
        box-shadow: 0 0.2em 0.8em #000c;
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
