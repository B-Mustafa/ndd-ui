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
import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react"

export type CarbonCopyProps = Omit<ComponentPropsWithoutRef<"button">, "children"> & {
  text: string
  label?: string
  copiedLabel?: string
  errorLabel?: string
  onResult?: (copied: boolean) => void
}

const rules = `
.ndd-carbon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.7em;
  min-height: 48px;
  padding: var(--ndd-space, 0.72em) 1.25em;
  cursor: pointer;
  outline-offset: 4px;
  font: inherit;
  font-weight: 540;
  letter-spacing: -0.03em;
  background: var(--ndd-accent, #5636cc);
  color: var(--ndd-on-accent, #fff);
  border-radius: var(--ndd-radius, 14px);
  border: 1px solid #130d411c;
  box-shadow:
    inset 0 1.5px #ffffff55,
    inset 0 -2px #1f04363b,
    0 4px 9px #21045a24;
}
.ndd-carbon:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ndd-carbon .ndd-copy-papers {
  position: relative;
  width: 1.65em;
  height: 1.5em;
}
.ndd-carbon .ndd-copy-papers span {
  position: absolute;
  top: 0.14em;
  left: 0.25em;
  width: 0.98em;
  height: 1.24em;
  border-radius: 0.19em;
  background: currentColor;
  transform-origin: center bottom;
}
.ndd-carbon .ndd-copy-papers span:first-child {
  opacity: 0.52;
  transform: rotate(-13deg) translate(-0.08em, -0.14em);
}
.ndd-carbon .ndd-copy-papers span:last-child {
  transform: rotate(9deg) translate(0.14em);
  color: inherit;
}
.ndd-carbon .ndd-copy-papers svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: var(--ndd-accent, #5636cc);
}
.ndd-carbon .ndd-copy-papers path {
  opacity: 0;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}
.ndd-carbon .ndd-copy-papers path:first-child {
  opacity: 1;
  stroke-dashoffset: 0;
}
.ndd-carbon .ndd-copy-text {
  display: grid;
  overflow: hidden;
  line-height: 1.34;
  text-align: center;
}
.ndd-carbon .ndd-copy-text span {
  grid-area: 1/1;
}
.ndd-carbon [aria-hidden="true"].ndd-copy-label {
  visibility: hidden;
}
.ndd-carbon:is([data-copy="done"], [data-copy="error"]) .ndd-copy-papers span {
  transform: translateX(0.1em);
}
.ndd-carbon:is([data-copy="done"], [data-copy="error"]) .ndd-copy-papers path:first-child {
  opacity: 0;
}
.ndd-carbon[data-copy="done"] .ndd-copy-papers path:nth-child(2),
.ndd-carbon[data-copy="error"] .ndd-copy-papers path:last-child {
  opacity: 1;
  stroke-dashoffset: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .ndd-carbon .ndd-copy-papers span {
    transition: transform 0.37s cubic-bezier(0.14, 0.98, 0.22, 1.35);
  }
  .ndd-carbon[data-copy="idle"]:enabled:is(:hover, :focus-visible)
    .ndd-copy-papers
    span:first-child {
    transform: rotate(-23deg) translate(-0.15em, -0.2em);
  }
  .ndd-carbon[data-copy="idle"]:enabled:is(:hover, :focus-visible)
    .ndd-copy-papers
    span:last-child {
    transform: rotate(16deg) translate(0.25em);
  }
  .ndd-carbon[data-copy="writing"] .ndd-copy-papers span:last-child {
    transform: translate(0.3em, -0.2em);
  }
  .ndd-carbon .ndd-copy-papers path:not(:first-child) {
    transition: stroke-dashoffset 0.28s 0.1s;
  }
  .ndd-carbon:is([data-copy="done"], [data-copy="error"]) .ndd-copy-label[aria-hidden="false"] {
    animation: ndd-copy-in 0.38s cubic-bezier(0.22, 0.88, 0.24, 1);
  }
  @keyframes ndd-copy-in {
    from {
      transform: translateY(100%);
      opacity: 0;
    }
  }
  .ndd-carbon:enabled:active {
    transform: scale(0.96);
  }
}
`
export const CarbonCopy = forwardRef<HTMLButtonElement, CarbonCopyProps>(function CarbonCopy(
  {
    text,
    label = "Copy",
    copiedLabel = "Copied",
    errorLabel = "Try again",
    onResult,
    onClick,
    type = "button",
    className = "",
    ...props
  },
  ref,
) {
  const [state, set] = useState<"idle" | "writing" | "done" | "error">("idle")
  const generation = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    set("idle")
    return () => {
      generation.current++
      clearTimeout(timer.current)
    }
  }, [text])

  const visible = state === "done" ? 1 : state === "error" ? 2 : 0
  return (
    <>
      <style>{rules}</style>
      <button
        {...props}
        type={type}
        ref={ref}
        className={"ndd-carbon " + className}
        data-copy={state}
        aria-busy={state === "writing"}
        onClick={async (event) => {
          onClick?.(event)
          if (event.defaultPrevented || state === "writing") return
          const id = ++generation.current
          clearTimeout(timer.current)
          set("writing")
          let success = false
          try {
            await navigator.clipboard.writeText(text)
            success = true
          } catch {
            /* The browser can deny clipboard access even over HTTPS. */
          }
          if (generation.current !== id) return
          set(success ? "done" : "error")
          timer.current = setTimeout(() => set("idle"), 2000)
          onResult?.(success)
        }}
      >
        <span className="ndd-copy-papers" aria-hidden="true">
          <span />
          <span>
            <svg
              viewBox="0 0 18 22"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path pathLength={1} d="M4 7h10M4 11h10M4 15h5" />
              <path pathLength={1} d="M3.7 11.4 7.6 15l6.8-8" />
              <path pathLength={1} d="M9 6v6m0 4h.1" />
            </svg>
          </span>
        </span>
        <span className="ndd-copy-text" aria-live="polite" aria-atomic="true">
          {[label, copiedLabel, errorLabel].map((line, i) => (
            <span key={i} className="ndd-copy-label" aria-hidden={i !== visible}>
              {line}
            </span>
          ))}
        </span>
      </button>
    </>
  )
})
