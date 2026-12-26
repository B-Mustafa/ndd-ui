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

export type LatchButtonProps = Omit<ComponentPropsWithoutRef<"button">, "aria-pressed"> & {
  /** The application owns this state. Keep the button label stable. */
  engaged: boolean
}
const css = `
.ndd-latch{box-sizing:border-box;position:relative;display:inline-flex;align-items:center;gap:1.55em;padding: .9em 1.15em;min-height:3.5em;isolation:isolate;cursor:pointer;border:2px solid #121212;border-radius:var(--ndd-radius,.73em);letter-spacing:-.025em;background:#131416;color:#fff;box-shadow:0 0 0 1px #9998,0 9px 12px -5px #0009;font:590 1em/1.2 var(--ndd-font,system-ui,sans-serif)}
.ndd-latch::before{content:"";position:absolute;inset:1px;z-index:-1;border-radius:calc(var(--ndd-radius,.73em) - 3px);background:linear-gradient(180deg,#555659,#27282a 76%,#3e3e40);box-shadow:0 -1px 1px #0009,0 .23em .08em #131313,inset 0 1px #ffffff6e,inset 0 -1px #ffffff40;transform:perspective(10em) rotateX(7deg) translateY(-.11em)}
.ndd-latch[aria-pressed=true]::before{transform:perspective(10em) rotateX(-7deg) translateY(.07em);background:linear-gradient(180deg,#27282a,#444548);box-shadow:inset 0 1px #ffffff45, 0 -3px 2px #080808}
.ndd-latch>span{transform:translateY(-.14em)}
.ndd-latch[aria-pressed=true]>span{transform:translateY(.12em)}
.ndd-latch>i{width:1.67em;height:.61em;box-sizing:border-box;border-radius:2px;border:2px solid #18191a;box-shadow:0 1px #ffffff36,inset 0 1px 3px #000c;background:#343539;transform:translateY(-.22em)}
.ndd-latch[aria-pressed=true]>i{background:var(--ndd-accent,#ff7116);box-shadow:0 0 .9em var(--ndd-accent,#ff7116), inset 0 0 3px white;transform:translateY(.1em)}
.ndd-latch:focus-visible{outline:3px solid var(--ndd-accent,#ff7116);outline-offset:5px}
.ndd-latch:enabled:active{transform:scale(.97)}
.ndd-latch:disabled{opacity:.55;cursor:default}
@media(prefers-reduced-motion:no-preference){.ndd-latch,.ndd-latch::before,.ndd-latch>i,.ndd-latch>span{transition:transform .2s cubic-bezier(.25,.75,.2,1.5),box-shadow .15s}}
`
export const LatchButton = forwardRef<HTMLButtonElement, LatchButtonProps>(function LatchButton(
  { engaged, children, className = "", type = "button", ...props },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={"ndd-latch " + className}
      aria-pressed={engaged}
    >
      <style>{css}</style>
      <span>{children}</span>
      <i aria-hidden="true" />
    </button>
  )
})
