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
import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  useId,
  type ComponentPropsWithoutRef,
  type CSSProperties,
} from "react"

type Phase = "idle" | "pending" | "success" | "error"
export type DeleteButtonProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "children" | "type" | "onClick" | "onError"
> & {
  /** Milliseconds to hold before committing, clamped to 400–10000. */
  holdDuration?: number
  /** Resolve only after deletion. Reject on failure to allow a retry. */
  onDelete: () => Promise<void>
  onError?: (reason: unknown) => void
  labels?: Partial<Record<Phase, string>>
  /** Leave unset to keep a completed action locked. Use a new key for a different item. */
  resetAfter?: number
}
const words = {
  idle: "Hold to delete",
  pending: "Deleting…",
  success: "Deleted",
  error: "Hold to retry",
}
const rules = `
.ndd-delete {
  --surface: #351f27;
  --fill: var(--ndd-danger, #c62132);
  isolation:isolate;
  touch-action:none; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none;
  box-sizing: border-box;
  position: relative;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: .7em;
  padding: var(--ndd-space, .78em) 1.4em;
  min-height: 56px;
  border: 1px solid #450b123d;
  border-radius: var(--ndd-radius, .9em);
  background: linear-gradient(170deg, #ffffff12, transparent 56%, #20040914), var(--surface);
  box-shadow: inset 0 1.5px #ffffff57, inset 0 -1px #0002, 0 3px color-mix(in srgb, var(--surface) 65%, black),
    0 8px 14px -6px color-mix(in srgb, var(--surface) 56%, transparent);
  font: inherit;
  line-height: 1.25;
  font-weight: 620;
  letter-spacing: -.025em;
  color: #fff;
  cursor: pointer;
  overflow: hidden;
  outline-offset: 6px;
}
.ndd-delete::before {
  content:""; position:absolute; inset:0; z-index:-1;
  background:var(--fill); border-right:2px solid #ffada5;
  transform-origin:left; transform:scaleX(0);
}
.ndd-delete[data-holding=true]::before {
  animation:ndd-confirm var(--hold-time) linear forwards;
}
@keyframes ndd-confirm { to { transform:scaleX(1) } }
.ndd-delete:is([data-phase=idle],[data-phase=error]) .ndd-delete-slot { fill:var(--fill) }
.ndd-delete[data-holding=true] .ndd-delete-page { transform:translateY(2px) }
.ndd-delete:disabled { opacity:.5; cursor:not-allowed }
.ndd-delete[data-phase=success] { --surface: var(--ndd-success, #107253); cursor:default }
.ndd-delete[data-phase=pending] { --surface: #322d33; cursor:progress }
.ndd-delete[data-phase=pending]::after {
  content:""; position:absolute; inset:auto 0 0; height:3px;
  background:repeating-linear-gradient(115deg,#ffaca0 0 5px,transparent 5px 10px) 0 0 / 22px 100%;
}
.ndd-delete .ndd-delete-label { display:grid; overflow:hidden }
.ndd-delete .ndd-delete-label span { grid-area:1/1; visibility:hidden }
.ndd-delete .ndd-delete-label [aria-hidden=false] { visibility:visible }
.ndd-delete svg { width:1.7em; height:1.7em; flex-shrink:0; overflow:visible }
.ndd-delete .ndd-delete-page { transform-origin:16px 17px }
.ndd-delete .ndd-delete-slot { fill:var(--surface) }
.ndd-delete .ndd-strips { opacity:0 }
.ndd-delete[data-phase=pending] .ndd-strips { opacity:1 }
@media (prefers-reduced-motion: no-preference) {
  .ndd-delete { transition:transform .2s, box-shadow .2s, background-color .28s }
  .ndd-delete[data-holding=true]::before {
    background:repeating-linear-gradient(-50deg,#ffffff11 0 7px,transparent 7px 14px), var(--fill);
    box-shadow:inset -8px 0 14px #ffb4a450;
  }
  .ndd-delete:enabled[aria-disabled=false]:active { transform:translateY(2px) scale(.98) }
  .ndd-delete .ndd-delete-page { transition:transform .3s cubic-bezier(.2,.95,.38,1.5) }
  .ndd-delete[data-phase=idle][data-holding=false]:enabled:is(:hover,:focus-visible) .ndd-delete-page {
    transform:translate(0,-3px) rotate(-11deg)
  }
  .ndd-delete[data-phase=pending] .ndd-delete-page { animation: ndd-feed 1s ease infinite }
  .ndd-delete[data-phase=pending]::after { animation:ndd-tread .5s linear infinite }
  .ndd-delete[data-phase=pending] .ndd-strips path { animation:ndd-shred 1s ease-in infinite both }
  .ndd-delete .ndd-delete-check { animation:ndd-draw .46s ease-out both; stroke-dasharray:1 }
  .ndd-delete:not([data-phase=idle]) .ndd-delete-label [aria-hidden=false] {
    animation: ndd-delete-in .33s cubic-bezier(.18,.88,.26,1) both
  }
  .ndd-delete[data-phase=error] svg { animation:ndd-shake .35s ease }
  @keyframes ndd-tread { to { background-position:22px 0 } }
  @keyframes ndd-feed {
    0% { transform:translateY(-3px) }
    54%,65% { transform:translateY(14px) }
    66% { opacity:0; transform:translateY(14px) }
    67% { opacity:0; transform:translateY(-9px) }
    95%,100% { opacity:1; transform:translateY(-3px) }
  }
  @keyframes ndd-shred {
    0%,14% { transform: translateY(-6px); opacity:0 }
    30%,54% { opacity:1 }
    84%,100% { transform:translateY(10px); opacity:0 }
  }
  @keyframes ndd-draw { from { stroke-dashoffset:1 } to { stroke-dashoffset:0 } }
  @keyframes ndd-delete-in { from { opacity:0; transform:translateY(90%) } }
  @keyframes ndd-shake { 25%,75% { transform:translateX(-2px) } 50% { transform:translateX(3px) } }
}
`

