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
import { type CSSProperties } from "react"

export interface StepperProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  className?: string
  style?: CSSProperties
}

/** Controlled whole-number input. Each button supports Enter and Space. */
export function Stepper({
  label,
  value,
  onChange,
  min = 0,
  max = 99,
  disabled = false,
  className,
  style,
}: StepperProps) {
  const floor = Number.isFinite(min) ? Math.ceil(min) : 0
  const ceiling = Math.max(floor, Number.isFinite(max) ? Math.floor(max) : 99)
  const current = Math.max(
    floor,
    Math.min(ceiling, Number.isFinite(value) ? Math.round(value) : floor),
  )
  const action = (delta: number) => {
    const off = disabled || (delta > 0 ? current >= ceiling : current <= floor)
    return (
      <button
        type="button"
        aria-label={(delta > 0 ? "Increase " : "Decrease ") + label}
        disabled={off}
        onClick={() => onChange(current + delta)}
        style={{
          display: "grid",
          placeItems: "center",
          font: "inherit",
          background: "transparent",
          border: 0,
          padding: 0,
          width: 40,
          height: 40,
          color: "inherit",
          opacity: off ? 0.4 : 1,
          cursor: off ? "default" : "pointer",
          outlineOffset: -3,
          borderRadius: "inherit",
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M2 8h12" />
          {delta > 0 && <path d="M8 2v12" />}
        </svg>
      </button>
    )
  }
  return (
    <div
      className={className}
      role="group"
      aria-label={label}
      style={{
        display: "inline-flex",
        alignItems: "center",
        border: "1px solid var(--ndd-line,#8887)",
        borderRadius: "var(--ndd-radius,10px)",
        color: "inherit",
        gap: "calc(var(--ndd-space,8px) / 2)",
        ...style,
      }}
    >
      {action(-1)}
      <output
        aria-label={label}
        aria-live="polite"
        style={{ minWidth: "2ch", fontVariantNumeric: "tabular-nums", textAlign: "center" }}
      >
        {current}
      </output>
      {action(1)}
    </div>
  )
}
