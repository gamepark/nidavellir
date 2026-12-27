import { css } from '@emotion/react'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { crossCss } from './DialogCloseButton'

/** Back to the previous page of a dialog, opposite the cross */
export const DialogBackButton: FC<{ onClick: () => void }> = ({ onClick }) => {
  const { t } = useTranslation('common')
  return (
    <button css={[crossCss, placeCss]} aria-label={t('Back')} onClick={onClick}>
      <svg viewBox="0 0 20 20" aria-hidden>
        <path d="M16 10H4.5M9.5 4.5 4 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

const placeCss = css`
  position: absolute;
  z-index: 100;
  top: 1em;
  left: 1em;
  width: max(5em, 34px);
  height: max(5em, 34px);
`
