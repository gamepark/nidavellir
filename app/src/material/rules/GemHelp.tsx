import { Gem } from '@gamepark/nidavellir/material/Gem'
import { MaterialHelpProps } from '@gamepark/react-game'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { FullRule, HelpTitle } from './HelpParts'

export const GemHelp: FC<MaterialHelpProps> = ({ item }) => {
  const { t } = useTranslation()
  const isSpecial = item.id === Gem.Gem6
  return (
    <>
      <HelpTitle>{t('rule.gem', { value: item.id })}</HelpTitle>
      <p>{t(isSpecial ? 'help.gem.special' : 'help.gem')}</p>
      <FullRule>
        {isSpecial && <p>{t('rule.gem.crown-jeweler')}</p>}
        <p>
          <Trans i18nKey="rule.gem.description" values={{ value: item.id }}>
            <strong />
          </Trans>
        </p>
      </FullRule>
    </>
  )
}
