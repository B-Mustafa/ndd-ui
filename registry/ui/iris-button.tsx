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

export type IrisButtonProps = ComponentPropsWithoutRef<"button"> & { revealed: boolean }
const rules = `
.ndd-iris {
  display:inline-flex;align-items:center;justify-content:start;gap:.88em;padding:.42em 1.22em .42em .42em;
  cursor:pointer;font:inherit; font-weight:570; letter-spacing:-.02em;
  color:#fbfbf7;border-radius:var(--ndd-radius,4em); border:1px solid #0b0b0b;
  background:linear-gradient(165deg,#41413e,#1c1c1c 54%,#101010);
  box-shadow: inset 0 1px #ffffff63,inset 0 -2px #111,0 3px 0 #070708,0 9px 14px -4px #0006;
  outline-offset:5px
}
.ndd-iris:disabled{opacity:.52; cursor:not-allowed}
.ndd-iris-ring{
  position:relative; display:grid; place-items:center; flex-shrink:0; width:2.55em;aspect-ratio:1;
  border-radius:50%;background:repeating-conic-gradient(#3f4142 0deg 3deg,#ddd 3deg 5deg,#777 5deg 7deg);
  box-shadow:0 2px 5px #0008
}
.ndd-iris-eye{position:absolute;inset:8%;overflow:hidden;background:radial-gradient(at 35% 28%,#f7ffc4 0%,var(--ndd-accent,#c7ff65) 25%,#295925 80%);border-radius:50%;border:.13em solid #101110;box-shadow:inset 0 3px 6px #0007}
.ndd-iris-eye i {position:absolute;inset:0}
.ndd-iris-eye i::before{
  content:"";position:absolute;inset:-30% -45% 48% 40%;
  background:linear-gradient(145deg,#848689,#232426 90%);clip-path:polygon(0 100%,45% 0,100% 0,100% 100%);
  border-bottom:1px solid #000a; transform-origin:12% 100%;
}
.ndd-iris[aria-pressed=true] .ndd-iris-eye i::before{transform:rotate(-22deg) translateY(-35%)}
.ndd-iris[aria-pressed=true] .ndd-iris-eye {box-shadow:0 0 11px color-mix(in srgb,var(--ndd-accent,#c7ff65),transparent 40%)}
@media (prefers-reduced-motion: no-preference){
  .ndd-iris-ring {transition:transform .52s cubic-bezier(.18,.89,.26,1.28)}
  .ndd-iris-eye i::before {transition:transform .45s cubic-bezier(.32,.82,.31,1.15)}
  .ndd-iris[aria-pressed=true] .ndd-iris-ring {transform:rotate(74deg)}
  .ndd-iris[aria-pressed=false]:enabled:is(:hover,:focus-visible) .ndd-iris-ring {transform:rotate(16deg)}
  .ndd-iris:enabled:active{transform:translateY(2px)}
}
`
export const IrisButton = forwardRef<HTMLButtonElement, IrisButtonProps>(function IrisButton(
  { revealed, children, className = "", type = "button", ...props },
  ref,
) {
  return (
    <>
      <style>{rules}</style>
      <button
        {...props}
        ref={ref}
        type={type}
        aria-pressed={revealed}
        className={("ndd-iris " + className).trim()}
      >
        <span className="ndd-iris-ring" aria-hidden="true">
          <span className="ndd-iris-eye">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{ transform: "rotate(" + i * 45 + "deg)" }} />
            ))}
          </span>
        </span>
        {children ?? "Reveal"}
      </button>
    </>
  )
})
