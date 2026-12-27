import { css } from '@emotion/react'
import { FC, HTMLAttributes, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { getMe, getNeededView, Rect, stageDepth, View } from '../../locator/TableLayout'
import { Cross, crossCss } from '../../theme/DialogCloseButton'
import { colors, displayFont, slateCss } from '../../theme/theme'
import { placeCss } from '../placeCss'
import { useChangeView, useTable } from '../useTable'

/** What the game asks for would open again by itself: it gives way to your army. The rest gives way to the table */
export const useCloseStage = () => {
  const { context } = useTable()
  const changeView = useChangeView()
  return () => changeView(getNeededView(context) === undefined ? getMe(context) : View.MyArmy)
}

export const CloseButton: FC<{ rect: Rect }> = ({ rect }) => {
  const { t } = useTranslation()
  const { places } = useTable()
  const close = useCloseStage()
  const size = places.isPortrait ? 5.6 : 5
  return (
    <button css={[placeCss({ x: rect.x + rect.width - size - 1, y: rect.y + 1, width: size, height: size }), textDepthCss, crossCss]} aria-label={t('view.close')} onClick={close}>
      <Cross />
    </button>
  )
}

type SlabProps = { rect: Rect; isGold?: boolean; children?: ReactNode } & HTMLAttributes<HTMLDivElement>

/** A slab of stone in front of the table, with chipped edges */
export const Slab: FC<SlabProps> = ({ rect, isGold, children, ...props }) => (
  <>
    <div css={[placeCss(grow(rect, isGold ? 0.5 : 0.25)), depthCss, chippedCss, isGold ? goldEdgeCss : edgeCss]} />
    <div css={[placeCss(rect), depthCss, chippedCss, slateCss]} {...props}>
      {children}
    </div>
  </>
)

const grow = ({ x, y, width, height }: Rect, border: number): Rect => ({ x: x - border, y: y - border, width: width + 2 * border, height: height + 2 * border })

export const depthCss = css`
  transform: translateZ(${stageDepth}em);
`

export const textDepthCss = css`
  transform: translateZ(${stageDepth + 1}em);
`

export const titleCss = css`
  margin: 0;
  font: bold 4.6em/1 ${displayFont};
  color: ${colors.text};
`

export const portraitTitleCss = css`
  font-size: 3.6em;
`

const chippedCss = css`
  clip-path: polygon(0 0.8em, 1em 0, 38% 0, 38.6% 0.4em, 41% 0, calc(100% - 1.7em) 0, 100% 1.2em, 100% 62%, calc(100% - 0.5em) 65%, 100% 69%, 100% calc(100% - 0.7em), calc(100% - 0.8em) 100%, 24% 100%, 23.2% calc(100% - 0.5em), 21% 100%, 1.6em 100%, 0 calc(100% - 1.4em), 0 44%, 0.4em 42%, 0 39%);
`

const edgeCss = css`
  background: #0c0e11;
  opacity: 0.8;
`

const goldEdgeCss = css`
  background: linear-gradient(#ffdc7c, #d3951a);
`
