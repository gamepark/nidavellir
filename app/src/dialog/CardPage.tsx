import { css, Interpolation, Theme, useTheme } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { GameTheme } from '@gamepark/react-game'
import { FC } from 'react'
import { View } from '../locator/TableLayout'
import { cardDescription } from '../material/DwarfCardDescription'
import { useChangeView, useCloseModal, useTable } from '../table/useTable'
import { portraitHelpCss } from '../theme/helpHeaderCss'
import { useCardItem } from './CardPages'

/** The sheet of a card, the same as from the table, as a page of a dialog */
export const CardPage: FC<{ card: Card }> = ({ card }) => {
  const { places } = useTable()
  const { dialog } = useTheme() as GameTheme
  const changeView = useChangeView()
  const closeModal = useCloseModal()
  const closeDialog = () => {
    changeView(View.Chosen)
    closeModal()
  }
  const { item, itemIndex } = useCardItem()(card)
  // The sheet only closes the dialog when it plays a move: the card flies over the table
  const props = { item, itemIndex, itemType: MaterialType.Card, closeDialog }
  return (
    <div css={[pageCss, places.isPortrait && portraitCss, dialog.helpLayout as Interpolation<Theme>]}>
      <cardDescription.helpDisplay {...props} />
      <div css={[sheetCss, places.isPortrait && portraitSheetCss]}>
        <cardDescription.help {...props} />
      </div>
    </div>
  )
}

const pageCss = css`
  display: flex;
  padding: 3em 1em 3em 7em;
  max-width: inherit;
  max-height: inherit;
`

const portraitCss = css`
  flex-direction: column;
  align-items: center;
  gap: 1.2em;
  padding: 3em 1.5em 1.6em;
  overflow-y: auto;
`

const sheetCss = css`
  flex: 1;
  margin: 0 0.5em;
  padding: 0 0.5em;
  font-size: 2.4em;
  overflow: auto;

  > h2 {
    margin: 0 1em;
    text-align: center;
  }

  > p {
    white-space: break-spaces;
  }
`

const portraitSheetCss = css`
  ${portraitHelpCss};
  flex: none;
  width: 100%;
  margin: 0;
  overflow: visible;
`
