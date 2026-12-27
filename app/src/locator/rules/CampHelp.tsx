import { LocationHelpProps } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import campSign from '../../images/tavern/camp.png'
import { FullRule, HelpTitle } from '../../material/rules/HelpParts'

export const CampHelp: FC<LocationHelpProps> = () => {
  const { t } = useTranslation()
  return (
    <>
      <HelpTitle picture={campSign}>{t('camp.name')}</HelpTitle>
      <p>{t('help.camp')}</p>
      <FullRule>
        <p>{t('rule.camp')}</p>
      </FullRule>
    </>
  )
}
