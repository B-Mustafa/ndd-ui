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
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react"

export interface MotionTabsProps {
  label: string
  items: readonly { id: string; label: string; content: ReactNode }[]
  /** Keep one panel mounted when presenting different data in the same view. */
  sharedPanel?: boolean
  initialId?: string
  onSelect?: (id: string) => void
  className?: string
  style?: CSSProperties
}

/** Pass stable unique IDs and short labels. Hidden panels preserve their state. */
export function MotionTabs({
  items,
  label,
  initialId,
  sharedPanel = false,
  onSelect,
  className,
  style,
}: MotionTabsProps) {
  const base = useId()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(initialId ?? items[0]?.id)
  const current = Math.max(
    0,
    items.findIndex((item) => item.id === active),
  )
  if (!items.length) return null
  function choose(next: number, focus = false) {
    if (focus) buttons.current[next]?.focus()
    if (next === current) return
    setActive(items[next].id)
    onSelect?.(items[next].id)
  }
  const panelId = (i: number) => base + "-panel-" + (sharedPanel ? "shared" : i)
  return (
    <div className={className} style={{ width: "100%", ...style }}>
      <style>
        {
          ".ndd-motion-tabs-highlight:dir(rtl){--ndd-shift:-1}@media (prefers-reduced-motion: no-preference){.ndd-motion-tabs-highlight{transition:transform 260ms cubic-bezier(.2,.8,.2,1)}}"
        }
      </style>
      <div
        style={{
          overflowX: "auto",
          borderRadius: "var(--ndd-radius,14px)",
          background: "var(--ndd-tabs-track, #19191c)",
          padding: 5,
        }}
      >
        <div
          role="tablist"
          aria-label={label}
          style={{
            position: "relative",
            isolation: "isolate",
            display: "grid",
            gridTemplateColumns: "repeat(" + items.length + ",minmax(0,1fr))",
            minWidth: items.length * 60,
          }}
        >
          <span
            className="ndd-motion-tabs-highlight"
            aria-hidden="true"
            style={{
              position: "absolute",
              insetBlock: 0,
              insetInlineStart: 0,
              width: 100 / items.length + "%",
              borderRadius: "max(0px, calc(var(--ndd-radius, 15px) - 5px))",
              background: "var(--ndd-tabs-pill, #f6f6f7)",
              transform: "translateX(calc(var(--ndd-shift, 1) * " + current * 100 + "%))",
              zIndex: -1,
            }}
          />
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              id={base + "-tab-" + i}
              role="tab"
              aria-selected={i === current}
              aria-controls={panelId(i)}
              tabIndex={i === current ? 0 : -1}
              ref={(el) => {
                buttons.current[i] = el
              }}
              onClick={() => choose(i)}
              onKeyDown={(e) => {
                const keys = ["ArrowLeft", "ArrowRight", "Home", "End"]
                if (!keys.includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return
                e.preventDefault()
                const rtl = getComputedStyle(e.currentTarget).direction === "rtl"
                const step = (e.key === "ArrowLeft") !== rtl ? -1 : 1
                choose(
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? items.length - 1
                      : (i + step + items.length) % items.length,
                  true,
                )
              }}
              style={{
                background: "transparent",
                border: "none",
                borderRadius: "max(0px, calc(var(--ndd-radius, 15px) - 5px))",
                padding: "var(--ndd-space,10px) 4px",
                minHeight: 40,
                font: "inherit",
                fontSize: ".85em",
                lineHeight: 1.25,
                opacity: 1,
                fontWeight: 550,
                color:
                  i === current
                    ? "var(--ndd-tabs-active, #131315)"
                    : "var(--ndd-tabs-text, #c6c6cb)",
                cursor: "pointer",
                overflowWrap: "anywhere",
                outlineOffset: 1,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {(sharedPanel ? [items[current]] : items).map((item, index) => {
        const i = sharedPanel ? current : index
        return (
          <div
            key={panelId(i)}
            hidden={i !== current}
            role="tabpanel"
            tabIndex={0}
            id={panelId(i)}
            aria-labelledby={base + "-tab-" + i}
            style={{ marginTop: 18 }}
          >
            {item.content}
          </div>
        )
      })}
    </div>
  )
}
