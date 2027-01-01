import { css, keyframes } from '@emotion/react'
import { FC } from 'react'
import { colors } from '../theme/theme'
import { useGain } from './useGain'

/** « +3 » beside the points that have just grown, for a short time: over the avatar on a narrow panel, never over the name. What is lost is told in the history */
export const GainBubble: FC<{ value: number; narrow?: boolean }> = ({ value, narrow }) => {
  const { gain, id } = useGain(value)
  if (gain <= 0) return null
  return (
    <span key={id} css={[bubbleCss, narrow ? beforeCss : afterCss]} aria-hidden>
      +{gain}
    </span>
  )
}

const rise = keyframes`
  0% { opacity: 0; translate: 0 0.5em; }
  12%, 80% { opacity: 1; translate: 0 0; }
  100% { opacity: 0; translate: 0 -0.4em; }
`

const fade = keyframes`
  0%, 90% { opacity: 1; }
  100% { opacity: 0; }
`

const bubbleCss = css`
  position: absolute;
  top: 0;
  z-index: 1;
  padding: 0.1em 0.35em;
  border-radius: 0.2em;
  background: ${colors.gold};
  box-shadow: 0 0.1em 0.3em ${colors.shadow};
  color: ${colors.ink};
  font-size: 0.8em;
  pointer-events: none;
  animation: ${rise} 2.2s ease-out forwards;

  @media (prefers-reduced-motion: reduce) {
    animation-name: ${fade};
  }
`

const afterCss = css`
  left: calc(100% + 0.3em);
`

const beforeCss = css`
  right: calc(100% + 0.3em);
`
