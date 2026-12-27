import { css } from '@emotion/react'
import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { DefaultHelpDisplay, MaterialHelpDisplayProps } from '@gamepark/react-game'
import { FC } from 'react'
import { CardFace } from '../../dialog/CardFace'
import { useTable } from '../../table/useTable'
import { getCaptured } from '../captured'

/** The picture of a card in its sheet. The card a giant keeps is under him, smaller: a click opens its own sheet */
export const CardHelpDisplay: FC<MaterialHelpDisplayProps> = (props) => {
  const { rules, places } = useTable()
  const captured = getCaptured(props.itemIndex, rules)?.getItem<CardId>()?.id.front
  if (captured === undefined) return <DefaultHelpDisplay {...props} />
  return (
    <div css={[bothCss, places.isPortrait && sideBySideCss]}>
      <DefaultHelpDisplay {...props} />
      <CardFace card={captured} width={places.isPortrait ? 12 : 15} />
    </div>
  )
}

const bothCss = css`
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.4em;
`

const sideBySideCss = css`
  flex-direction: row;
  align-items: flex-end;
`
