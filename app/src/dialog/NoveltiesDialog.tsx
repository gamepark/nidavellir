import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { FC, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { actionsCss, goldButtonCss, smallTitleCss, textCss } from './dialogCss'
import { GameDialog } from './GameDialog'

const storageKey = 'nidavellir.expansions-seen'

const expansions = [
  { key: 'thingvellir', memory: Memory.Thingvellir, cards: [Card.MercenaryWarriorExplorer1, Card.FafnirBaleygr, Card.Gjallarhorn] },
  { key: 'idavoll', memory: Memory.Idavoll, cards: [Card.Thor, Card.Gymir, Card.Brynhildr] }
]

/** The storage can be forbidden by the browser: the dialog then opens at the start of each game */
const getSeen = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? '[]')
  } catch {
    return []
  }
}

/** The first time someone plays with an expansion: what is new on the table, in a few words. The rest is explained when it happens */
export const NoveltiesDialog: FC = () => {
  const { t } = useTranslation()
  const { rules, player, places } = useTable()
  const [seen, setSeen] = useState(getSeen)
  const novelties = expansions.filter(({ key, memory }) => rules.remind(memory) && !seen.includes(key))
  const isStart = rules.remind(Memory.Round) === 1 && rules.game.rule?.id === RuleId.Bids
  if (!novelties.length || !isStart || player === undefined || rules.game.tutorial) return null
  const close = () => {
    const all = [...seen, ...novelties.map(({ key }) => key)]
    try {
      localStorage.setItem(storageKey, JSON.stringify(all))
    } catch {
      // Nothing to remember it with
    }
    setSeen(all)
  }
  const width = places.isPortrait ? 11 : 17
  return (
    <GameDialog title={t('novelties.title')} hint={t('novelties.help')} close={close}>
      <div css={[sectionsCss, places.isPortrait && portraitCss]}>
        {novelties.map(({ key, cards }) => (
          <section key={key}>
            <h3 css={smallTitleCss}>{t(`novelties.${key}.title`)}</h3>
            <div>
              {cards.map((card) => (
                <CardFace key={card} card={card} width={width} />
              ))}
            </div>
            <p css={textCss}>
              <Trans i18nKey={`novelties.${key}`} components={[<strong key={0} />]} />
            </p>
          </section>
        ))}
      </div>
      <div css={actionsCss}>
        <button css={goldButtonCss} onClick={close}>
          {t('novelties.ok')}
        </button>
      </div>
    </GameDialog>
  )
}

const sectionsCss = css`
  display: flex;
  justify-content: center;
  gap: 6em;

  > section {
    display: grid;
    align-content: start;
    gap: 1.6em;
    max-width: 62em;

    > div {
      display: flex;
      gap: 1.4em;
    }
  }
`

const portraitCss = css`
  flex-direction: column;
  gap: 2.4em;
`
