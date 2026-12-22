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
import { forwardRef, useState, type ComponentPropsWithoutRef } from "react"

export type RelayButtonProps = ComponentPropsWithoutRef<"button"> & {
  /** Optional current page or step, supplied by the parent. */
  step?: number
}

const rules = `
.ndd-relay {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 1.25em;
  min-height: 48px;
  padding: var(--ndd-space, 0.55em) 1em var(--ndd-space, 0.55em) 1.25em;
  border: none;
  border-radius: var(--ndd-radius, 99px);
  background: var(--ndd-accent, #d4ff55);
  color: var(--ndd-on-accent, #172008);
  font: inherit;
  font-weight: 600;
  letter-spacing: -0.035em;
  box-shadow:
    inset 0 1px 1px #fff7,
    inset 0 -2px 1px #0002,
    0 3px 6px #0001;
  cursor: pointer;
  outline-offset: 4px;
}
.ndd-relay:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ndd-relay .ndd-relay-track {
  width: 3.25em;
  display: block;
  overflow: hidden;
}
.ndd-relay:dir(rtl) .ndd-relay-track {
  transform: scaleX(-1);
}
.ndd-relay .ndd-relay-track svg {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
}
.ndd-relay .ndd-relay-step {
  display: grid;
  place-items: center;
  height: 1.25em;
  overflow: hidden;
  font:
    550 0.81em/1.25 ui-monospace,
    monospace;
  letter-spacing: -0.035em;
  border-inline-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
  padding-inline-start: 1em;
}
@media (prefers-reduced-motion: no-preference) {
  .ndd-relay {
    transition: transform 0.2s;
  }
  .ndd-relay:enabled:active {
    transform: scale(0.96);
  }
  .ndd-relay [data-fired] .ndd-relay-train {
    animation: ndd-relay-fire 0.6s cubic-bezier(0.23, 0.75, 0.19, 1);
  }
  .ndd-relay:enabled:is(:hover, :focus-visible) .ndd-relay-train path {
    animation: ndd-relay-flash 0.36s ease-out;
  }
  .ndd-relay [data-fired] .ndd-relay-number {
    animation: ndd-relay-step 0.34s cubic-bezier(0.16, 0.82, 0.3, 1);
  }
  @keyframes ndd-relay-fire {
    0% {
      transform: translateX(-100%);
    }
    68% {
      transform: translateX(6%);
    }
  }
  @keyframes ndd-relay-flash {
    45% {
      opacity: 1;
    }
  }
  @keyframes ndd-relay-step {
    from {
      transform: translateY(102%);
    }
  }
}
`

export const RelayButton = forwardRef<HTMLButtonElement, RelayButtonProps>(function RelayButton(
  { type = "button", children = "Next", step, onClick, className = "", ...props },
  ref,
) {
  const [run, trigger] = useState(0)
  return (
    <>
      <style>{rules}</style>
      <button
        {...props}
        ref={ref}
        type={type}
        className={"ndd-relay " + className}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) trigger((n) => n + 1)
        }}
      >
        <span>{children}</span>
        <span
          key={run}
          data-fired={run || undefined}
          aria-hidden="true"
          style={{ display: "contents" }}
        >
          {step != null && (
            <span className="ndd-relay-step">
              <span className="ndd-relay-number">{String(step).padStart(2, "0")}</span>
            </span>
          )}
          <span className="ndd-relay-track">
            <svg viewBox="0 0 56 22" fill="currentColor">
              <g className="ndd-relay-train">
                {[0, 56].map((offset) => (
                  <g key={offset} transform={`translate(${offset} 0)`}>
                    {[0.16, 0.32, 0.55, 0.76, 1].map((opacity, i) => (
                      <path
                        key={i}
                        transform={`translate(${i * 9} 0)`}
                        opacity={opacity}
                        style={{ animationDelay: i * 42 + "ms" }}
                        d="M1 1h7l10 10L8 21H1l10-10Z"
                      />
                    ))}
                  </g>
                ))}
              </g>
            </svg>
          </span>
        </span>
      </button>
    </>
  )
})
