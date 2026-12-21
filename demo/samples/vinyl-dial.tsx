"use client"

import { useState } from "react"
import { VinylDial } from "../../registry/ui/vinyl-dial"

const initial = { level: 63 }

export default function Example({ start = initial, onEdit = (_next = initial) => {} } = {}) {
  const [{ level }, set] = useState(start)
  function update(next = initial) {
    set(next)
    onEdit(next)
  }
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 480,
        containerType: "inline-size",
        fontFamily: "Inter,system-ui,sans-serif",
        color: "#211e1a",
      }}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: "6%",
          padding: "6%",
          background: "var(--ndd-accent,#ff6933)",
          boxShadow:
            "inset 0 1px 1px #ffffff90, inset 0 -3px 1px #0004, 0 2px 0 #171515, 0 14px 24px #0004",
          borderRadius: "4cqw",
          color: "var(--ndd-on-accent,#191716)",
        }}
      >
        <VinylDial
          value={level}
          onChange={(value) => update({ level: value })}
          label="Volume"
          accent="#f8e7bd"
          style={{ width: "73%", flexShrink: 0 }}
        />
        <div
          style={{
            display: "grid",
            flex: 1,
            justifyItems: "center",
            gap: "2cqw",
            alignSelf: "stretch",
            gridTemplateRows: "auto 1fr auto",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              width: "9cqw",
              aspectRatio: "1",
              borderRadius: "50%",
              background: "conic-gradient(#b0b1b4,#f6f5f4,#797878,#eeeceb,#b0b1b4)",
              border: "3px solid #262626",
              boxShadow: "0 2px 4px #0007",
            }}
          />
          <svg
            width="21%"
            height="62%"
            viewBox="0 0 70 140"
            aria-hidden="true"
            style={{
              position: "absolute",
              top: "8.5%",
              right: "11%",
              filter: "drop-shadow(1px 3px 1px #0005)",
            }}
          >
            <path
              d="M56 8v74q0 14-10 22l-24 18"
              stroke="#141312"
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M55 8v74q0 14-10 22l-24 18"
              stroke="#ddd"
              strokeWidth="3.4"
              strokeLinecap="round"
              fill="none"
            />
            <rect
              x="7"
              y="111"
              width="30"
              height="17"
              rx="3"
              transform="rotate(-37,22,119)"
              fill="#16191a"
            />
          </svg>
          <div
            style={{
              gridRow: 3,
              textAlign: "center",
              fontSize: "clamp(9px,3.2cqw,16px)",
              whiteSpace: "nowrap",
              fontWeight: 660,
              letterSpacing: ".04em",
            }}
          >
            VOL <span style={{ fontVariantNumeric: "tabular-nums" }}>{level}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
