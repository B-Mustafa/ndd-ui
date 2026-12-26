"use client"
import { useState } from "react"
import { FanDeck } from "../../registry/ui/fan-deck"

const cards = [
  ["Orbit", "#f75220"],
  ["Fold", "#f4ebd1"],
  ["Arc", "#a9bdfc"],
].map(([label, paper], i) => ({
  id: label,
  label,
  content: (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 270 200"
      style={{ background: paper }}
      aria-hidden="true"
    >
      <text
        x="13"
        y="44"
        fontFamily="Inter,sans-serif"
        fontWeight="680"
        fontSize="40"
        letterSpacing="-3"
        fill="#191815"
      >
        {label}
      </text>
      <text x="223" y="31" fontFamily="monospace" fontSize="15" fill="#191815">
        0{i + 1}
      </text>
      <g fill="none" stroke="#191815" strokeWidth="3">
        {Array.from({ length: 22 }, (_, j) => (
          <ellipse
            key={j}
            cx={134 + (i === 1 ? j * 4 : 0)}
            cy={178}
            rx={119 - j * 2.6}
            ry={47 + j}
            transform={"rotate(" + (i === 1 ? 60 : 5 * j + 45 * i) + " 134 178)"}
          />
        ))}
      </g>
    </svg>
  ),
}))

export default function Example() {
  const [current, select] = useState(0)
  return (
    <FanDeck
      items={cards}
      index={current}
      onIndexChange={select}
      label="Prints"
      style={{ width: "min(100%,305px)" }}
    />
  )
}
