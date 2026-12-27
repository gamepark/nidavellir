import { css } from '@emotion/react'
import { Coins } from '@gamepark/nidavellir/coins/Coins'
import { Coin, goldCoins } from '@gamepark/nidavellir/material/Coin'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { MaterialMove } from '@gamepark/rules-api'
import { FC, Fragment } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { countCoinChoices } from '../locator/TableLayout'
import { coinDescription } from '../material/CoinDescription'
import { useCloseView, useTable } from '../table/useTable'
import { displayFont } from '../theme/theme'
import { CardLink } from './CardLink'
import { ChoiceButton } from './ChoiceButton'
import { CoinOption, getCoinOptions, isCoinChoice } from './coinOptions'
import { smallTitleCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { PanelDialog } from './PanelDialog'
import { useDialogSize } from './useDialogSize'

/** The coins of the treasure: over the taverns when you only look at them, below the ones you can choose when you have to */
export const TreasureDialog: FC = () => {
  const { context } = useTable()
  return countCoinChoices(context) ? <CoinChoiceDialog /> : <TreasurePanel />
}

const TreasurePanel: FC = () => {
  const { t } = useTranslation()
  const { places, context } = useTable()
  const close = useCloseView()
  const rect = places.panels.getTreasure(context)
  const { perLine, size } = fitCoins(rect.width - 4, rect.height - 8.6)
  return (
    <PanelDialog rect={rect} close={close} css={panelCss}>
      <h2 css={panelTitleCss}>{t('treasure.title')}</h2>
      <Treasure perLine={perLine} size={size} />
    </PanelDialog>
  )
}

/** The title and the explanation of the cards that improve several coins, or not the usual one */
const cards: Partial<Record<RuleId, Card>> = { [RuleId.Vidofnir]: Card.Vidofnir, [RuleId.Khrad]: Card.Khrad, [RuleId.Hrungnir]: Card.Hrungnir, [RuleId.Grid]: Card.Grid }

const CoinChoiceDialog: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context } = useTable()
  const { isPortrait, width } = useDialogSize()
  const rule: RuleId = rules.game.rule!.id
  const options = getCoinOptions(useLegalMoves<MaterialMove>(isCoinChoice), context)
  const card = cards[rule]
  const isTrade = rule === RuleId.TradeCoin
  const key = isTrade ? (rules.remind(Memory.Zolkur, player) ? 'treasure.zolkur' : 'treasure.trade') : card && card !== Card.Grid ? `treasure.${card}` : 'treasure.transform'
  const hint = <Trans i18nKey={`${key}.help`} components={[<CardLink key={0} card={key === 'treasure.zolkur' ? Card.Zolkur : (card ?? Card.Grid)} />]} />
  const isWide = isTrade || options.some(({ changes }) => changes.length > 1)
  return (
    <GameDialog title={t(isTrade ? 'treasure.trade' : 'treasure.transform')} hint={hint}>
      <div css={optionsCss(isWide ? (isPortrait ? 1 : 2) : isPortrait ? 2 : Math.min(4, options.length))}>
        {options.map((option) => (
          <OptionButton key={JSON.stringify(option.move)} option={option} hasPlace={rule === RuleId.Khrad} />
        ))}
      </div>
      <h3 css={smallTitleCss}>{t('treasure.title')}</h3>
      <Treasure perLine={isPortrait ? 7 : 11} size={Math.min(isPortrait ? 6.6 : 7.6, width / (isPortrait ? 7 : 11) - 1)} />
    </GameDialog>
  )
}

