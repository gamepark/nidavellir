import { css } from '@emotion/react'
import { Children, FC, PropsWithChildren, useEffect, useRef, useState } from 'react'

/** What can be played from a help dialog: always in sight at the bottom, however long the text above is */
export const HelpActions: FC<PropsWithChildren> = ({ children }) => {
  const end = useRef<HTMLDivElement>(null)
  const [isOverText, setOverText] = useState(false)
  const isEmpty = !Children.toArray(children).length

  // The end of the dialog is out of sight: the text scrolls behind the buttons
  useEffect(() => {
    if (!end.current) return
    const observer = new IntersectionObserver(([entry]) => setOverText(!entry.isIntersecting))
    observer.observe(end.current)
    return () => observer.disconnect()
  }, [isEmpty])

  if (isEmpty) return null
  return (
    <>
      <div css={[actionsCss, isOverText && overTextCss]}>{children}</div>
      <div ref={end} css={endCss} />
    </>
  )
}

const actionsCss = css`
  position: sticky;
  bottom: 0;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5em;
  margin-top: 0.8em;
  padding: 0.6em 0;

  > button {
    flex: 1 1 8em;
    justify-content: center;
    max-width: 14em;
  }
`

/** Fades the text above, and hides it in the margin below */
const overTextCss = css`
  background: #1b202c;
  box-shadow:
    0 -0.6em 0.6em #1b202c,
    0 0.7em 0 #1b202c;
`

const endCss = css`
  height: 1px;
`
