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

export type TapeButtonProps = Omit<ComponentPropsWithoutRef<"button">, "aria-pressed"> & {
  playing: boolean
}

const rules = `
.ndd-tape {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.95em;
  font: inherit;
  letter-spacing: -0.026em;
  font-weight: 610;
  line-height: 1.26;
  color: var(--ndd-fg, #22221f);
  background: linear-gradient(#fff4, transparent 54%, #0000000c), var(--ndd-surface, #f2f1eb);
  padding: var(--ndd-space, 0.66em) 1.12em var(--ndd-space, 0.66em) 0.72em;
  border: 1px solid #26252042;
  border-radius: var(--ndd-radius, 12px);
  min-height: 48px;
  cursor: pointer;
  outline-offset: 6px;
  box-shadow:
    inset 0 1px #fff9,
    0 1px #adaca5,
    0 2px #9b9a91,
    0 3px #7f7e77,
    0 4px #383732,
    0 8px 16px #0a0c1430;
}
.ndd-tape:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.ndd-tape .ndd-tape-window {
  color: var(--ndd-accent, #ff652b);
  width: 4.1em;
  height: auto;
  display: block;
}
.ndd-tape .ndd-tape-reel {
  transform-origin: center;
  transform-box: fill-box;
}
.ndd-tape .ndd-tape-meter rect {
  transform-origin: bottom;
  transform-box: fill-box;
  transform: scaleY(0.22);
  opacity: 0.68;
}
.ndd-tape[aria-pressed="true"] .ndd-tape-meter rect {
  transform: scaleY(1);
  opacity: 1;
}
.ndd-tape .ndd-tape-symbol {
  width: 0.74em;
  height: 0.74em;
  background: currentColor;
  clip-path: polygon(12% 0, 98% 50%, 12% 100%);
}
.ndd-tape[aria-pressed="true"] .ndd-tape-symbol {
  clip-path: inset(4% round 1px);
}
@media (prefers-reduced-motion: no-preference) {
  .ndd-tape {
    transition:
      transform 0.18s,
      box-shadow 0.18s;
  }
  .ndd-tape:enabled:active {
    transform: translateY(3px);
    box-shadow:
      0 1px #383732,
      0 4px 6px #0a0c1430;
  }
  .ndd-tape[aria-pressed="true"] .ndd-tape-reel {
    animation: ndd-tape-wind 1.7s linear infinite;
  }
  .ndd-tape[aria-pressed="true"] .ndd-tape-meter rect {
    animation: ndd-tape-level 0.53s ease-in-out infinite alternate;
  }
  .ndd-tape[aria-pressed="false"]:enabled:is(:hover, :focus-visible) .ndd-tape-reel {
    transform: rotate(56deg);
    transition: transform 0.54s cubic-bezier(0.22, 0.7, 0.2, 1.33);
  }
  @keyframes ndd-tape-wind {
    to {
      transform: rotate(-360deg);
    }
  }
  @keyframes ndd-tape-level {
    0%,
    68% {
      transform: scaleY(0.36);
    }
    38%,
    100% {
      transform: scaleY(1);
    }
  }
}
`

export const TapeButton = forwardRef<HTMLButtonElement, TapeButtonProps>(function TapeButton(
  { type = "button", playing, children = "Playback", className = "", ...props },
  ref,
) {
  return (
    <>
      <style>{rules}</style>
      <button
        {...props}
        ref={ref}
        type={type}
        aria-pressed={playing}
        className={"ndd-tape " + className}
      >
        <svg aria-hidden="true" viewBox="0 0 78 36" className="ndd-tape-window">
          <rect width="78" height="36" rx="7" fill="#989894" />
          <rect width="78" height="34" rx="7" fill="#151619" />
          <path d="M2 11h74v12H2Z" fill="currentColor" opacity=".85" />
          <rect x="7" y="7" width="64" height="20" rx="10" fill="#0b0b0d" />
          {[17, 61].map((x) => (
            <g key={x} transform={`translate(${x} 17)`}>
              <circle r="12" fill="#2d292b" stroke="#0b0b0d" strokeWidth="2" />
              <g className="ndd-tape-reel">
                <circle r="8.5" fill="#f3ead8" />
                <circle r="5" fill="#212226" />
                {Array.from({ length: 6 }, (_, i) => (
                  <path
                    key={i}
                    d="M-1-6h2v2.8h-2Z"
                    fill="#f3ead8"
                    transform={`rotate(${i * 60})`}
                  />
                ))}
                <circle cy="-6.7" r="1.2" fill="#e34a13" />
              </g>
            </g>
          ))}
          <g className="ndd-tape-meter" fill="currentColor">
            {[6, 9, 12, 8, 10, 6, 9].map((h, i) => (
              <rect
                key={i}
                x={29 + i * 3}
                y={23 - h}
                width="2"
                height={h}
                style={{
                  animationDelay: -i * 0.17 + "s",
                  animationDuration: 0.39 + i * 0.053 + "s",
                }}
              />
            ))}
          </g>
          <path d="M3 2h72L28 13H3Z" fill="white" opacity=".075" />
        </svg>
        <span>{children}</span>
        <span className="ndd-tape-symbol" aria-hidden="true" />
      </button>
    </>
  )
})
