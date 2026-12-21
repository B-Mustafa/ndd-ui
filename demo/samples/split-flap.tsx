"use client"

import { useState } from "react"
import { SplitFlap } from "../../registry/ui/split-flap"

const destinations = [
  ["MUMBAI", "BOM"],
  ["LISBON", "LIS"],
  ["BERLIN", "BER"],
  ["TAIPEI", "TPE"],
  ["LONDON", "LHR"],
]
const initial = { index: 0 }

export default function Example({ start = initial, onEdit = (_next = initial) => {} } = {}) {
  const [{ index }, set] = useState(start)
  function update(next = initial) {
    set(next)
    onEdit(next)
  }
  const [city, code] = destinations[index]
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 680,
        containerType: "inline-size",
        fontFamily: "Inter, system-ui, sans-serif",
        color: "#fff",
      }}
    >
      <div
        style={{
          padding: "6% 5% 4%",
          background: "linear-gradient(155deg,#1a1c1e,#0c0d0e)",
          border: "1px solid #343538",
          borderRadius: 14,
          boxShadow: "0 12px 28px #0004",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 9,
            alignItems: "center",
            fontSize: "clamp(12px,3.4cqw,16px)",
            letterSpacing: ".08em",
            fontWeight: 600,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#ffbe37" aria-hidden="true">
            <path d="m2 12 7 1 5-3L6 4l2-1 10 5 3-1q3 0 1 3L8 17l-6-3zM2 20h20v1H2z" />
          </svg>
          DEPARTURES
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            margin: "7% 0 5%",
            background: "#070707",
            borderRadius: 6,
            padding: "1%",
          }}
        >
          <SplitFlap text={city} announce style={{ fontSize: "16.45cqw", color: "#ffbf3c" }} />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            color: "#c6c8c9",
            fontSize: 14,
          }}
        >
          <span style={{ fontFamily: "monospace", letterSpacing: ".06em" }}>DEL / {code}</span>
          <button
            type="button"
            onClick={() => update({ index: (index + 1) % destinations.length })}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              border: "1px solid #393b3e",
              font: "inherit",
              minHeight: 36,
              color: "white",
              padding: "5px 11px",
              borderRadius: 7,
              background: "#242527",
              cursor: "pointer",
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M3 8a5 5 0 1 1 1 3M3 3v5h5" />
            </svg>
            Next city
          </button>
        </div>
      </div>
    </div>
  )
}
