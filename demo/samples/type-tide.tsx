"use client"

import { useState } from "react"
import { TypeTide } from "../../registry/ui/type-tide"

const initial = { word: "Signal", peak: 36 }

export default function Example({ start = initial, onEdit = (_next = initial) => {} } = {}) {
  const [{ word, peak }, set] = useState(start)
  function update(next = initial) {
    set(next)
    onEdit(next)
  }
  const text = word.trim() || "Signal"
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 740,
        containerType: "inline-size",
        textAlign: "center",
        color: "var(--ndd-accent, #d4fe69)",
      }}
    >
      <div
        style={{
          fontFamily: "var(--ndd-font,Inter,system-ui,sans-serif)",
          fontSize:
            Math.min(
              24,
              96 /
                Math.max(
                  4,
                  Array.from(text).reduce((sum, c) => sum + (/[MW@]|[^ -~]/.test(c) ? 1 : 0.69), 0),
                ),
            ) + "cqw",
          letterSpacing: "-.078em",
          lineHeight: 1,
        }}
      >
        <TypeTide
          text={text}
          initialPosition={peak}
          low={170}
          high={900}
          lift={0.14}
          onPositionChange={(value) => update({ word, peak: value })}
          style={{ width: "100%" }}
        />
      </div>
      <svg
        viewBox="0 0 500 50"
        aria-hidden="true"
        style={{ display: "block", width: "96%", margin: "0 auto 6%" }}
      >
        {Array.from({ length: 83 }, (_, i) => {
          const distance = i / 82 - peak / 100
          const line = Number((3 + 19 * Math.exp(-distance * distance * 49)).toFixed(4))
          return (
            <path
              key={i}
              d={"M" + (4 + 6 * i) + " " + (25 - line) + "v" + 2 * line}
              stroke="currentColor"
              strokeWidth="2.3"
              opacity={0.35 + line / 36}
            />
          )
        })}
      </svg>
      <label
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          borderBottom: "1px solid currentColor",
          padding: "5px 2px",
          fontSize: 14,
          letterSpacing: 0,
        }}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 20 20"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M3 17l1-4L15 2l3 3L7 16zm10-13 3 3" />
        </svg>
        <input
          value={word}
          onChange={(e) => update({ word: e.target.value, peak })}
          aria-label="Edit the word"
          maxLength={12}
          spellCheck={false}
          placeholder="Signal"
          style={{
            background: "transparent",
            border: 0,
            padding: 0,
            color: "inherit",
            font: "inherit",
            width: "10ch",
            minWidth: 0,
          }}
        />
      </label>
    </div>
  )
}
