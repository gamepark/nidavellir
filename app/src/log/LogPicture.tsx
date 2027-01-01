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
import { colors } from '../theme/style'

type LogPictureProps = { type: MaterialType; id: CardId | number }

const getImage = (type: MaterialType, id: CardId | number): string | undefined => {
  if (typeof id !== 'number') return cardDescription.images[id.front as keyof typeof cardDescription.images]
  const images: Record<number, string> = type === MaterialType.Coin ? coinDescription.images : type === MaterialType.Gem ? gemDescription.images : distinctionDescription.images
  return images[id]
}

/** A click on a piece opens its help */
const useHelp = ({ type, id }: LogPictureProps) => {
  const play = usePlay()
  return () => play(MaterialMoveBuilder.displayMaterialHelp(type, { id }), { transient: true })
}

/** A piece in the history */
export const LogPicture: FC<LogPictureProps> = (props) => {
  const { t } = useTranslation()
  const { type, id } = props
  return (
    <button css={pictureCss} aria-label={t('log.read')} onClick={useHelp(props)}>
      <img src={getImage(type, id)} alt="" css={type === MaterialType.Coin ? coinCss : type === MaterialType.Gem ? gemCss : cardCss} />
    </button>
  )
}

/** The picture of the card fades in at the end of the line, or behind the whole line for the powers */
export const LogArt: FC<LogPictureProps & { isWide?: boolean }> = ({ isWide, ...props }) => {
  const { t } = useTranslation()
  return (
    <button
      css={[artCss, isWide ? wideArtCss : endArtCss]}
      style={{ backgroundImage: `${isWide ? 'linear-gradient(90deg, #10171fe8 32%, #10171f55 60%, #10171fd0), ' : ''}url(${getImage(props.type, props.id)})` }}
      aria-label={t('log.read')}
      onClick={useHelp(props)}
    />
  )
}

const artCss = css`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  border: 0;
  padding: 0;
  background-color: transparent;
  background-position: 0 20%;
  background-size: 100%;
  background-repeat: no-repeat;
  cursor: pointer;
`

const endArtCss = css`
  width: 45%;
  max-width: 12em;
  mask-image: linear-gradient(90deg, transparent, #000 34%);
`

const wideArtCss = css`
  left: 0;
  width: 100%;
`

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
  height: 3em;
  border-radius: 0.2em;
  box-shadow: 0 0.12em 0.25em ${colors.shadow};
`

const coinCss = css`
  display: block;
  height: 2.6em;
  border-radius: 50%;
  filter: drop-shadow(0 0.15em 0.15em #0008);
`

const gemCss = css`
  display: block;
  height: 2.3em;
`
