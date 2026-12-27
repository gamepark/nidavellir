import { css } from '@emotion/react'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { getMe, getOpenView, View } from '../locator/TableLayout'
import { colors, displayFont, steelCss } from '../theme/theme'
import { placeCss } from './placeCss'
import { useChangeView, useTable } from './useTable'

const labels = { [View.Heroes]: 'view.heroes', [View.Treasure]: 'view.treasure', [View.Distinctions]: 'view.distinctions' }

/** The heroes, the treasure and the distinctions stay closed until someone needs them */
export const ViewButtons: FC = () => {
  const { t } = useTranslation()
  const { context, places } = useTable()
  const changeView = useChangeView()
  const open = getOpenView(context)
  return (
    <>
      {([View.Heroes, View.Treasure, View.Distinctions] as const).map((view) => (
        <button
          key={view}
          css={[placeCss(places.getViewButton(view, context)), steelCss, buttonCss, places.isPortrait && portraitCss, view === open && openCss]}
          aria-pressed={view === open}
          onClick={() => changeView(view === open ? getMe(context) : view)}
        >
          <span>{t(labels[view])}</span>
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

  > span {
    font-size: 2.35em;
  }
`

const openCss = css`
  color: ${colors.gold};
`
