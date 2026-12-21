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
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          insetBlock: 0,
          left: value + "%",
          width: 2,
          transform: "translateX(-50%)",
          background: "var(--ndd-accent,#fff)",
          boxShadow: "0 0 12px #0006",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "clamp(22px, " + value + "%, 100% - 22px)",
          top: "50%",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          width: 40,
          height: 40,
          display: "grid",
          placeItems: "center",
          color: "var(--ndd-on-accent,#141414)",
          background: "var(--ndd-accent,#fff)",
          boxShadow: "0 3px 17px #0006",
        }}
      >
        <svg
          width={22}
          height={22}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m8 8-4 4 4 4m8-8 4 4-4 4" />
        </svg>
      </div>
      <input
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
        onFocus={() => setFocus(true)}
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
