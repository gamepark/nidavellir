import { css } from '@emotion/react'
import { usePlay } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, openModal } from '../locator/Modal'
import { getMe, getOpenView, hasExpansion, View } from '../locator/TableLayout'
import { colors, displayFont, steelCss } from '../theme/theme'
import { placeCss } from './placeCss'
import { useChangeView, useTable } from './useTable'

const labels = {
  [Modal.Armies]: 'view.armies',
  [Modal.Heroes]: 'view.heroes',
  [View.Treasure]: 'view.treasure',
  [Modal.Distinctions]: 'view.distinctions',
  [Modal.Expansions]: 'view.expansions'
}

/** The heroes, the treasure, the distinctions and the cards of the expansions stay closed until someone needs them */
export const ViewButtons: FC = () => {
  const { t } = useTranslation()
  const { context, places } = useTable()
  const changeView = useChangeView()
  const play = usePlay()
  const isTreasureOpen = getOpenView(context) === View.Treasure
  const buttons = [...(places.isPortrait ? [] : [Modal.Armies as const]), Modal.Heroes as const, View.Treasure as const, Modal.Distinctions as const, ...(hasExpansion(context) ? [Modal.Expansions as const] : [])]
  // The treasure lies on the table, the others open in front of it
  const open = (button: (typeof buttons)[number]) => (button === View.Treasure ? changeView(isTreasureOpen ? getMe(context) : button) : play(openModal(button), { transient: true }))
  return (
    <>
      {buttons.map((button) => (
        <button
          key={button}
          css={[placeCss(places.getViewButton(button, context)), steelCss, buttonCss, places.isPortrait && portraitCss, button === View.Treasure && isTreasureOpen && openCss]}
          aria-pressed={button === View.Treasure ? isTreasureOpen : undefined}
          onClick={() => open(button)}
        >
          <span style={places.isPortrait ? { fontSize: `${getFontSize(t(labels[button]), places.getViewButton(button, context).width)}em` } : undefined}>{t(labels[button])}</span>
        </button>
      ))}
    </>
  )
}

const buttonCss = css`
  border: 0;
  cursor: pointer;
  font-family: ${displayFont};

  > span {
    font-size: 2.6em;
    font-weight: bold;
  }
`

const portraitCss = css`
  padding: 0;

  /* A finger needs more height than the text: up to the panels above, and the taverns below */
  &::after {
    content: '';
    position: absolute;
    inset: -0.85em -0.35em;
  }
`

/** On a vertical screen, the longest words of some languages are written smaller to stay inside the button */
const getFontSize = (label: string, width: number) => Math.min(2.35, (2.15 * width) / label.length)

const openCss = css`
  color: ${colors.gold};
`
