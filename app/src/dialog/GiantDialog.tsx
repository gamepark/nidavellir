import { css } from '@emotion/react'
import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { useLegalMoves } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { getGiantCard } from '../locator/TableLayout'
import { useCardTexts } from '../material/useCardTexts'
import { useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { CardLink } from './CardLink'
import { ChoiceButton } from './ChoiceButton'
import { goldButtonCss, textCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { useDialogSize } from './useDialogSize'

/** A dwarf for the army, or for the giant who was waiting for it: both outcomes side by side */
export const GiantDialog: FC = () => {
  const { t } = useTranslation()
  const { rules, context } = useTable()
  const { getName } = useCardTexts()
  const { isPortrait, width, height, text } = useDialogSize()
  const index = getGiantCard(context)
  const moves = useLegalMoves<MoveItem>((move) => isMoveItemType(MaterialType.Card)(move) && move.itemIndex === index)
  const army = moves.find((move) => move.location.type === LocationType.Army)
  const captured = moves.find((move) => move.location.type === LocationType.Captured)
  if (index === undefined || !army || !captured) return null
  const cards = rules.material(MaterialType.Card)
  const card = cards.getItem<CardId>(index).id.front!
  const giant = cards.getItem<CardId>(captured.location.parent!).id.front!
  const type = army.location.id
  const size = Math.min(isPortrait ? 16 : 22, (height - 52 * text) / 1.7, width / 2 - 4)
  const link = [<CardLink key={0} card={giant} />, <strong key={1} />]
  return (
    <GameDialog title={t(`giant.title.${type}`)} hint={<Trans i18nKey={`giant.hint.${type}`} components={link} />}>
      <div css={sidesCss}>
        <section>
          <div style={{ height: `${size * 1.76}em` }}>
            <CardFace card={card} width={size} />
          </div>
          <p css={textCss}>
            <Trans i18nKey={`giant.army.${type}`} components={link} />
          </p>
          <ChoiceButton move={army} css={goldButtonCss}>
            {t('giant.army')}
          </ChoiceButton>
        </section>
        <section>
          <div style={{ height: `${size * 1.76}em` }}>
            <CardFace card={card} width={size} />
            <CardFace card={giant} width={size} css={giantCss(size)} />
          </div>
          <p css={textCss}>
            <Trans i18nKey={`giant.bonus.${giant}`} components={link} />
          </p>
          <ChoiceButton move={captured} css={goldButtonCss}>
            {t('giant.under', { giant: getName(giant) })}
          </ChoiceButton>
        </section>
      </div>
    </GameDialog>
  )
}

const sidesCss = css`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 3em;

  > section {
    display: grid;
    grid-template-rows: auto 1fr auto;
    justify-items: center;
    gap: 1.6em;
    max-width: 48em;
    text-align: center;
  }
`

/** The points of the dwarf stay in sight above the giant */
const giantCss = (size: number) => css`
  && {
    margin-top: ${size * (0.26 - 8 / 5.4)}em;
  }
`
