import { css } from '@emotion/react'
import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { Camp } from '@gamepark/nidavellir/rules/helpers/Camp'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves, usePlayerName } from '@gamepark/react-game'
import { CustomMove, isCustomMoveType, isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import mercenaryIcon from '../images/icons/mercenary-icon.png'
import { cardRatio } from '../locator/TableLayout'
import { useCloseView, useTable } from '../table/useTable'
import { colors, displayFont } from '../theme/theme'
import { CardFace } from './CardFace'
import { ChoiceButton } from './ChoiceButton'
import { actionsCss, goldButtonCss, plainButtonCss, textCss, titleCss } from './dialogCss'
import { useDialogSize } from './useDialogSize'
import { ClassButton } from './MoveButtons'
import { PanelDialog } from './PanelDialog'

/** At the end of an age, each mercenary joins one of its two classes */
export const EnrollmentPanel: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const close = useCloseView()
  const { isPortrait } = places
  const rect = places.panels.getOverTaverns(context)
  const moves = useLegalMoves<MoveItem>(isMoveItemType(MaterialType.Card))
  const isFirst = useLegalMoves<CustomMove>(isCustomMoveType(CustomMoveType.EnrollFirst))[0]
  const isLast = useLegalMoves<CustomMove>(isCustomMoveType(CustomMoveType.Pass))[0]
  const isOrder = rules.game.rule?.id === RuleId.EnrollmentOrder
  const mercenaries = new Camp(rules.game).getMercenaries(player!)
  const players = rules.remind<PlayerId[] | undefined>(Memory.Enrollment) ?? []
  const count = mercenaries.length
  // On a vertical screen, one line per mercenary, with its two classes at its side
  const isList = isPortrait && !isOrder
  const perLine = isList ? 1 : Math.min(count, isPortrait ? 4 : 6)
  const lines = Math.max(1, Math.ceil(count / perLine))
  const { text } = useDialogSize()
  const buttons = isOrder || isList ? 0 : 7.4 * text
  const room = rect.height - (isPortrait ? 15 : 15 * text) - (isOrder ? 8 * text : 0)
  const width = Math.min(isPortrait ? 13 : 20, isList ? 13 : (rect.width - 4) / perLine - (isOrder ? 1.4 : 3), (room / lines - buttons - 1.4) / cardRatio)
  return (
    <PanelDialog rect={rect} close={close} css={[panelCss, isPortrait && portraitCss]}>
      <header css={headerCss}>
        <h2 css={titleCss}>{t(isOrder ? 'enrollment.order' : 'enrollment.title')}</h2>
        <p css={textCss}>{t(isOrder ? 'enrollment.order.help' : 'enrollment.help')}</p>
      </header>
      <div css={[mercenariesCss, isList && listCss]}>
        {mercenaries.entries.map(([index, item]) => (
          <div key={index}>
            <CardFace card={(item.id as CardId).front!} width={width} />
            {!isOrder && (
              <div css={choiceCss}>
                {moves.filter((move) => move.itemIndex === index).map((move) => (
                  <ClassButton key={move.location.id} type={move.location.id} move={move} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      {isFirst && isLast && (
        <div css={actionsCss}>
          <ChoiceButton move={isFirst} css={goldButtonCss}>{t('enrollment.first')}</ChoiceButton>
          <ChoiceButton move={isLast} css={plainButtonCss}>{t('enrollment.last')}</ChoiceButton>
        </div>
      )}
      {players.length > 1 && (
        <ol css={orderCss}>
          {players.map((id) => (
            <Enroller key={id} player={id} count={new Camp(rules.game).getMercenaries(id).length} isActive={!isOrder && id === players[0]} />
          ))}
        </ol>
      )}
    </PanelDialog>
  )
}

const Enroller: FC<{ player: PlayerId; count: number; isActive: boolean }> = ({ player, count, isActive }) => (
  <li css={isActive && activeCss}>
    {usePlayerName(player)} {count}
    <img src={mercenaryIcon} alt="" />
  </li>
)

const panelCss = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
  gap: 1em;
  padding: 1.4em 7em;
`

const portraitCss = css`
  padding: 1.4em 1em;
`

const headerCss = css`
  align-self: stretch;
  display: grid;
  gap: 0.6em;
  padding-right: max(4em, 34px);
`

const mercenariesCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.4em 2.4em;

  > div {
    display: grid;
    justify-items: center;
    gap: 1.2em;
  }
`

const listCss = css`
  flex-direction: column;
  gap: 1.2em;

  > div {
    grid-auto-flow: column;
    align-items: center;
    gap: 1.6em;
  }
`

const choiceCss = css`
  display: flex;
  gap: 1em;
`

const orderCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.2em 1.2em;
  margin: 0;
  padding: 0;
  font: bold max(2.3em, 12px) / 1.1 ${displayFont};
  list-style: none;

  img {
    height: 1.1em;
    margin-left: 0.25em;
    vertical-align: -0.2em;
  }

  li + li::before {
    content: '›';
    margin-right: 1em;
  }
`

const activeCss = css`
  color: ${colors.gold};
`
