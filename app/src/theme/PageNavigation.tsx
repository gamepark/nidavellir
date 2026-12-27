import { css } from '@emotion/react'
import { DialogTheme } from '@gamepark/react-game'
import { ComponentType, FC } from 'react'
import { useTranslation } from 'react-i18next'
import { colors, displayFont, steelCss } from './style'

type PageNavigationProps = NonNullable<DialogTheme['navigation']> extends ComponentType<infer Props> ? Props : never

/** Up to here, one dot per page. Beyond, their number */
const maxDots = 6

/** Under a help dialog: the previous and the next page. What is in the middle always has the room it needs */
export const PageNavigation: FC<PageNavigationProps> = ({ onPrevious, onNext, currentIndex, total }) => {
  const { t } = useTranslation('common')
  return (
    <nav css={barCss}>
      <button css={buttonCss} onClick={onPrevious} disabled={!onPrevious} aria-label={t('Previous')}>
        <i>‹</i>
        <span>{t('Previous')}</span>
      </button>
      {total > maxDots ? (
        <b css={countCss}>
          {currentIndex + 1} / {total}
        </b>
      ) : (
        <span css={dotsCss} role="img" aria-label={`${currentIndex + 1} / ${total}`}>
          {Array.from({ length: total }, (_, index) => (
            <span key={index} css={[dotCss, index === currentIndex && currentDotCss]} />
          ))}
        </span>
      )}
      <button css={[buttonCss, nextCss]} onClick={onNext} disabled={!onNext} aria-label={t('Next')}>
        <span>{t('Next')}</span>
        <i>›</i>
      </button>
    </nav>
  )
}

/** Thin: the framework leaves it about 4% of the height of the screen under the picture */
const barCss = css`
  container-type: inline-size;
  flex-shrink: 0;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 0.6em;
  padding: 0.2em 0.8em;
  border-top: 1px solid #ffffff26;
  background: #0b0e1580;
  font-size: 2.2em;
`

const buttonCss = css`
  ${steelCss};
  justify-self: start;
  display: flex;
  align-items: center;
  gap: 0.4em;
  min-height: 1.6em;
  padding: 0.1em 0.7em;
  border: 0;
  font: bold 1.15em/1 ${displayFont};
  white-space: nowrap;
  cursor: pointer;

  > i {
    font: bold 1.4em/0.6 sans-serif;
  }

  &:hover:not(:disabled) {
    background: linear-gradient(#3d4650, #242a31);
  }

  &:disabled {
    opacity: 0.25;
    cursor: default;
  }

  /* Large enough for a finger, even on a phone held sideways */
  @media (pointer: coarse) {
    min-width: 44px;
    min-height: 38px;
    justify-content: center;
  }

  /* The words of some languages do not fit in a narrow dialog: the arrows are enough */
  @container (max-width: 15em) {
    > span {
      display: none;
    }
  }
`

const nextCss = css`
  justify-self: end;
`

const countCss = css`
  font: bold 1.15em ${displayFont};
  font-variant-numeric: tabular-nums;
`

const dotsCss = css`
  display: flex;
  gap: 0.35em;
`

const dotCss = css`
  width: 0.4em;
  height: 0.4em;
  border-radius: 0.2em;
  background: ${colors.gold};
  opacity: 0.45;
`

const currentDotCss = css`
  width: 1em;
  opacity: 1;
`
