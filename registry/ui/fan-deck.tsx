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

import { useRef, type CSSProperties, type ReactNode } from "react"

export interface FanDeckProps {
  /** Non-interactive artwork. Each label describes its card to screen readers. */
  items: readonly { id: string; label: string; content: ReactNode }[]
  index: number
  onIndexChange: (index: number) => void
  label?: string
  style?: CSSProperties
  className?: string
}

const css = `
.ndd-deck{box-sizing:border-box;position:relative;display:grid;gap:1.3em;width:100%;padding:1em 0 .5em;justify-items:center;isolation:isolate;color:var(--ndd-fg,inherit);font:500 13px/1.3 var(--ndd-font,system-ui)}
.ndd-deck button{background:none;color:inherit;font:inherit;border:0;padding:0;cursor:pointer;touch-action:pan-y;text-align:left}
.ndd-deck .ndd-stack{position:relative;width:60%;aspect-ratio:1.35;user-select:none;cursor:grab;perspective:650px}
.ndd-deck .ndd-stack:active{cursor:grabbing}
.ndd-stack > span{position:absolute;inset:0;display:grid;box-shadow:0 3px 5px #0003,0 10px 18px -5px #0004;border-radius:var(--ndd-radius,.58em);overflow:hidden;transform-origin:50% 88%;pointer-events:none}
.ndd-stack > span[data-order="1"]{transform:translateX(-14%) rotate(-12deg) scale(.92)}
.ndd-stack > span[data-order="2"]{transform:translateX(14%) rotate(12deg) scale(.92)}
.ndd-stack > span[data-order="0"]{transform:translateX(var(--drag,0px)) rotate(var(--twist,0deg))}
.ndd-deck-controls{display:flex;align-items:center;justify-content:center;gap:1em;font-variant-numeric:tabular-nums}
.ndd-deck-controls button{display:grid;place-items:center;width:2.45em;aspect-ratio:1;border:1px solid currentColor;border-radius:50%}
.ndd-deck button:focus-visible{outline:3px solid var(--ndd-accent,#fc771d);outline-offset:5px}
.ndd-deck button:disabled{cursor:default}
@media(prefers-reduced-motion:no-preference){
 .ndd-stack:not([data-drag]) > span{transition:transform .39s cubic-bezier(.2,.84,.25,1)}
 .ndd-stack > span[data-order="0"]{animation:ndd-deal .38s cubic-bezier(.18,.69,.32,1.1)}
 @keyframes ndd-deal{from{transform:translate(23%,-11%) rotate(12deg)}}
 .ndd-deck-controls button:hover{transform:translateY(-2px)}
}
`

export function FanDeck({
  items,
  index,
  onIndexChange,
  label = "Cards",
  style,
  className = "",
}: FanDeckProps) {
  const pointer = useRef<{ start: number; id: number } | null>(null)
  const suppress = useRef(false)
  const count = items.length
  if (!count) return null
  const current = Math.min(count - 1, Math.max(0, Math.trunc(index) || 0))
  function move(n: number) {
    if (count > 1) onIndexChange((current + n + count) % count)
  }
  function clear(el: HTMLButtonElement) {
    pointer.current = null
    delete el.dataset.drag
    el.style.removeProperty("--drag")
    el.style.removeProperty("--twist")
  }
  return (
    <div role="group" aria-label={label} className={"ndd-deck " + className} style={style}>
      <style>{css}</style>
      <button
        type="button"
        className="ndd-stack"
        disabled={count < 2}
        aria-label={items[current].label + (count > 1 ? ". Show next card" : "")}
        onClick={(e) => {
          if (!suppress.current || e.detail === 0) move(1)
          suppress.current = false
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault()
            move(e.key === "ArrowLeft" ? -1 : 1)
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          pointer.current = { start: e.clientX, id: e.pointerId }
          e.currentTarget.setPointerCapture(e.pointerId)
          suppress.current = false
        }}
        onPointerMove={(e) => {
          const d = pointer.current
          if (!d || d.id !== e.pointerId) return
          const delta = Math.min(90, Math.max(-90, e.clientX - d.start))
          if (Math.abs(delta) > 6) suppress.current = true
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
          e.currentTarget.dataset.drag = ""
          e.currentTarget.style.setProperty("--drag", delta + "px")
          e.currentTarget.style.setProperty("--twist", delta * 0.11 + "deg")
        }}
        onPointerUp={(e) => {
          const d = pointer.current
          if (!d || d.id !== e.pointerId) return
          const dx = e.clientX - d.start
          if (Math.abs(dx) > 30) {
            suppress.current = true
            move(dx < 0 ? 1 : -1)
          }
          clear(e.currentTarget)
        }}
        onLostPointerCapture={(e) => {
          if (pointer.current?.id === e.pointerId) clear(e.currentTarget)
        }}
      >
        {Array.from({ length: Math.min(count, 3) }, (_, i) => {
          const order = Math.min(count, 3) - 1 - i
          const item = items[(current + order) % count]
          return (
            <span aria-hidden="true" key={item.id} data-order={order}>
              {item.content}
            </span>
          )
        })}
      </button>
      {count > 1 && (
        <div className="ndd-deck-controls">
          <button type="button" aria-label="Previous card" onClick={() => move(-1)}>
            ←
          </button>
          <span aria-live="polite" aria-atomic="true" aria-label={items[current].label}>
            {current + 1} / {count}
          </span>
          <button type="button" aria-label="Next card" onClick={() => move(1)}>
            →
          </button>
        </div>
      )}
    </div>
  )
}