export const DeleteButton = forwardRef<HTMLButtonElement, DeleteButtonProps>(function DeleteButton(
  {
    onDelete,
    onError,
    labels,
    resetAfter,
    holdDuration = 1200,
    className = "",
    disabled,
    style,
    ...props
  },
  ref,
) {
  const [phase, setPhase] = useState<Phase>("idle")
  const [holding, setHolding] = useState(false)
  const hint = useId()
  const duration = Number.isFinite(holdDuration)
    ? Math.min(10000, Math.max(400, holdDuration))
    : 1200
  const press = useRef<{ input: number | string; timer: ReturnType<typeof setTimeout> } | null>(
    null,
  )
  const locked = useRef(false)
  const active = useRef(true)
  function cancel(input?: number | string) {
    if (!press.current || (input !== undefined && input !== press.current.input)) return
    clearTimeout(press.current.timer)
    press.current = null
    if (active.current) setHolding(false)
  }

  useEffect(() => {
    active.current = true
    const stop = () => cancel()
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancel()
    }
    window.addEventListener("blur", stop)
    window.addEventListener("keydown", escape)
    document.addEventListener("visibilitychange", stop)
    return () => {
      active.current = false
      cancel()
      window.removeEventListener("blur", stop)
      window.removeEventListener("keydown", escape)
      document.removeEventListener("visibilitychange", stop)
    }
  }, [])
  useEffect(() => {
    cancel()
  }, [disabled, duration])

  function begin(input: number | string) {
    if (disabled || press.current || locked.current) return
    setHolding(true)
    press.current = {
      input,
      timer: setTimeout(() => {
        if (!press.current || !active.current) return
        cancel()
        if (!document.hidden) void remove()
      }, duration),
    }
  }
  useEffect(() => {
    if (phase !== "success" || !resetAfter || resetAfter <= 0 || !Number.isFinite(resetAfter))
      return
    const timer = setTimeout(() => {
      locked.current = false
      setPhase("idle")
    }, resetAfter)
    return () => clearTimeout(timer)
  }, [phase, resetAfter])

  async function remove() {
    if (disabled || locked.current) return
    locked.current = true
    setPhase("pending")
    try {
      await onDelete()
      if (active.current) setPhase("success")
    } catch (reason) {
      if (!active.current) return
      locked.current = false
      setPhase("error")
      onError?.(reason)
    }
  }

  return (
    <>
      <style>{rules}</style>
      <button
        {...props}
        ref={ref}
        type="button"
        aria-describedby={[props["aria-describedby"], hint].filter(Boolean).join(" ")}
        style={{ ...style, "--hold-time": duration + "ms" } as CSSProperties}
        data-holding={holding}
        onContextMenu={(e) => {
          props.onContextMenu?.(e)
          e.preventDefault()
        }}
        onPointerDown={(e) => {
          props.onPointerDown?.(e)
          if (
            e.defaultPrevented ||
            e.button !== 0 ||
            e.isPrimary === false ||
            disabled ||
            locked.current ||
            press.current
          )
            return
          e.currentTarget.focus({ preventScroll: true })
          e.currentTarget.setPointerCapture(e.pointerId)
          begin(e.pointerId)
        }}
        onPointerMove={(e) => {
          props.onPointerMove?.(e)
          if (press.current?.input !== e.pointerId) return
          const box = e.currentTarget.getBoundingClientRect()
          if (
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            cancel(e.pointerId)
        }}
        onPointerUp={(e) => {
          cancel(e.pointerId)
          props.onPointerUp?.(e)
        }}
        onPointerCancel={(e) => {
          cancel(e.pointerId)
          props.onPointerCancel?.(e)
        }}
        onLostPointerCapture={(e) => {
          cancel(e.pointerId)
          props.onLostPointerCapture?.(e)
        }}
        onBlur={(e) => {
          cancel()
          props.onBlur?.(e)
        }}
        onKeyDown={(e) => {
          props.onKeyDown?.(e)
          if (e.defaultPrevented || (e.key !== " " && e.key !== "Enter")) return
          e.preventDefault()
          if (!e.repeat) begin(e.key)
        }}
        onKeyUp={(e) => {
          cancel(e.key)
          props.onKeyUp?.(e)
        }}
        disabled={disabled}
        aria-disabled={!!disabled || phase === "pending" || phase === "success"}
        aria-busy={phase === "pending"}
        data-phase={phase}
        className={("ndd-delete " + className).trim()}
      >
        <svg
          viewBox="0 0 32 32"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {phase === "success" ? (
            <path
              className="ndd-delete-check"
              pathLength="1"
              d="M4 16.5l8.2 8L28 7.8"
              strokeWidth="3.5"
            />
          ) : phase === "error" ? (
            <path d="M5 5v8h8M5 13a11.5 11.5 0 1 1 1.7 10" />
          ) : (
            <>
              <g className="ndd-strips" strokeWidth="2.8">
                {[9, 13.7, 18.3, 23].map((x, i) => (
                  <path
                    key={x}
                    style={{ animationDelay: [0.13, 0, 0.18, 0.06][i] + "s" }}
                    d={`M${x} 22v7`}
                  />
                ))}
              </g>
              <svg
                x="0"
                y="-7"
                width="32"
                height="24"
                viewBox="0 -7 32 24"
                overflow="hidden"
                style={{ width: 32, height: 24, overflow: "hidden" }}
              >
                <g className="ndd-delete-page">
                  <path d="M8 19V3H19L24 8V19M18 4v5h5" />
                  <path d="M12 12h5" strokeWidth="1.8" />
                </g>
              </svg>
              <rect className="ndd-delete-slot" x="3" y="16" width="26" height="7" rx="2" />
              <path d="M23 19.5h1" strokeWidth="2" />
              {phase === "idle" && <path d="M9 24v5h14v-5" />}
            </>
          )}
        </svg>
        <span className="ndd-delete-label" aria-live="polite" aria-atomic="true">
          {(Object.keys(words) as Phase[]).map((key) => (
            <span key={key} aria-hidden={key !== phase}>
              {labels?.[key] ?? words[key]}
            </span>
          ))}
        </span>
      </button>
      <span id={hint} hidden>
        Hold the button, Space or Enter for {duration / 1000} seconds. Release early or press Escape
        to cancel.
      </span>
    </>
  )
})
