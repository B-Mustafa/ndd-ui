"use client"
import { useState } from "react"
import { Stepper } from "../../registry/ui/stepper"

export default function Example() {
  const [copies, setCopies] = useState(2)
  return (
    <div
      style={{
        display: "grid",
        justifyItems: "center",
        gap: 15,
        width: "100%",
        maxWidth: 310,
        color: "inherit",
        fontFamily: "Inter,system-ui,sans-serif",
      }}
    >
      <style>{`
        @media (prefers-reduced-motion:no-preference) {
          .ndd-edition {transition: transform 370ms cubic-bezier(.23,.72,.23,1),opacity 200ms}
        }
      `}</style>
      <div
        aria-hidden="true"
        style={{ position: "relative", width: 106, height: 146, marginBlock: "10px 16px" }}
      >
        {Array.from({ length: 10 }, (_, i) => {
          const index = 9 - i
          const present = index < copies
          const angle = present ? (index - (copies - 1) / 2) * Math.min(12, 60 / copies) : 36
          return (
            <span
              key={index}
              className="ndd-edition"
              style={{
                position: "absolute",
                inset: 0,
                padding: 6,
                boxSizing: "border-box",
                borderRadius: 2,
                background: "#f2eee4",
                boxShadow: "0 5px 12px #0004, 0 0 0 1px #0001",
                transformOrigin: "center 95%",
                transform: "rotate(" + angle + "deg) translateY(" + (present ? "0" : "-15px") + ")",
                opacity: present ? 1 : 0,
              }}
            >
              <svg viewBox="0 0 96 136" width="100%" height="100%">
                <rect width="96" height="136" fill={["#233cc8", "#ef5c27", "#09493d"][index % 3]} />
                {index === 0 && (
                  <>
                    <circle cx="48" cy="48" r="30" fill="#ff6d33" />
                    <path d="M0 80 21 58 29 64 49 44 79 74 96 64V136H0Z" fill="#161951" />
                    {Array.from({ length: 12 }, (_, i) => (
                      <path
                        key={i}
                        d={`M-1 ${83 + i * 3} 22 ${61 + i * 4} 29 ${68 + i * 3.6} 49 ${48 + i * 5} 79 ${78 + i * 2.5} 97 ${67 + i * 3.5}`}
                        stroke="#f2eee4"
                        fill="none"
                        strokeWidth=".9"
                      />
                    ))}
                    <text
                      x="7"
                      y="129"
                      fill="#f2eee4"
                      fontFamily="Inter,sans-serif"
                      fontSize="10"
                      fontWeight="580"
                      letterSpacing="1"
                    >
                      SUMMIT
                    </text>
                  </>
                )}
              </svg>
            </span>
          )
        })}
      </div>
      <Stepper label="copies" min={1} max={10} value={copies} onChange={setCopies} />
      <span style={{ fontSize: 15, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
        {copies} {copies === 1 ? "print" : "prints"} · ${copies * 24}
      </span>
    </div>
  )
}