const OptionButton: FC<{ option: CoinOption; hasPlace: boolean }> = ({ option: { move, changes }, hasPlace }) => {
  const { t } = useTranslation()
  const { rules } = useTable()
  return (
    <ChoiceButton move={move} css={optionCss}>
      {changes.map(({ index, given, bonus, taken }) => {
        const { type, id } = rules.material(MaterialType.Coin).getItem(index).location
        return (
          <span key={index}>
            <CoinPicture id={given[0]} size={given.length > 1 ? 6.2 : 7.6} />
            <b>+</b>
            {given.length > 1 ? <CoinPicture id={given[1]} size={6.2} /> : <b>{bonus}</b>}
            {given.length > 1 && <b>=</b>}
            <CoinPicture id={taken} size={8.4} />
            {hasPlace && <small>{type === LocationType.Hand ? t('coin.place.hand') : id > 3 ? t('pouch.name') : t(`tavern.${id}`)}</small>}
          </span>
        )
      })}
    </ChoiceButton>
  )
}

/** One pile per value, with what is left of it */
const Treasure: FC<{ perLine: number; size: number }> = ({ perLine, size }) => {
  const { rules } = useTable()
  const treasure = rules.material(MaterialType.Coin).location(LocationType.Treasure)
  return (
    <div css={treasureCss(perLine)}>
      {goldCoins.map((id) => {
        const count = treasure.id(id).length
        return (
          <span key={id} css={[pileCss, !count && emptyCss]} style={{ width: `${size}em`, height: `${size}em` }}>
            {Array.from({ length: Math.max(1, count) }, (_, index) => (
              <Fragment key={index}>
                <img src={coinDescription.images[id]} alt={index ? '' : `${Coins[id].value}`} style={{ left: `${(index * size) / 10}em` }} />
              </Fragment>
            ))}
          </span>
        )
      })}
    </div>
  )
}



const fitCoins = (width: number, height: number) => {
  const sizes = [6, 7, 8, 9, 10, 11, 21].map((perLine) => ({ perLine, size: Math.min(width / perLine - 1.1, height / Math.ceil(goldCoins.length / perLine) - 0.8) }))
  return sizes.reduce((best, fit) => (fit.size > best.size ? fit : best))
}

export const CoinPicture: FC<{ id: Coin; size: number }> = ({ id, size }) => <img src={coinDescription.images[id]} alt={`${Coins[id].value}`} css={coinCss} style={{ width: `${size}em`, height: `${size}em` }} />

const panelCss = css`
  display: grid;
  align-content: center;
  padding: 1.2em 2em;
`

const panelTitleCss = css`
  margin: 0 0 0.4em;
  font: bold 3.4em/1 ${displayFont};
`

const optionsCss = (perLine: number) => css`
  display: grid;
  grid-template-columns: repeat(${perLine}, 1fr);
  gap: 1.6em;
`

const optionCss = css`
  && {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2em;
    min-width: 0;
    padding: 1.1em 2em;

    @media (orientation: portrait) {
      gap: 1.2em;
      padding: 1.1em 0.4em;
    }
    border: 0;
    border-radius: 0.5em;
    background: #0007;
    outline: 0.3em solid #e2a92b;
    color: inherit;
    font-size: 1em;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      background: #e2a92b40;
      color: inherit;
    }
  }

  > span {
    display: flex;
    align-items: center;
    gap: 0.6em;
  }

  > span + span {
    padding-left: 2em;
    border-left: 0.15em solid #fff4;

    @media (orientation: portrait) {
      padding-left: 1.2em;
    }
  }

  b {
    font: bold 2.9em/1 ${displayFont};
  }

  small {
    font: bold 2.2em/1 ${displayFont};
  }
`

const coinCss = css`
  flex: none;
  border-radius: 50%;
  box-shadow: 0 0.3em 0.6em #0009;
`

const treasureCss = (perLine: number) => css`
  display: grid;
  grid-template-columns: repeat(${perLine}, auto);
  gap: 0.8em 1.1em;
  justify-content: center;
`

const pileCss = css`
  position: relative;

  > img {
    position: absolute;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    box-shadow: 0 0.2em 0.5em #0009;
  }
`

const emptyCss = css`
  opacity: 0.25;
  filter: grayscale(1);
`
