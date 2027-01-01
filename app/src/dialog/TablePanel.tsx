import { css } from '@emotion/react'
import { FC, PropsWithChildren } from 'react'
import { Rect } from '../locator/TableLayout'
import { placeCss } from '../table/placeCss'
import { useTable } from '../table/useTable'
import { DialogCloseButton } from '../theme/DialogCloseButton'
import { panelCss, panelTextCss } from './panelCss'

type TablePanelProps = {
  /** In the coordinates of the table */
  rect: Rect
  close: () => void
  className?: string
}

/** The same panel as {@link PanelDialog}, but it belongs to the table: the cards of the game lie on it (see Spread), and are played from there */
export const TablePanel: FC<PropsWithChildren<TablePanelProps>> = ({ rect, close, className, children }) => {
  const { places } = useTable()
  return (
    <div css={[placeCss(rect), panelCss, overTableCss, places.isPortrait && panelTextCss]} className={className}>
      <DialogCloseButton onClick={close} isOnTable />
      {children}
    </div>
  )
}

/** In front of the taverns and their buttons */
const overTableCss = css`
  box-sizing: border-box;
  transform: translateZ(6em);
`
