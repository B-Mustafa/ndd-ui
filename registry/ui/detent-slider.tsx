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

import { useId, type CSSProperties } from "react"

export interface DetentSliderProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  /** Positive distance between stops. */
  step?: number
  unit?: string
  disabled?: boolean
  className?: string
  style?: CSSProperties
}

const rules = `
.ndd-detent{display:block;position:relative;box-sizing:border-box;min-width:0;width:100%;background:var(--ndd-surface,#222326);color:var(--ndd-fg,#ededf0);border:1px solid var(--ndd-line,#424347);border-radius:var(--ndd-radius,15px);font:500 14px/1.4 var(--ndd-font,system-ui);padding:1.1em 1.25em;box-shadow:0 2px 2px #0002,0 12px 24px -16px #0006;letter-spacing:-.02em}
.ndd-detent > span{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.ndd-detent output{font-variant-numeric:tabular-nums;font-size:1.8em;font-weight:530;letter-spacing:-.05em}
.ndd-detent small{opacity:.72;font-size:.58em;margin-left:.25em}
.ndd-detent svg{display:block;width:100%;height:50px;overflow:visible}
.ndd-detent line{stroke:currentColor;stroke-width:1.45;vector-effect:non-scaling-stroke;stroke-linecap:round;transform-origin:bottom}
.ndd-detent line[data-active=true]{stroke:var(--ndd-accent,#ff731b);stroke-width:2.8}
.ndd-detent input{position:absolute;bottom:.65em;left:1em;width:calc(100% - 2em);height:60px;margin:0;font:inherit;opacity:0;cursor:ew-resize;touch-action:pan-y;appearance:none}
.ndd-detent input::-webkit-slider-thumb{appearance:none;width:7px;height:42px}
.ndd-detent input::-moz-range-thumb{width:7px;height:42px;border:0}
.ndd-detent:has(input:focus-visible){outline:3px solid var(--ndd-accent,#ff731b);outline-offset:4px}
.ndd-detent:has(input:disabled){opacity:.52}
.ndd-detent input:disabled{cursor:default}
@media(prefers-reduced-motion:no-preference){.ndd-detent line{transition:transform .18s cubic-bezier(.22,.67,.33,1.45),stroke .15s,opacity .18s}}
`

export function DetentSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  disabled = false,
  className = "",
  style,
}: DetentSliderProps) {
  const id = useId()
  const low = Number.isFinite(min) ? min : 0
  const high = Number.isFinite(max) && max > low ? max : low + 1
  const interval = step > 0 && Number.isFinite(step) ? step : 1
  const range = high - low
  const steps = Math.floor(range / interval + 1e-9)
  const nearest = Math.round(((Number.isFinite(value) ? value : low) - low) / interval)
  const current = Number((low + Math.max(0, Math.min(steps, nearest)) * interval).toPrecision(12))
  const count = Math.min(44, Math.max(1, steps))
  const at = ((current - low) / range) * count
  return (
    <div className={"ndd-detent " + className} style={style}>
      <style>{rules}</style>
      <span>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>
          {current}
          <small>{unit}</small>
        </output>
      </span>
      <svg viewBox="0 0 300 50" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: count + 1 }, (_, i) => {
          const d = Math.abs(at - i),
            peak = Number(Math.exp(-d * d * 0.12).toFixed(4)),
            x = (i * 300) / count
          return (
            <line
              key={i}
              x1={x}
              x2={x}
              y1={i % 5 === 0 ? 30 : 37}
              y2="48"
              data-active={Math.round(at) === i}
              style={{
                transform: "scaleY(" + (1 + peak * (i % 5 === 0 ? 1.15 : 2.15)) + ")",
                opacity: 0.32 + 0.68 * peak,
              }}
            />
          )
        })}
      </svg>
      <input
        id={id}
        type="range"
        min={low}
        max={high}
        step={interval}
        value={current}
        disabled={disabled}
        aria-valuetext={(current + " " + unit).trim()}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
    </div>
  )
}
