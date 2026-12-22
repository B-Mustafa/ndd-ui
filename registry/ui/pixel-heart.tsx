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
import { forwardRef, type ComponentPropsWithoutRef } from "react"

export type PixelHeartProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "aria-pressed" | "children"
> & {
  liked: boolean
  count: number
  label?: string
}
const rules = `
.ndd-heart {
  font: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.75em;
  min-height: 48px;
  color: var(--ndd-fg, #fff4ed);
  background: var(--ndd-surface, #211e22);
  border-radius: var(--ndd-radius, 13px);
  border: 1px solid #80728066;
  cursor: pointer;
  padding: var(--ndd-space, 0.74em) 1.26em;
  outline-offset: 5px;
  box-shadow:
    inset 0 2px #ffffff14,
    0 3px 0 #100c14,
    0 6px 10px #240d2224;
}
.ndd-heart:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.ndd-heart svg {
  display: block;
  width: 1.65em;
  height: 1.5em;
  overflow: visible;
  color: var(--ndd-accent, #ff5368);
}
.ndd-heart .ndd-heart-inside {
  transform: scaleY(0);
  transform-origin: bottom;
  transform-box: fill-box;
}
.ndd-heart[aria-pressed="true"] .ndd-heart-inside {
  transform: scaleY(1);
}
.ndd-heart .ndd-heart-count {
  font:
    600 1em/1.25 ui-monospace,
    monospace;
  font-variant-numeric: tabular-nums;
  display: flex;
  direction: ltr;
  overflow: hidden;
  height: 1.25em;
}
.ndd-heart .ndd-heart-digit {
  display: block;
  width: 1ch;
}
.ndd-heart .ndd-heart-strip {
  display: flex;
  flex-direction: column;
}
.ndd-heart .ndd-heart-strip span {
  height: 1.25em;
}
.ndd-heart .ndd-heart-rays rect {
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .ndd-heart:enabled:is(:hover, :focus-visible) svg {
    transform: scale(1.12);
  }
  .ndd-heart:enabled:active {
    transform: translateY(2px);
    box-shadow: 0 1px 0 #100c14;
  }
  .ndd-heart svg {
    transition: transform 0.25s cubic-bezier(0.3, 1.9, 0.4, 1);
  }
  .ndd-heart .ndd-heart-inside {
    transition: transform 0.24s steps(7);
  }
  .ndd-heart .ndd-heart-strip {
    transition: transform 0.48s cubic-bezier(0.2, 0.74, 0.2, 1.055);
  }
  .ndd-heart:enabled[aria-pressed="true"] .ndd-heart-rays rect {
    animation: ndd-heart-pop 0.57s steps(7) both;
  }
  @keyframes ndd-heart-pop {
    0% {
      opacity: 0;
      transform: translateY(0);
    }
    18%,
    55% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translateY(-4px);
    }
  }
}
`

export const PixelHeart = forwardRef<HTMLButtonElement, PixelHeartProps>(function PixelHeart(
  { liked, count, label = "Like", type = "button", className = "", ...props },
  ref,
) {
  const value = Number.isFinite(count)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(count)))
    : 0
  const digits = value.toLocaleString("en-US")
  return (
    <>
      <style>{rules}</style>
      <button
        aria-label={label + ", " + digits}
        {...props}
        ref={ref}
        type={type}
        className={"ndd-heart " + className}
        aria-pressed={liked}
      >
        <svg viewBox="0 0 13 12" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges">
          <path
            fillRule="evenodd"
            d="M2 1h3v1h1v1h1V2h1V1h3v1h1v1h1v3h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7H1V6H0V3h1V2h1ZM2 3v1H1v1h1v1h1v1h1v1h1v1h1v1h1V9h1V8h1V7h1V6h1V5h1V4h-1V3h-1V2H9v1H8v1H5V3H4V2H3v1Z"
          />
          <g className="ndd-heart-inside">
            <path d="M2 3V2h3v1h1v1h1V3h1V2h3v1h1v3h-1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8H3V7H2V6H1V3Z" />
            <path fill="white" opacity=".88" d="M2 4h1V3h1v1H3v1H2Z" />
          </g>
          <g className="ndd-heart-rays">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 6.5 6.5)`}>
                <rect x={6} y={-1} width={1} height={1} />
              </g>
            ))}
          </g>
        </svg>
        <span className="ndd-heart-count" aria-hidden="true">
          {[...digits].map((d, i) => {
            const place = digits.length - i - 1
            return d === "," ? (
              <span key={place}>,</span>
            ) : (
              <span key={place} className="ndd-heart-digit">
                <span
                  className="ndd-heart-strip"
                  style={{
                    transform: `translateY(-${Number(d) * 10}%)`,
                    transitionDelay: Math.min(place, 5) * 42 + "ms",
                  }}
                >
                  {Array.from({ length: 10 }, (_, n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
            )
          })}
        </span>
      </button>
    </>
  )
})
