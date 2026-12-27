import { FC, useId } from 'react'

/** A plate of dark steel with a golden edge, that hangs from the top of a column, engraved with a rune that points down */
export const RunePlate: FC = () => {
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
      {/* The rune of Tyr, upside down: its dark side first, as if it was carved */}
      {['#05070a', `url(#${id}gold)`].map((stroke, index) => (
        <path key={index} d="M28 12V41M17.5 29.5 28 41 38.5 29.5" transform={`translate(0 ${index ? 0 : 1.2})`} fill="none" stroke={stroke} strokeWidth="4.6" strokeLinecap="square" strokeLinejoin="miter" />
      ))}
      {[12, 44].map((x) => (
        <circle key={x} cx={x} cy="12" r="2" fill={`url(#${id}gold)`} stroke="#0d1013" strokeWidth="0.7" />
      ))}
    </svg>
  )
}
