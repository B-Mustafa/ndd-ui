"use client"

/*
MIT License

Copyright (c) 2026 NDD Studio

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import { useState, type CSSProperties, type ReactNode } from "react"

export interface CompareSliderProps {
  /** Use static, non-interactive content in both layers. */
  before: ReactNode
  after: ReactNode
  /** Describe what changes between the two layers. */
  label: string
  initialPosition?: number
  className?: string
  style?: CSSProperties
  onPositionChange?: (percent: number) => void
}

/** A native range input provides touch, mouse and keyboard controls. */
export function CompareSlider({
  before,
  after,
  label,
  initialPosition = 50,
  className,
  style,
  onPositionChange,
}: CompareSliderProps) {
  const [value, setValue] = useState(() =>
    Number.isFinite(initialPosition) ? Math.max(0, Math.min(100, Math.round(initialPosition))) : 50,
  )
  const [focus, setFocus] = useState(false)
  const layer: CSSProperties = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    overflow: "hidden",
  }
  return (
    <div
      className={className}
      style={{
        width: "100%",
        aspectRatio: "16 / 10",
        borderRadius: "var(--ndd-radius,18px)",
        ...style,
        position: "relative",
        overflow: "hidden",
        isolation: "isolate",
        outline: focus ? "3px solid currentColor" : style?.outline,
        outlineOffset: 4,
      }}
    >
      <div style={layer}>{after}</div>
      <div style={{ ...layer, clipPath: "inset(0 " + (100 - value) + "% 0 0)" }}>{before}</div>
      <style>{`
        .ndd-compare-range { appearance:none; background:transparent; padding:0; border:0 }
        .ndd-compare-range::-webkit-slider-thumb { appearance:none; width:1px; height:100% }
        .ndd-compare-range::-moz-range-thumb { width:1px; height:100%; border:0 }
      `}</style>
      <div aria-hidden="true" style={{ ...layer, color: "var(--ndd-on-accent,#141414)" }}>
        {/* The divider and the grip share one axis. Leave an inward-facing tab at either end. */}
        <span
          style={{
            position: "absolute",
            insetBlock: 0,
            left: value + "%",
            width: 2,
            transform: "translateX(-50%)",
            background: "var(--ndd-accent,#fff)",
            boxShadow: "0 0 12px #0006",
            opacity: value === 0 || value === 100 ? 0 : 1,
          }}
        />
        <span
          style={{
            position: "absolute",
            top: "50%",
            transform: "translateY(-50%)",
            left: "min(calc(" + value + "% - 22px), 100% - 32px)",
            right: "min(calc(" + (100 - value) + "% - 22px), 100% - 32px)",
            height: 44,
            borderRadius: 24,
            background: "var(--ndd-accent,#fff)",
            boxShadow: "0 3px 17px #0005",
          }}
        />
        <span
          style={{
            ...layer,
            maskImage:
              "linear-gradient(to right, transparent 3px,black 13px,black calc(100% - 13px),transparent calc(100% - 3px))",
          }}
        >
          {["left", "right"].map((side) => (
            <svg
              key={side}
              width="14"
              height="14"
              viewBox="0 0 14 14"
              style={{
                position: "absolute",
                top: "50%",
                transform: "translateY(-50%)",
                [side]:
                  "min(calc(" + (side === "left" ? value : 100 - value) + "% - 14px), 100% - 24px)",
              }}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={side === "left" ? "m9 3-4 4 4 4" : "m5 3 4 4-4 4"} />
            </svg>
          ))}
        </span>
      </div>
      <input
        className="ndd-compare-range"
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        dir="ltr"
        aria-label={label}
        aria-valuetext={value + "% before, " + (100 - value) + "% after"}
        style={{
          position: "absolute",
          inset: 0,
          margin: 0,
          width: "100%",
          height: "100%",
          opacity: 0,
          cursor: "ew-resize",
          touchAction: "pan-y",
        }}
        onFocus={(e) => setFocus(e.currentTarget.matches(":focus-visible"))}
        onBlur={() => setFocus(false)}
        onChange={(e) => {
          const percent = e.currentTarget.valueAsNumber
          setValue(percent)
          onPositionChange?.(percent)
        }}
      />
    </div>
  )
}
