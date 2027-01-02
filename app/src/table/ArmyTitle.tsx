import { css } from '@emotion/react'
import { usePlay, usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, openModal } from '../locator/Modal'
import { getShownPlayer, isArmyAsked } from '../locator/TableLayout'
import { displayFont, steelCss } from '../theme/theme'
import { litCss, useTutorialLight } from '../tutorial/useTutorialLight'
import { fitName } from './fitName'
import { placeCss } from './placeCss'
import { swipeCss, useArmySwipe } from './useArmySwipe'
import { useCloseArmy, useTable } from './useTable'

/** An army takes the place of the taverns, always on a vertical screen, or to see it whole: whose it is, and the way back */
export const ArmyTitle: FC = () => {
  const { t } = useTranslation()
  const { player, context, places } = useTable()
  const closeArmy = useCloseArmy()
  const play = usePlay()
  const swipe = useArmySwipe()
  const light = useTutorialLight()
  const shown = getShownPlayer(context)
  const name = usePlayerName(shown)
  const rect = places.getArmyTitle(context)
  if (!rect) return null
  const title = shown === player ? t('view.army.mine') : t('view.army', { player: name })
  return (
    <div css={[placeCss(rect), steelCss, titleCss, swipeCss, light?.opponent === shown && litCss]} {...swipe}>
      <h2 style={{ fontSize: `${fitName(title, places.isPortrait ? 28 : 44, 3)}em` }}>{title}</h2>
      {places.isPortrait && (
        <button css={compareCss} onClick={() => play(openModal(Modal.Armies), { transient: true })}>
          {t('view.armies.short')}
        </button>
      )}
      {isArmyAsked(context) && (
        <button aria-label={t('view.close')} onClick={closeArmy}>
          ×
        </button>
      )}
    </div>
  )
}

const titleCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 1.4em;

  > h2 {
    margin: 0;
    font-family: ${displayFont};
  }

  > button {
    align-self: stretch;
    width: 2em;
    border: 0;
    background: #1c2026;
    color: inherit;
    font-size: 3.2em;
    line-height: 1;
    cursor: pointer;
  }
`

const compareCss = css`
  && {
    width: auto;
    margin: 0.35em 0.6em 0.35em auto;
    padding: 0 0.7em;
    font: bold 2.35em/1 ${displayFont};
  }

  /* For a finger */
  position: relative;

  &::after {
    content: '';
    position: absolute;
    inset: -0.7em -0.2em;
  }
`
