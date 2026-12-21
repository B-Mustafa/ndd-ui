"use client"

import { useEffect, useRef, useState } from "react"
import { MotionTabs } from "../../registry/ui/motion-tabs"

const periods = [
  {
    label: "7 days",
    value: 2481,
    change: 12.3,
    data: [30, 42, 37, 31, 54, 73, 68, 51, 60, 89, 97, 78, 92, 100],
  },
  {
    label: "30 days",
    value: 9762,
    change: 8.4,
    data: [15, 37, 30, 48, 43, 74, 51, 56, 41, 72, 62, 88, 70, 87],
  },
  {
    label: "90 days",
    value: 31042,
    change: 28.1,
    data: [21, 18, 29, 22, 46, 38, 37, 58, 66, 74, 64, 76, 92, 100],
  },
]

function Total({ value = 0, change = 0 }) {
  const [display, show] = useState({ value, change })
  const last = useRef(display)
  useEffect(() => {
    const from = last.current
    if (value === from.value && change === from.change) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const start = performance.now()
    let frame = 0
    function draw(now = start) {
      const t = media.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 510))
      const mix = t * t * (3 - 2 * t)
      last.current =
        t === 1
          ? { value, change }
          : {
              value: from.value + (value - from.value) * mix,
              change: from.change + (change - from.change) * mix,
            }
      show(last.current)
      if (t < 1) frame = window.requestAnimationFrame(draw)
    }
    draw()
    return () => window.cancelAnimationFrame(frame)
  }, [value, change])
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        justifyContent: "space-between",
        margin: "4px 0 23px",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <span style={{ position: "absolute", clipPath: "inset(50%)", height: 1, width: 1 }}>
        {value.toLocaleString("en-US")} visitors, up {change}%
      </span>
      <strong
        aria-hidden="true"
        style={{ fontSize: "clamp(28px,11cqw,36px)", letterSpacing: "-.05em" }}
      >
        {Math.round(display.value).toLocaleString("en-US")}
      </strong>
      <span aria-hidden="true" style={{ color: "#86eaba", fontSize: 14, fontWeight: 500 }}>
        +{display.change.toFixed(1)}%
      </span>
    </div>
  )
}

export default function Example() {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 410,
        containerType: "inline-size",
        borderRadius: 22,
        padding: "clamp(14px, 5%, 24px)",
        boxSizing: "border-box",
        background: "#0e0e10",
        border: "1px solid #333337",
        color: "white",
        fontFamily: "Inter,system-ui,sans-serif",
      }}
    >
      <style>{`
        .ndd-visitors-bar {transition-property:none}
        @media (prefers-reduced-motion:no-preference) {
          .ndd-visitors-bar {transition: height 450ms cubic-bezier(.28,.1,.18,1)}
        }
      `}</style>
      <MotionTabs
        sharedPanel
        label="Reporting period"
        items={periods.map(({ label, value, change, data }) => ({
          id: label,
          label,
          content: (
            <div style={{ padding: "6px 3px" }}>
              <div style={{ fontSize: 14, color: "#bbb" }}>Unique visitors</div>
              <Total value={value} change={change} />
              <div
                aria-hidden="true"
                style={{ display: "flex", gap: "2%", height: 100, alignItems: "end" }}
              >
                {data.map((height, i) => (
                  <span
                    key={i}
                    className="ndd-visitors-bar"
                    style={{
                      transitionDelay: i * 7 + "ms",
                      flex: 1,
                      borderRadius: "4px 4px 0 0",
                      height: height + "%",
                      background: "linear-gradient(#ffa83e, #eb580d)",
                    }}
                  />
                ))}
              </div>
            </div>
          ),
        }))}
      />
    </div>
  )
}
