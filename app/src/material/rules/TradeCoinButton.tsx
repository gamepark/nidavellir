import { css } from '@emotion/react'
import { Trans } from 'react-i18next'
import { CustomMove } from '@gamepark/rules-api'
import { MaterialComponent, MaterialHelpProps, PlayMoveButton, useRules } from '@gamepark/react-game'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ExchangeCoin } from '@gamepark/nidavellir/rules/helpers/ExchangeCoin'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { moveButtonCss } from '../../theme/moveButtonCss'

type TradeCoinButtonProps = {
  move: CustomMove
} & MaterialHelpProps

export const TradeCoinButton = (props: TradeCoinButtonProps) => {
  const { move, closeDialog } = props
  const rules = useRules<NidavellirRules>()!
  const coins = rules.material(MaterialType.Coin)
  const treasureCoin = new ExchangeCoin(rules.game, coins.index(move.data)).treasureCoin
  return (
    <PlayMoveButton move={move} css={moveButtonCss} onPlay={closeDialog}>
      <Trans
        defaults="coin.moves.trade-coins"
        components={[
          <MaterialComponent css={mini} type={MaterialType.Coin} itemId={coins.getItem(move.data[0]).id} />,
          <MaterialComponent css={mini} type={MaterialType.Coin} itemId={coins.getItem(move.data[1]).id} />,
          <MaterialComponent css={mini} type={MaterialType.Coin} itemId={treasureCoin.getItem()!.id} />
        ]}
      />
    </PlayMoveButton>
  )
}

export const mini = css`
  font-size: 0.5em;
  margin: 0 0.5em;
`
