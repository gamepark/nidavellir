import { FC, useId } from 'react'

/** Carved in the plate: the rune of Tyr upside down, for what goes in your army, two arrows for an exchange, a flame for what is discarded, the star of the Ases for a power */
const runes = {
  army: 'M28 12V41M17.5 29.5 28 41 38.5 29.5',
  exchange: 'M16 21H38M31 13.5 38.5 21 31 28.5M40 35H18M25 27.5 17.5 35 25 42.5',
  power: 'M28 11.5 32.4 20.4 42.2 21.8 35.1 28.7 36.8 38.5 28 33.9 19.2 38.5 20.9 28.7 13.8 21.8 23.6 20.4Z',
  discard: 'M30 10 28.6 18.5 36 25 34.6 19.6 40 28.5V34.5L36 41 31.5 44H24.5L20 41 16 34.5V29L20.5 21 21.6 27 25.5 22 24.8 15.5ZM28 28 23 35.5 25.5 40.5H30.5L33 35.5Z'
}

/** A plate of dark steel with a golden edge: what you can play on the table */
export const RunePlate: FC<{ rune?: keyof typeof runes }> = ({ rune = 'army' }) => {
  const id = useId()
  return (
    <svg viewBox="0 0 56 60" aria-hidden>
      <defs>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe3a0" />
          <stop offset="0.45" stopColor="#c08f3a" />
          <stop offset="0.7" stopColor="#f3cd77" />
          <stop offset="1" stopColor="#8a6428" />
        </linearGradient>
        <linearGradient id={`${id}steel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a545f" />
          <stop offset="0.4" stopColor="#2b333b" />
          <stop offset="1" stopColor="#14181d" />
        </linearGradient>
      </defs>
      <path d="M1 1H55V38L28 59 1 38Z" fill={`url(#${id}gold)`} />
      <path d="M4 4H52V36.5L28 55.2 4 36.5Z" fill="#0d1013" />
      <path d="M5.2 5.2H50.8V36L28 53.6 5.2 36Z" fill={`url(#${id}steel)`} />
      <path d="M8.5 8.5H47.5V34.3L28 49.4 8.5 34.3Z" fill="none" stroke="#c08f3a" strokeWidth="0.8" opacity="0.7" />
      {/* Its dark side first, as if it was carved */}
      {['#05070a', `url(#${id}gold)`].map((color, index) => (
        <path key={index} d={runes[rune]} transform={`translate(0 ${index ? 0 : 1.2})`} {...(rune === 'discard' || rune === 'power' ? { fill: color, fillRule: 'evenodd' } : { fill: 'none', stroke: color, strokeWidth: rune === 'exchange' ? 3.8 : 4.8, strokeLinecap: 'square', strokeLinejoin: 'miter' })} />
      ))}
      {[12, 44].map((x) => (
        <circle key={x} cx={x} cy="12" r="2" fill={`url(#${id}gold)`} stroke="#0d1013" strokeWidth="0.7" />
      ))}
    </svg>
  )
}
