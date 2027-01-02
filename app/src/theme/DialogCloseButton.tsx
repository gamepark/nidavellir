import { css } from '@emotion/react'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { colors } from './style'

export const Cross: FC = () => (
  <svg viewBox="0 0 20 20" aria-hidden>
    <path d="M4 4 16 16M16 4 4 16" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" />
  </svg>
)

/** The cross that closes a dialog: well inside, away from the chipped edges */
export const DialogCloseButton: FC<{ onClick: () => void; isOnTable?: boolean }> = ({ onClick, isOnTable }) => {
  const { t } = useTranslation()
  return (
    <button css={[crossCss, placeCss, !isOnTable && inDialogCss]} aria-label={t('view.close')} onClick={onClick}>
      <Cross />
    </button>
  )
}

export const crossCss = css`
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #0d1118b3;
  color: ${colors.text};
  cursor: pointer;

  &:hover {
    background: #0d1118;
  }

  /* For a finger */
  &::after {
    content: '';
    position: absolute;
    inset: -14%;
  }

  > svg {
    width: 55%;
    height: 55%;
  }
`

const placeCss = css`
  position: absolute;
  z-index: 100;
  top: 1em;
  right: 1em;
  width: max(5em, 34px);
  height: max(5em, 34px);
`

/** The dialogs of the framework have their own sizes of text: the cross is the same in all of them */
const inDialogCss = css`
  top: min(1dvh, 1.8dvw);
  right: min(1dvh, 1.8dvw);
  width: max(min(5dvh, 9dvw), 34px);
  height: max(min(5dvh, 9dvw), 34px);
`
