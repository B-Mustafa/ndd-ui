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
import { useRef, useState, type CSSProperties, type PointerEvent } from "react"

export interface VinylDialProps {
  label: string
  value: number
  onChange: (value: number) => void
  /** Animate the platter independently of the volume indicator. */
  playing?: boolean
  valueText?: string
  accent?: string
  disabled?: boolean
  style?: CSSProperties
  className?: string
}

const limit = (percent: number) => Math.min(100, Math.max(0, Math.round(percent)))

function angle(event: PointerEvent<HTMLSpanElement>) {
  const box = event.currentTarget.getBoundingClientRect()
  const x = event.clientX - box.left - box.width / 2,
    y = event.clientY - box.top - box.height / 2
  if (Math.hypot(x, y) < box.width * 0.07) return null
  return (Math.atan2(x, -y) * 180) / Math.PI
}

export function VinylDial({
  label,
  value,
  onChange,
  playing = false,
  valueText,
  disabled = false,
  accent = "var(--ndd-accent,#ff8642)",
  style,
  className,
}: VinylDialProps) {
  const current = Number.isFinite(value) ? limit(value) : 0
  const [focused, focus] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const gesture = useRef<{
    id: number
    x: number
    y: number
    last: number | null
    percent: number
    dragging: boolean
  } | null>(null)
  const disc: CSSProperties = { position: "absolute", borderRadius: "50%", pointerEvents: "none" }
  const turn = current * 2.8 - 140
  function move(event: PointerEvent<HTMLSpanElement>, release = false) {
    const drag = gesture.current
    if (!drag || drag.id !== event.pointerId) return
    if (release || disabled) gesture.current = null
    if (disabled) return
    const next = angle(event)
    if (!drag.dragging && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) {
      // A press is only a tap once released. The lower gap has no value.
      if (release && next !== null && Math.abs(next) <= 140) {
        const target = limit((next + 140) / 2.8)
        if (target !== current) onChange(target)
      }
      return
    }
    drag.dragging = true
    const last = drag.last
    drag.last = next
    // Re-anchor after crossing the spindle. Take the short way across the seam.
    if (last === null || next === null) return
    const delta = ((next - last + 540) % 360) - 180
    const before = limit(drag.percent)
    drag.percent = Math.min(100, Math.max(0, drag.percent + delta / 2.8))
    if (before !== limit(drag.percent)) onChange(limit(drag.percent))
  }
  return (
    <span
      data-playing={playing}
      className={className}
      style={{
        display: "inline-block",
        position: "relative",
        aspectRatio: "1",
        width: "min(100%, 320px)",
        borderRadius: "50%",
        cursor: disabled ? "default" : "grab",
        userSelect: "none",
        touchAction: disabled ? "auto" : "none",
        opacity: disabled ? 0.55 : 1,
        outline: focused ? "2px solid currentColor" : undefined,
        outlineOffset: 5,
        ...style,
      }}
      onPointerDown={(event) => {
        if (disabled || event.button !== 0 || gesture.current) return
        const start = angle(event)
        if (start === null) return
        field.current?.focus({ preventScroll: true })
        event.currentTarget.setPointerCapture(event.pointerId)
        gesture.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          last: start,
          percent: current,
          dragging: false,
        }
      }}
      onPointerMove={(e) => move(e)}
      onLostPointerCapture={(e) => {
        if (gesture.current?.id === e.pointerId) gesture.current = null
      }}
      onPointerUp={(e) => move(e, true)}
      onPointerCancel={(e) => {
        if (gesture.current?.id === e.pointerId) gesture.current = null
      }}
    >
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes ndd-platter { to { transform: rotate(1turn) } }
          .ndd-platter { animation: ndd-platter 1.8s linear infinite paused }
          [data-playing=true] > span > .ndd-platter { animation-play-state: running }
        }
      `}</style>
      <span
        aria-hidden="true"
        style={{
          ...disc,
          inset: 0,
          background: "#111",
          boxShadow: "0 3px 2px #0006,0 12px 20px -7px #0009,inset 0 1px 1px #fff6",
        }}
      />
      <span
        aria-hidden="true"
        style={{
          ...disc,
          inset: "1.2%",
          background:
            "repeating-radial-gradient(closest-side,#0000 0 1.7%,#ffffff22 1.82% 2%,#1118 2.16% 2.5%),radial-gradient(closest-side,#0000 53%,#0009 54%,#0000 55% 73%,#000b 74%,#0000 75% 93%,#0009 94%,#0000 95%),repeating-conic-gradient(from 16deg,#080808,#29282a 21deg,#090909 52deg,#191919 73deg,#484749 100deg,#141414 124deg,#090909 159deg,#080808 180deg)",
        }}
      />
      <svg aria-hidden="true" viewBox="0 0 200 200" style={{ ...disc, inset: 0, width: "100%" }}>
        {Array.from({ length: 41 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 7 - 140} 100 100)`}
            d={i % 5 ? "M100 3v2" : "M100 3v5"}
            stroke={i * 2.5 <= current ? accent : "#ffffff55"}
            strokeWidth={i % 5 ? 0.8 : 1.35}
          />
        ))}
      </svg>
      <span
        aria-hidden="true"
        style={{ ...disc, inset: "2%", transform: "rotate(" + turn + "deg)" }}
      >
        <span
          style={{
            position: "absolute",
            width: "2.2%",
            height: "8%",
            left: "48.9%",
            top: "5%",
            background: accent,
            borderRadius: 10,
          }}
        />
        <span
          className="ndd-platter"
          style={{
            ...disc,
            inset: "31%",
            background: accent,
            boxShadow: "0 0 0 2px #111,0 1px 0 3px #fff3",
            overflow: "hidden",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 100 100" fill="#141310">
            <path d="M0 43H100V57H0Z" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="#141310" strokeWidth=".8" />
            <path d="M27 37l13-18h6L33 37zm11 0 13-18h6L44 37zm11 0 13-18h6L55 37z" />
            <text
              x="50"
              y="78"
              fontFamily="system-ui,sans-serif"
              fontWeight="700"
              fontSize="14"
              textAnchor="middle"
            >
              33 ⅓
            </text>
          </svg>
        </span>
      </span>
      <span
        aria-hidden="true"
        style={{
          ...disc,
          inset: "48%",
          background: "linear-gradient(125deg,#303030,white 40%,#747474 65%,#eeeeee)",
          boxShadow: "0 1px 3px #0007",
        }}
      />
      <input
        ref={field}
        type="range"
        aria-label={label}
        aria-valuetext={valueText ?? current + "%"}
        min={0}
        max={100}
        step={1}
        value={current}
        disabled={disabled}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
        style={{
          position: "absolute",
          inset: 0,
          margin: 0,
          opacity: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          direction: "ltr",
        }}
      />
    </span>
  )
}
