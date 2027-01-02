import { css } from '@emotion/react'
import { Card, CardId } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { useLegalMoves } from '@gamepark/react-game'
import { CustomMove, isCustomMoveType } from '@gamepark/rules-api'
import { FC, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { fitCards } from '../locator/fitCards'
import { useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { CardLink } from './CardLink'
import { CardSummary } from './CardSummary'
import { ChoiceButton } from './ChoiceButton'
import { actionsCss, cardsCss, goldButtonCss, plainButtonCss, smallTitleCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { useDialogSize } from './useDialogSize'

/** Odin takes a neutral hero back, and gives another one */
export const OdinDialog: FC = () => {
  const { t } = useTranslation()
  const { rules } = useTable()
  const { isPortrait, width, height, text } = useDialogSize()
  const moves = useLegalMoves<CustomMove>(isCustomMoveType(CustomMoveType.SwapHeroes))
  const pass = useLegalMoves<CustomMove>(isCustomMoveType(CustomMoveType.Pass))[0]
  const given = [...new Set(moves.map((move) => move.data[0] as number))]
  const taken = [...new Set(moves.map((move) => move.data[1] as number))]
  const [chosenGiven, setGiven] = useState<number>()
  const [chosenTaken, setTaken] = useState<number>()
  const getFront = (index: number) => rules.material(MaterialType.Card).getItem<CardId>(index).id.front!
  if (!moves.length) return null
  // With a single hero to give back, there is nothing to choose on this side
  const giving = given.length === 1 ? given[0] : chosenGiven
  const move = moves.find(({ data }) => data[0] === giving && data[1] === chosenTaken)
  const left = isPortrait ? width : 30
  const givenSize = fitCards(given.length, left, isPortrait ? 20 : height - 44 * text, isPortrait ? 13 : 20)
  const takenSize = fitCards(taken.length, isPortrait ? width : width - left - 6, isPortrait ? height - 78 * text : height - 44 * text, 18)
  return (
    <GameDialog title={t('odin.title')} hint={<Trans i18nKey="odin.help" components={[<CardLink key={0} card={Card.Odin} />]} />}>
      <div css={isPortrait ? portraitCss : landscapeCss}>
        <section style={isPortrait ? undefined : { width: `${left}em` }}>
          <h3 css={smallTitleCss}>{t('odin.given')}</h3>
          <div css={cardsCss()}>
            {given.map((index) => (
              <CardFace key={index} card={getFront(index)} width={givenSize.width} isPlayable isSelected={index === giving} onClick={() => setGiven(index)} />
            ))}
          </div>
        </section>
        <section>
          <h3 css={smallTitleCss}>{t('odin.taken')}</h3>
          <div css={cardsCss()}>
            {taken.map((index) => (
              <CardFace key={index} card={getFront(index)} width={takenSize.width} isPlayable isSelected={index === chosenTaken} onClick={() => setTaken(index)} />
            ))}
          </div>
        </section>
      </div>
      <CardSummary card={chosenTaken === undefined ? undefined : getFront(chosenTaken)}>{t('cards.touch')}</CardSummary>
      <div css={actionsCss}>
        {move ? (
          <ChoiceButton move={move} css={goldButtonCss}>
            {t('odin.swap')}
          </ChoiceButton>
        ) : (
          <button css={goldButtonCss} disabled>
            {t('odin.swap')}
          </button>
        )}
        {pass && (
          <ChoiceButton move={pass} css={plainButtonCss}>
            {t('odin.keep')}
          </ChoiceButton>
        )}
      </div>
    </GameDialog>
  )
}

const landscapeCss = css`
  display: flex;
  gap: 6em;

  > section {
    display: grid;
    align-content: start;
    gap: 1.4em;
  }

  > section:last-of-type {
    flex: 1;
  }
`

const portraitCss = css`
  display: grid;
  gap: 1.6em;

  > section {
    display: grid;
    gap: 1em;
  }
`
