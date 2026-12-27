import { MaterialHelpProps } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from '../../locator/TableLayout'
import { useChangeView } from '../../table/useTable'
import { moveButtonCss } from '../../theme/moveButtonCss'

/** One of your giants waits for this card: the next window asks where it goes */
export const GiantButton: FC<MaterialHelpProps> = ({ itemIndex, closeDialog }) => {
  const { t } = useTranslation()
  const changeView = useChangeView()
  const open = () => {
    closeDialog()
    changeView(View.Giant + itemIndex!)
  }
  return (
    <button css={moveButtonCss} onClick={open}>
      {t('tavern.card.take')}
    </button>
  )
}
