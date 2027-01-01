import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { FC, PropsWithChildren } from 'react'
import { useTranslation } from 'react-i18next'
import { armyClasses } from '../../score/armyClasses'
import { colors, displayFont } from '../../theme/theme'

/** The title of a help dialog, with the color of its class or a picture when it has one */
export const HelpTitle: FC<PropsWithChildren<{ type?: DwarfType; picture?: string; subtitle?: string }>> = ({ type, picture, subtitle, children }) => (
  <h2 css={titleCss}>
    {type !== undefined && (
      <span css={chipCss} style={{ background: armyClasses[type].color }}>
        <img src={armyClasses[type].icon} alt="" css={type !== DwarfType.Neutral && whiteCss} />
      </span>
    )}
    {!!picture && <img src={picture} alt="" css={pictureCss} />}
    <span>
      {children}
      {!!subtitle && <small> {subtitle}</small>}
    </span>
  </h2>
)

/** The complete rule, folded: what comes before it is enough to play */
export const FullRule: FC<PropsWithChildren<{ title?: string }>> = ({ title, children }) => {
  const { t } = useTranslation()
  return (
    <details css={ruleCss}>
      <summary>{title ?? t('help.rule')}</summary>
      {children}
    </details>
  )
}

/** A panel of figures */
export const panelCss = css`
  margin: 0.8em 0;
  padding: 0.5em 0.8em;
  background: #0b0e1599;
`

const pictureCss = css`
  height: 3em;
`

const titleCss = css`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.4em;
  padding-top: 0.1em;
  font-family: ${displayFont};

  small {
    font-size: 0.75em;
    font-weight: normal;
    opacity: 0.8;
  }
`

const chipCss = css`
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.4em;
  height: 1.4em;
  border-radius: 0.2em;

  > img {
    height: 1em;
  }
`

const whiteCss = css`
  filter: brightness(0) invert(1);
`

const ruleCss = css`
  margin: 0.8em 0;
  border-top: 1px solid #ffffff26;

  > summary {
    padding: 0.6em 0;
    color: ${colors.gold};
    cursor: pointer;

    /* For a finger */
    @media (orientation: portrait) {
      padding-block: max(0.6em, 13px);
    }
  }

  > p {
    margin: 0 0 0.8em;
    font-size: 0.85em;
    white-space: break-spaces;
  }

  & + & {
    margin-top: -0.8em;
  }
`
