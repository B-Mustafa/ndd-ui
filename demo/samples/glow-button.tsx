"use client"

import { useState } from "react"
import { GlowButton } from "../../registry/ui/glow-button"

export default function Example() {
  const [lit, setLit] = useState(false)
  return (
    <GlowButton
      aria-label="Light bulb"
      aria-pressed={lit}
      onClick={() => setLit(!lit)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        minWidth: 164,
        fontSize: 17,
        fontWeight: 520,
        borderColor: lit ? "#ffb45b" : "#ff8b4270",
        boxShadow: lit ? "0 0 24px #ff781c61, 0 0 80px #f7661880" : "0 0 12px #ff781c10",
        color: lit ? "#1e1107" : "var(--ndd-on-accent,#ffdfc9)",
        backgroundColor: lit ? "#ffad59" : "var(--ndd-accent,#170f0d)",
        transition: "box-shadow .2s, background-color .2s, color .2s",
      }}
    >
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        stroke="currentColor"
        fill="none"
        strokeLinecap="round"
        strokeWidth="1.65"
        aria-hidden="true"
      >
        <path d="M9 17c0-3-3-3.4-3-7a6 6 0 0 1 12 0c0 3.6-3 4-3 7Zm0 2.8h6M11 22h2" />
        {lit && <path d="M2 10h1.5M20.5 10H22M4 2l1.5 1.5M20 2l-1.5 1.5" />}
      </svg>
      {lit ? "Lights off" : "Lights on"}
    </GlowButton>
  )
}
