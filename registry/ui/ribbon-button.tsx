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
import { forwardRef, type ComponentPropsWithoutRef, type CSSProperties } from "react"

export type RibbonButtonProps = Omit<ComponentPropsWithoutRef<"button">, "aria-pressed"> & {
  saved: boolean
  ribbonColor?: string
}

const rules = `
.ndd-ribbon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  gap: 1em;
  padding: var(--ndd-space, 0.82em) 1.45em var(--ndd-space, 0.82em) 1.1em;
  font: inherit;
  font-weight: 570;
  letter-spacing: -0.026em;
  border: 1px solid #221a121c;
  border-radius: var(--ndd-radius, 11px);
  color: var(--ndd-fg, #312c25);
  background: var(--ndd-surface, #fffaf0);
  box-shadow:
    inset 0 1px #fff9,
    inset 0 -2px #61370917,
    0 2px 3px #26130022,
    0 8px 14px -6px #30190050;
  cursor: pointer;
  outline-offset: 5px;
}
.ndd-ribbon:disabled {
  cursor: not-allowed;
  opacity: 0.52;
}
.ndd-ribbon .ndd-ribbon-slot {
  width: 1.85em;
  height: 1.46em;
  display: block;
  position: relative;
  border-top: 3px solid #382318;
  border-radius: 2px;
  box-shadow: 0 -1px 1px -1px #593d33;
}
.ndd-ribbon .ndd-ribbon-tail {
  position: absolute;
  top: -2px;
  left: 10%;
  width: 80%;
  height: 1.62em;
  transform-origin: top;
  color: var(--ndd-ribbon);
  background:
    linear-gradient(180deg, #20000094, transparent 18%, #fff2 22%, transparent 55%, #35000021),
    repeating-linear-gradient(0deg, #fff1 0 1px, transparent 1px 3px), currentColor;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 0.38em), 0 100%);
}
.ndd-ribbon .ndd-ribbon-tail:after {
  content: "";
  position: absolute;
  inset: 0 9%;
  border-inline: 1px dashed #ffffff68;
}
.ndd-ribbon svg {
  position: absolute;
  inset: 21% 20% auto;
  width: 60%;
  height: auto;
  color: white;
  opacity: 0;
  transform: scale(0.4) rotate(-65deg);
}
.ndd-ribbon[aria-pressed="true"] .ndd-ribbon-tail {
  height: 3.05em;
}
.ndd-ribbon[aria-pressed="true"] svg {
  opacity: 1;
  transform: none;
}
@media (prefers-reduced-motion: no-preference) {
  .ndd-ribbon .ndd-ribbon-tail {
    transition: height 0.46s cubic-bezier(0.33, 1.6, 0.42, 1);
  }
  .ndd-ribbon:enabled[aria-pressed="false"]:is(:hover, :focus-visible) .ndd-ribbon-tail {
    height: 2em;
  }
  .ndd-ribbon svg {
    transition:
      opacity 0.16s,
      transform 0.38s cubic-bezier(0.26, 1.6, 0.28, 1);
  }
  .ndd-ribbon[aria-pressed="true"] svg {
    transition-delay: 0.09s;
  }
  .ndd-ribbon:enabled:active {
    transform: translateY(2px);
  }
}
`
export const RibbonButton = forwardRef<HTMLButtonElement, RibbonButtonProps>(function RibbonButton(
  {
    type = "button",
    saved,
    ribbonColor = "var(--ndd-accent,#db3825)",
    children = "Bookmark",
    className = "",
    style,
    ...props
  },
  ref,
) {
  return (
    <>
      <style>{rules}</style>
      <button
        {...props}
        ref={ref}
        type={type}
        className={"ndd-ribbon " + className}
        style={{ "--ndd-ribbon": ribbonColor, ...style } as CSSProperties}
        aria-pressed={saved}
      >
        <span className="ndd-ribbon-slot" aria-hidden="true">
          <span className="ndd-ribbon-tail">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 0Q11 9 20 10Q11 11 10 20Q9 11 0 10Q9 9 10 0" />
            </svg>
          </span>
        </span>
        <span>{children}</span>
      </button>
    </>
  )
})
