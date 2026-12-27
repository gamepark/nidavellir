import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { RulesDialog, useKeyDown } from '@gamepark/react-game'
import { FC, PropsWithChildren, ReactNode, useState } from 'react'
import { useCloseView, useTable } from '../table/useTable'
import { CardPage } from './CardPage'
import { CardPages } from './CardPages'
import { PageNavigation } from '../theme/PageNavigation'
import { textCss, titleCss } from './dialogCss'

type GameDialogProps = {
  title: ReactNode
  hint?: ReactNode
  /** By default, the view that opened it is closed */
  close?: () => void
  /** When this window follows another one */
  back?: () => void
  /** The cards of the window, in their order: from the sheet of one of them, the arrows lead to the others */
  browse?: Card[]
  className?: string
}

/** Every window of the game: the dialog of the framework, with a title. The cards named or displayed inside are read on its next page */
export const GameDialog: FC<PropsWithChildren<GameDialogProps>> = ({ title, hint, close, back, browse = [], className, children }) => {
  const { rules, places } = useTable()
  const closeView = useCloseView()
  const [pages, setPages] = useState<Card[]>([])
  const page = pages[pages.length - 1]
  return (
    <RulesDialog open close={close ?? closeView} back={page === undefined ? back : () => setPages(pages.slice(0, -1))} backdropCss={!!rules.game.tutorial && behindTutorialCss}>
      <CardPages value={(card) => setPages([...pages, card])}>
        {page !== undefined ? (
          <>
            <div css={browse.includes(page) && [browseCss, places.isPortrait && portraitBrowseCss]}>
              <CardPage key={`${pages.length} ${page}`} card={page} />
            </div>
            {browse.includes(page) && <CardNavigation cards={browse} card={page} onChange={(card) => setPages([...pages.slice(0, -1), card])} />}
          </>
        ) : (
          <div css={[contentCss, places.isPortrait && portraitCss, !!rules.game.tutorial && lowerCss]} className={className}>
            <header css={[headerCss, !!back && besideBackCss]}>
              <h2 css={titleCss}>{title}</h2>
              {hint && <p css={textCss}>{hint}</p>}
            </header>
            {children}
          </div>
        )}
      </CardPages>
    </RulesDialog>
  )
}

const CardNavigation: FC<{ cards: Card[]; card: Card; onChange: (card: Card) => void }> = ({ cards, card, onChange }) => {
  const index = cards.indexOf(card)
  const onPrevious = index > 0 ? () => onChange(cards[index - 1]) : undefined
  const onNext = index < cards.length - 1 ? () => onChange(cards[index + 1]) : undefined
  useKeyDown('ArrowLeft', () => onPrevious?.())
  useKeyDown('ArrowRight', () => onNext?.())
  return <PageNavigation onPrevious={onPrevious} onNext={onNext} currentIndex={index} total={cards.length} />
}

/** The same size for every card: the arrows stay under the finger */
const browseCss = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: 124em;
  height: 72em;
  overflow-y: auto;

  &&& > div {
    box-sizing: border-box;
    width: 100%;
    max-width: none;
  }
`

const portraitBrowseCss = css`
  width: auto;
  height: 84em;
`

/** The popups of the tutorial explain what the dialog shows */
const behindTutorialCss = css`
  z-index: 800;
  /* The header stays above */
  box-sizing: border-box;
  padding-top: 8dvh;
`

const lowerCss = css`
  max-height: 88dvh;
`

const contentCss = css`
  display: flex;
  flex-direction: column;
  gap: 1.8em;
  max-width: inherit;
  max-height: inherit;
  padding: 2.4em 3em;
  overflow-y: auto;

  /* What does not fit scrolls, and never covers what is above */
  > * {
    flex: none;
  }
`

const portraitCss = css`
  gap: 1.6em;
  padding: 2em 1.6em;
`

/** The arrow is in the corner of the title */
const besideBackCss = css`
  padding-left: max(4.4em, 34px);
`

const headerCss = css`
  display: grid;
  gap: 0.8em;
  min-height: max(4.4em, 24px);
  padding-right: max(6em, 40px);
`
