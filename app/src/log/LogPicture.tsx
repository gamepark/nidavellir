import { css } from '@emotion/react'
import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { usePlay } from '@gamepark/react-game'
import { MaterialMoveBuilder } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { coinDescription } from '../material/CoinDescription'
import { distinctionDescription } from '../material/DistinctionCardDescription'
import { cardDescription } from '../material/DwarfCardDescription'
import { gemDescription } from '../material/GemDescription'

type LogPictureProps = { type: MaterialType; id: CardId | number }

const getImage = (type: MaterialType, id: CardId | number): string | undefined => {
  if (typeof id !== 'number') return cardDescription.images[id.front as keyof typeof cardDescription.images]
  const images: Record<number, string> = type === MaterialType.Coin ? coinDescription.images : type === MaterialType.Gem ? gemDescription.images : distinctionDescription.images
  return images[id]
}

/** A piece in the history: a click opens its help */
export const LogPicture: FC<LogPictureProps> = ({ type, id }) => {
  const { t } = useTranslation()
  const play = usePlay()
  return (
    <button css={pictureCss} aria-label={t('log.read')} onClick={() => play(MaterialMoveBuilder.displayMaterialHelp(type, { id }), { transient: true })}>
      <img src={getImage(type, id)} alt="" css={type === MaterialType.Coin ? coinCss : type === MaterialType.Gem ? gemCss : cardCss} />
    </button>
  )
}

const pictureCss = css`
  display: inline-block;
  vertical-align: middle;
  border: 0;
  padding: 0;
  background: none;
  cursor: pointer;
`

const cardCss = css`
  display: block;
  height: 3.2em;
  border-radius: 0.2em;
`

const coinCss = css`
  display: block;
  height: 2.1em;
  border-radius: 50%;
`

const gemCss = css`
  display: block;
  height: 1.9em;
`
