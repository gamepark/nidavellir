import { css } from '@emotion/react'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { displayFont, steelCss } from '../theme/theme'
import { litCss, useTutorialLight } from '../tutorial/useTutorialLight'
import { placeCss } from './placeCss'
import { useTable } from './useTable'

/** The name of the two places where the coins that are not bid go */
export const PouchLabel: FC = () => {
  const { t } = useTranslation()
  const { context, places } = useTable()
  const light = useTutorialLight()
  const label = places.getPouchLabel(context)
  if (!label) return null
  return (
    <div css={[placeCss(label), steelCss, labelCss, light?.hasPouch && litCss]}>
      <span>{t('pouch')}</span>
    </div>
  )
}

const labelCss = css`
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;

  > span {
    font: bold 2.3em/1 ${displayFont};
  }
`
