import { MaterialHelpProps } from '@gamepark/react-game'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GiantDialog } from '../../dialog/GiantDialog'
import { moveButtonCss } from '../../theme/moveButtonCss'

/** One of your giants waits for this card: the next window asks where it goes */
export const GiantButton: FC<MaterialHelpProps> = ({ itemIndex }) => {
  const { t } = useTranslation()
  const [isOpen, setOpen] = useState(false)
  return (
    <>
      <button css={moveButtonCss} onClick={() => setOpen(true)}>
        {t('tavern.card.take')}
      </button>
      {isOpen && <GiantDialog index={itemIndex!} close={() => setOpen(false)} />}
    </>
  )
}
