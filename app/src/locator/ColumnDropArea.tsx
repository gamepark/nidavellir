import { css } from '@emotion/react'
import { SimpleDropArea } from '@gamepark/react-game'
import { ComponentProps, forwardRef } from 'react'
import { getColumnOf, useDropBands, useIsDraggedAway } from '../table/useDropBands'
import { useTable } from '../table/useTable'
import { center, getColumnRect } from './TableLayout'

type ColumnDropAreaProps = Omit<ComponentProps<typeof SimpleDropArea>, 'ref'>

/** A column of the army, which grows to its band once the card you drag is away from its place (see useDropBands) */
export const ColumnDropArea = forwardRef<HTMLDivElement, ColumnDropAreaProps>((props, ref) => {
  const { context } = useTable()
  const type = getColumnOf(props.location)
  const band = useDropBands().find((band) => band.type === type)?.rect
  const isAway = useIsDraggedAway()
  if (!band || !isAway) return <SimpleDropArea ref={ref} {...props} />
  const from = center(getColumnRect(type, context))
  const to = center(band)
  return <SimpleDropArea ref={ref} {...props} css={bandCss(band.width, band.height, to.x - from.x, to.y - from.y)} />
})
ColumnDropArea.displayName = 'ColumnDropArea'

const bandCss = (width: number, height: number, x: number, y: number) => css`
  width: ${width}em;
  height: ${height}em;
  translate: ${x}em ${y}em;

  /* ArmyDropBands draws it: nothing must cover the army */
  && {
    background: none;
  }

  &&::after,
  &&::before {
    display: none;
  }
`
