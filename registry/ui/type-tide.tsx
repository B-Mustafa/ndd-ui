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
import { useEffect, useMemo, useState, type CSSProperties } from "react"

export interface TypeTideProps {
  text: string
  label?: string
  /** Starting focus along the word as a percentage. */
  initialPosition?: number
  onPositionChange?: (percent: number) => void
  low?: number
  high?: number
  lift?: number
  reducedMotion?: boolean
  className?: string
  style?: CSSProperties
}

function clamp(value: number, min: number, max: number, fallback: number) {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback
}

export function TypeTide({
  text,
  label,
  initialPosition = 35,
  onPositionChange,
  low = 230,
  high = 920,
  lift = 0.12,
  reducedMotion = false,
  className,
  style,
}: TypeTideProps) {
  const [position, setPosition] = useState(() => Math.round(clamp(initialPosition, 0, 100, 35)))
  const [focused, focus] = useState(false)
  const [reduce, setReduce] = useState(true)
  const letters = useMemo(
    () =>
      typeof Intl.Segmenter === "function"
        ? Array.from(
            new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
            (g) => g.segment,
          )
        : Array.from(text),
    [text],
  )
  const base = clamp(low, 1, 1000, 230)
  const peak = clamp(high, 1, 1000, 920)
  const still = reduce || reducedMotion

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduce(preference.matches)
    sync()
    preference.addEventListener("change", sync)
    return () => preference.removeEventListener("change", sync)
  }, [])

  const move = (v: number) => {
    const next = Math.round(clamp(v, 0, 100, position))
    if (next === position) return
    setPosition(next)
    onPositionChange?.(next)
  }

  return (
    <span
      className={className}
      style={{
        position: "relative",
        display: "inline-grid",
        alignItems: "center",
        userSelect: "none",
        fontFamily: "var(--ndd-font,inherit)",
        lineHeight: 1.16,
        whiteSpace: "pre",
        outline: focused ? "2px solid currentColor" : undefined,
        outlineOffset: 5,
        ...style,
      }}
    >
      {/* Reserve the heavy width so pointer movement never moves the control itself. */}
      <span
        aria-hidden="true"
        style={{ gridArea: "1 / 1", fontWeight: Math.max(base, peak), visibility: "hidden" }}
      >
        {text}
      </span>
      <span aria-hidden="true" style={{ gridArea: "1 / 1", textAlign: "center" }}>
        {letters.map((letter, i) => {
          const distance = (letters.length === 1 ? 0.5 : i / (letters.length - 1)) - position / 100
          const gain = Math.exp(-distance * distance * 11)
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontWeight: Math.round(base + (peak - base) * gain),
                transform: still
                  ? undefined
                  : "translateY(" + -gain * clamp(lift, 0, 0.45, 0.12) + "em)",
                transition: still ? "none" : "transform 155ms ease-out, font-weight 135ms ease-out",
              }}
            >
              {letter}
            </span>
          )
        })}
      </span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={position}
        aria-label={label ?? "Weight focus for " + text}
        aria-valuetext={position + "% across " + text}
        onChange={(event) => move(event.currentTarget.valueAsNumber)}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || e.buttons !== 0 || still) return
          const rect = e.currentTarget.getBoundingClientRect()
          if (rect.width) move((100 * (e.clientX - rect.left)) / rect.width)
        }}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          margin: 0,
          opacity: 0,
          direction: "ltr",
          cursor: "ew-resize",
          touchAction: "pan-y",
        }}
      />
    </span>
  )
}
