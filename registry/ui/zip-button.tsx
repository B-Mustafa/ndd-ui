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

export type ZipButtonProps = ComponentPropsWithoutRef<"button"> & { open: boolean }
const rules = `
.ndd-zip {
  --cloth:var(--ndd-accent,#2149bb);
  display:inline-grid; position:relative; isolation:isolate; overflow:hidden;
  justify-items:center; align-items:center; box-sizing:border-box;
  min-width:11.8em; min-height:4.25em; padding:.68em 1.35em 1.92em;
  font:inherit; font-weight:630; letter-spacing:-.025em; cursor:pointer;
  background:linear-gradient(#fff1,transparent 50%,#0002),repeating-linear-gradient(52deg,#0000000e 0 1px,transparent 1px 3px),var(--cloth);
  color:var(--ndd-on-accent,#fff); border:1px solid #030b2c42; border-radius:var(--ndd-radius,1.05em);
  box-shadow:inset 0 2px #ffffff40,inset 0 -3px #0002,0 4px 0 color-mix(in srgb,var(--cloth),black 40%),0 10px 20px -7px #07155299;
  outline-offset:6px;
}
.ndd-zip:disabled{cursor:not-allowed;opacity:.5}
.ndd-zip::before { content:"";position:absolute;inset:.28em;border:1px dashed #ffffff57;border-radius:inherit;pointer-events:none }
.ndd-zip-track { position:absolute;inset:auto 0 .95em; height:.35em; background:#080e22;
 box-shadow:0 -1px #ffffff4a,0 1px #0005 }
.ndd-zip-track::before,.ndd-zip-track::after {
  content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,#ced1db 0 .1em,#767880 .1em .16em, transparent .16em .25em)
}
.ndd-zip-track::after{background:#080e22;transform:scaleX(.08);transform-origin:left}
.ndd-zip[aria-expanded=true] .ndd-zip-track::after {transform:scaleX(.92)}
.ndd-zip-pull { position:absolute; left:10%; top:50%; width:1.13em; height:.82em; border-radius:30%; transform:translate(-50%,-50%);
 background:linear-gradient(#fff,#a7a7ab 45%,#fff 75%,#999);box-shadow:0 2px 3px #0009; z-index:1 }
.ndd-zip[aria-expanded=true] .ndd-zip-pull {left:90%}
.ndd-zip-pull svg{width:1.48em;height:.75em;position:absolute;top:.05em;left:40%;transform-origin:10% 50%;transform:rotate(20deg);filter:drop-shadow(0 2px 1px #0008)}
.ndd-zip[aria-expanded=true] svg{transform:rotate(160deg)}
@media (prefers-reduced-motion: no-preference){
  .ndd-zip-pull,.ndd-zip-track::after{transition:all .65s cubic-bezier(.37,0,.12,1)}
  .ndd-zip-pull svg{transition:transform .38s cubic-bezier(.2,.83,.35,1.34)}
  .ndd-zip[aria-expanded=false]:enabled:is(:hover,:focus-visible) svg{transform:rotate(-12deg)}
  .ndd-zip[aria-expanded=true]:enabled:is(:hover,:focus-visible) svg{transform:rotate(192deg)}
  .ndd-zip:enabled:active{transform:translateY(2px)}
}
`
export const ZipButton = forwardRef<HTMLButtonElement, ZipButtonProps>(function ZipButton(
  { open, children, className = "", type = "button", ...props },
  ref,
) {
  return (
    <>
      <style>{rules}</style>
      <button
        {...props}
        ref={ref}
        type={type}
        aria-expanded={open}
        className={("ndd-zip " + className).trim()}
      >
        {children ?? (open ? "Close files" : "Open files")}
        <span className="ndd-zip-track" aria-hidden="true">
          <span className="ndd-zip-pull">
            <svg viewBox="0 0 40 20" fill="#e2e4eb">
              <path
                fillRule="evenodd"
                d="M2 7Q2 4 6 4L34 1Q38 1 38 5V15Q38 19 34 19L6 16Q2 16 2 13ZM18 7V13L32 14V6Z"
              />
              <path d="M6 5L34 2Q37 2 37 6" stroke="white" strokeWidth="2" fill="none" />
              <circle cx="8" cy="10" r="3.2" fill="#565864" />
            </svg>
          </span>
        </span>
      </button>
    </>
  )
})
