import { css } from '@emotion/react'
import { Coin } from '@gamepark/nidavellir/material/Coin'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { ExchangeCoin } from '@gamepark/nidavellir/rules/helpers/ExchangeCoin'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { isCustomMoveType, isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { orderBy } from 'es-toolkit'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { countCoinChoices, isChoosingCoin } from '../../locator/TableLayout'
import { coinDescription } from '../../material/CoinDescription'
import { displayFont } from '../../theme/theme'
import { placeCss } from '../placeCss'
import { useTable } from '../useTable'
import { ChoiceButton } from './ChoiceButton'
import { CloseButton, portraitTitleCss, Slab, textDepthCss, titleCss } from './Slab'

/** The coins of the treasure: beside the table when you only look at them, below the ones you can choose when you have to */
export const TreasureStage: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const { isPortrait } = places
  const count = countCoinChoices(context)
  const { slab, choices, title, isBeside } = places.stage.getTreasure(count, context)
  const isTrade = rules.game.rule?.id === RuleId.TradeCoin
  const moves = useLegalMoves<MaterialMove>((move) => isChoosingCoin(context) && (isMoveItemType(MaterialType.Coin)(move) || isCustomMoveType(CustomMoveType.TradeCoins)(move)))
  const bonus: number | undefined = isTrade ? undefined : rules.remind(Memory.TransformBonus)
  const coins = rules.material(MaterialType.Coin)
  const options = orderBy(
    moves.map((move) => {
      const indexes: number[] = isMoveItemType(MaterialType.Coin)(move) ? [move.itemIndex] : isCustomMoveType(CustomMoveType.TradeCoins)(move) ? move.data : []
      const given = indexes.map((index) => coins.getItem<Coin>(index).id).sort((a, b) => a - b)
      return { move, given, taken: new ExchangeCoin(rules.game, coins.index(indexes), bonus).treasureCoin.getItem<Coin>()!.id }
    }),
    [({ taken }) => taken, ({ given }) => given[0]],
    ['asc', 'asc']
  )
  const pad = isPortrait ? 1.6 : 3.3
  const top = isPortrait ? 2 : 2.9
  return (
    <>
      <Slab rect={slab} />
      {count > 0 && (
        <>
          <div css={[placeCss({ x: slab.x + pad, y: slab.y + top, width: slab.width - 12, height: 9 }), textDepthCss]}>
            <h2 css={[titleCss, isPortrait && portraitTitleCss]}>{t(isTrade ? 'treasure.trade' : 'treasure.transform')}</h2>
            <p css={hintCss}>{t(isTrade ? 'treasure.trade.help' : 'treasure.transform.help')}</p>
          </div>
          <div css={[placeCss(choices), textDepthCss, choicesCss(choices.perLine, choices.height)]}>
            {options.map(({ move, given, taken }) => (
              <ChoiceButton key={given.join('+')} move={move} css={choiceCss}>
                <CoinPicture id={given[0]} size={isTrade ? 6.2 : 8} />
                {isTrade ? (
                  <>
                    <b>+</b>
                    <CoinPicture id={given[1]} size={6.2} />
                    <b>=</b>
                  </>
                ) : (
                  <b>+{bonus}</b>
                )}
                <CoinPicture id={taken} size={isTrade ? 7.4 : 9} />
              </ChoiceButton>
            ))}
          </div>
        </>
      )}
      <div css={[placeCss({ x: slab.x + (isBeside ? 1.6 : pad), y: title + (count || isBeside ? 1.6 : top), width: slab.width - (isBeside ? 8 : 12), height: 5 }), textDepthCss]}>
        <h2 css={[titleCss, isPortrait && portraitTitleCss, (count > 0 || isBeside) && smallTitleCss]}>{t(isBeside ? 'view.treasure' : 'treasure.title')}</h2>
      </div>
      <CloseButton rect={slab} />
    </>
  )
}

const CoinPicture: FC<{ id: Coin; size: number }> = ({ id, size }) => <img src={coinDescription.images[id]} alt="" css={coinCss} style={{ width: `${size}em`, height: `${size}em` }} />

const hintCss = css`
  margin: 0.4em 0 0;
  font-size: 2em;
  line-height: 1.25;
`

const smallTitleCss = css`
  font-size: 3.2em;
`

const choicesCss = (perLine: number, height: number) => css`
  display: grid;
  grid-template-columns: repeat(${perLine}, 1fr);
  grid-auto-rows: ${height - 0.6}em;
  gap: ${perLine === 2 ? 1.3 : 1.8}em;
  height: auto;
`

const choiceCss = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8em;
  padding: 0;
  border: 0;
  border-radius: 0.3em;
  background: #0007;
  box-shadow: 0 0 0 0.33em #e2a92b;
  color: inherit;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: #e2a92b40;
    color: inherit;
  }

  > b {
    font: bold 2.9em/1 ${displayFont};
  }
`

const coinCss = css`
  flex: none;
  border-radius: 50%;
  box-shadow: 0 0.3em 0.6em #0009;
`
