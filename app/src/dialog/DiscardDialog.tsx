import { css } from '@emotion/react'
import { CardId, Cards, isRoyalOffering } from '@gamepark/nidavellir/cards/Cards'
import { DwarfDescription, dwarfTypes, getTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import Images from '../images/Images'
import { cardRatio } from '../locator/TableLayout'
import { armyClasses } from '../score/armyClasses'
import { useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { CardLink } from './CardLink'
import { CardSummary } from './CardSummary'
import { actionsCss, goldButtonCss, textCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { MoveButtons } from './MoveButtons'
import { getOnlyMove } from './onlyMove'
import { getDiscardSource } from './sources'
import { useDialogSize } from './useDialogSize'

const columns = [...dwarfTypes, DwarfType.Neutral]

/** Everything that was discarded, by class: to look at, or to take a card back */
export const DiscardDialog: FC<{ close?: () => void }> = ({ close }) => {
  const { t } = useTranslation()
  const { rules, player, context } = useTable()
  const { width, height, text, isPortrait } = useDialogSize()
  const [selected, setSelected] = useState<number>()
  const isMyChoice = rules.game.rule?.id === RuleId.PickDiscard && rules.getActivePlayer() === player
  const moves = useLegalMoves<MoveItem>((move) => isMyChoice && isMoveItemType(MaterialType.Card)(move))
  const discard = rules.material(MaterialType.Card).location(LocationType.Discard)
  const getColumn = (type: DwarfType) =>
    discard
      .id(({ front }: CardId) => (isRoyalOffering(front!) ? DwarfType.Neutral : (getTypes(Cards[front!] as DwarfDescription)[0] ?? DwarfType.Neutral)) === type)
      .sort((card) => (card.id as CardId).front!)
  const longest = Math.max(1, ...columns.map((type) => getColumn(type).length))
  const cardWidth = Math.min(16, (width - 5) / 6 - 1)
  const room = height - (isPortrait ? 44 : 38) * text - cardWidth * cardRatio
  // The points are printed at the top of the cards
  const step = Math.max(cardWidth * 0.3, Math.min(cardWidth * 0.62, room / Math.max(1, longest - 1)))
  const source = getDiscardSource(context)
  if (!discard.length) return <GameDialog title={t('discard.title')} close={close}><p css={textCss}>{t('discard.empty')}</p></GameDialog>
  return (
    <GameDialog
      title={t(isMyChoice ? 'discard.choose' : 'discard.title')}
      hint={isMyChoice && (source === undefined ? t('discard.help') : <Trans i18nKey={`discard.source.${source}`} components={[<CardLink key={0} card={source} />]} />)}
      close={close}
    >
      <div css={columnsCss}>
        {columns.map((type) => (
          <div key={type} css={columnCss(type === DwarfType.Neutral ? '#8a6a2a' : armyClasses[type].color)} style={{ width: `${cardWidth + 1}em` }}>
            <div>
              <img src={type === DwarfType.Neutral ? Images.RoyalOfferingIcon : armyClasses[type].icon} alt={type === DwarfType.Neutral ? t('royal-offering.name') : t(`class.${type}`)} css={type !== DwarfType.Neutral && whiteCss} />
            </div>
            {getColumn(type).entries.map(([index, item], position) => {
              const isPlayable = moves.some((move) => move.itemIndex === index)
              return (
                <CardFace
                  key={index}
                  card={(item.id as CardId).front!}
                  width={cardWidth}
                  isPlayable={isPlayable}
                  isSelected={isPlayable && selected === index}
                  move={getOnlyMove(moves, index)}
                  onClick={isPlayable ? () => setSelected(index) : undefined}
                  css={position > 0 && css`&& { margin-top: ${step - cardWidth * cardRatio}em; }`}
                />
              )
            })}
          </div>
        ))}
      </div>
      {isMyChoice && (
        <>
          <CardSummary card={selected === undefined ? undefined : discard.getItem<CardId>(selected).id.front}>{t('cards.touch')}</CardSummary>
          {selected !== undefined ? (
            <MoveButtons moves={moves.filter((move) => move.itemIndex === selected)} label={t('card.take')} />
          ) : (
            <div css={actionsCss}>
              <button css={goldButtonCss} disabled>
                {t('cards.missing', { count: 1 })}
              </button>
            </div>
          )}
        </>
      )}
    </GameDialog>
  )
}

const columnsCss = css`
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 1em;
`

const columnCss = (color: string) => css`
  display: grid;
  justify-items: center;
  padding-bottom: 0.5em;
  background: ${color}99;

  > div {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 4em;
    margin-bottom: 0.5em;
    background: ${color};

    > img {
      height: 3em;
    }
  }
`

const whiteCss = css`
  filter: brightness(0) invert(1);
`
