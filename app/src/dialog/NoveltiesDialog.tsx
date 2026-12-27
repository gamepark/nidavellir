import { css } from '@emotion/react'
import { Card, camp1Cards, camp2Cards, isArtefact, isAse, isGiant, isMercenary, isMythicalAnimal, isValkyrie, mythologyCards, thingvellirHeroCards } from '@gamepark/nidavellir/cards/Cards'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { FC, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { cardRatio, getMe } from '../locator/TableLayout'
import { useChangeView, useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { goldButtonCss, smallTitleCss, textCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { useDialogSize } from './useDialogSize'

const storageKey = 'nidavellir.expansions-seen'

type Family = { key: string; cards: Card[] }

type Expansion = { key: string; memory: Memory; families: Family[]; perLine: { landscape: number; portrait: number } }

const campCards = [...camp1Cards, ...camp2Cards]

const expansions: Expansion[] = [
  {
    key: 'thingvellir',
    memory: Memory.Thingvellir,
    families: [
      { key: 'mercenaries', cards: campCards.filter(isMercenary) },
      { key: 'artefacts', cards: campCards.filter(isArtefact) },
      { key: 'heroes', cards: thingvellirHeroCards }
    ],
    perLine: { landscape: 12, portrait: 6 }
  },
  {
    key: 'idavoll',
    memory: Memory.Idavoll,
    families: [
      { key: 'ases', cards: mythologyCards.filter(isAse) },
      { key: 'giants', cards: mythologyCards.filter(isGiant) },
      { key: 'valkyries', cards: mythologyCards.filter(isValkyrie) },
      { key: 'animals', cards: mythologyCards.filter(isMythicalAnimal) }
    ],
    perLine: { landscape: 5, portrait: 5 }
  }
]

/** The storage can be forbidden by the browser: the dialog then opens at the start of each game */
const getSeen = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? '[]')
  } catch {
    return []
  }
}

const gap = 1

/** Of a card under the mouse */
const readableWidth = 30

/** The first time someone plays with an expansion, its window opens by itself. The rest is explained when it happens */
export const NoveltiesDialog: FC = () => {
  const { rules, player } = useTable()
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
  return <ExpansionPages expansions={novelties} close={close} closeLabel="novelties.ok" />
}

/** The same window, whenever someone asks for it */
export const ExpansionsDialog: FC = () => {
  const { rules, context } = useTable()
  const changeView = useChangeView()
  const played = expansions.filter(({ memory }) => rules.remind(memory))
  // The decision you had to make opens again
  return <ExpansionPages expansions={played} close={() => changeView(getMe(context))} closeLabel="novelties.close" />
}

type ExpansionPagesProps = { expansions: Expansion[]; close: () => void; closeLabel: string }

/** What is new on the table and all the cards, one expansion after the other */
const ExpansionPages: FC<ExpansionPagesProps> = ({ expansions, close, closeLabel }) => {
  const { t } = useTranslation()
  const { isPortrait, width, height, text } = useDialogSize()
  const [step, setStep] = useState(0)
  const { key, families, perLine } = expansions[step]
  const next = expansions[step + 1]
  const cardsPerLine = isPortrait ? perLine.portrait : perLine.landscape
  // Two short families share a line on a wide screen
  const columns = isPortrait || cardsPerLine > 6 ? 1 : 2
  const lines = families.reduce((sum, { cards }) => sum + Math.ceil(cards.length / cardsPerLine), 0) / columns
  const titles = families.length / columns
  const room = height - (24 + 7 * titles) * text - lines * gap
  const cardWidth = Math.min((width / columns - (columns - 1) * 3) / cardsPerLine - gap, Math.max(isPortrait ? 0 : 9, (room / lines) / cardRatio))
  // Under the mouse, a card grows enough to be read, without going out of the window
  const linesBefore = (family: number) => families.slice(0, family).reduce((sum, { cards }) => sum + Math.ceil(cards.length / cardsPerLine), 0)
  const allLines = linesBefore(families.length)
  const getHover = (family: number, index: number) => {
    const line = Math.floor(index / cardsPerLine)
    const column = (index % cardsPerLine) + (columns > 1 ? (family % columns) * cardsPerLine : 0)
    const lineOnScreen = columns > 1 ? Math.floor(family / columns) + line : linesBefore(family) + line
    return {
      scale: readableWidth / cardWidth,
      origin: `${(100 * column) / (cardsPerLine * columns - 1)}% ${(100 * lineOnScreen) / Math.max(1, allLines / columns - 1)}%`
    }
  }
  return (
    <GameDialog
      key={key}
      title={t(`novelties.${key}.title`)}
      hint={<Trans i18nKey={`novelties.${key}`} components={[<strong key={0} />]} />}
      close={close}
      back={step > 0 ? () => setStep(step - 1) : undefined}
    >
      <div css={familiesCss(columns)}>
        {families.map((family, familyIndex) => (
          <section key={family.key}>
            <h3 css={smallTitleCss}>{t(`novelties.family.${family.key}`)}</h3>
            <div style={{ gridTemplateColumns: `repeat(${cardsPerLine}, ${cardWidth}em)` }}>
              {family.cards.map((card, index) => (
                <CardFace key={card} card={card} width={cardWidth} hover={getHover(familyIndex, index)} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <footer css={footerCss}>
        <p css={textCss}>{t('novelties.help')}</p>
        <button css={goldButtonCss} onClick={next ? () => setStep(step + 1) : close}>
          {next ? t('novelties.next') : t(closeLabel)}
        </button>
      </footer>
    </GameDialog>
  )
}

const familiesCss = (columns: number) => css`
  display: grid;
  grid-template-columns: repeat(${columns}, auto);
  gap: 1.4em 3em;
  justify-content: start;

  > section {
    display: grid;
    align-content: start;
    gap: 0.8em;

    > div {
      display: grid;
      gap: ${gap}em;
    }
  }
`

/** Always in sight, even when the cards scroll on a small screen */
const footerCss = css`
  position: sticky;
  bottom: -2em;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1em 3em;
  margin: 0 -1.6em -2em;
  padding: 1.4em 1.6em;
  background: #1c2026;
`
