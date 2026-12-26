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

export type LaunchButtonProps = ComponentPropsWithoutRef<"button"> & {
  status?: "idle" | "launching" | "done" | "error"
}
const rules = `
.ndd-launch {
  position:relative; isolation:isolate; overflow:hidden; display:inline-flex; align-items:center; justify-content:center;
  min-height:3.25em; min-width:11em; padding:.8em 1.5em; gap:.85em;
  font:inherit; font-weight:610; letter-spacing:-.025em; border-radius:var(--ndd-radius,4em);
  color:var(--ndd-on-accent,white); cursor:pointer; border:1px solid #ffffff60;
  background:linear-gradient(180deg,#fff2,#fff0 60%,#14084938),var(--ndd-accent,#6243db);
  box-shadow:inset 0 2px #ffffff40,0 0 0 4px #cabfff17,0 7px 34px #8565ff68;
  outline-offset:7px
}
.ndd-launch:disabled {opacity:.56;cursor:not-allowed}
.ndd-launch[data-flight=launching]{cursor:progress}
.ndd-launch svg {width:1.58em;height:1.58em;overflow:visible;transform:rotate(35deg)}
.ndd-launch .ndd-exhaust{opacity:0; transform-origin:50% 80%}
.ndd-launch[data-flight=launching] .ndd-exhaust {opacity:1}
.ndd-launch[data-flight=done] svg,.ndd-launch[data-flight=error] svg {transform:none}
.ndd-launch i {z-index:-1;position:absolute;top:var(--top);left:var(--left);border-radius:1em;background:currentColor;opacity:.38;width:2px;height:2px}
@media (prefers-reduced-motion: no-preference){
 .ndd-launch svg{transition:transform .32s cubic-bezier(.2,.98,.35,1.4)}
 .ndd-launch[data-flight=idle]:enabled:is(:hover,:focus-visible) svg{transform:translate(.15em,-.16em) rotate(50deg)}
 .ndd-launch[data-flight=idle]:enabled:is(:hover,:focus-visible) .ndd-exhaust{opacity:1;animation:ndd-burn .19s infinite alternate}
 .ndd-launch[data-flight=launching] svg{animation:ndd-flight .44s ease-in-out infinite alternate}
 .ndd-launch[data-flight=launching] .ndd-exhaust{animation:ndd-burn .14s infinite alternate}
 .ndd-launch[data-flight=launching] i{width:1.5em; animation:ndd-stars .65s linear infinite}
 .ndd-launch[data-flight=done] svg{animation:ndd-land .5s cubic-bezier(.15,.85,.25,1.26)}
 @keyframes ndd-flight {from{transform:translateY(-.12em) rotate(82deg)}to{transform:translateY(.12em) rotate(96deg)}}
 @keyframes ndd-burn {from{transform:scaleY(.65)}to{transform:scaleY(1.34)}}
 @keyframes ndd-stars {from{left:100%}to{left:-20%}}
 @keyframes ndd-land{from{transform:translateY(2em) scale(.45) rotate(-65deg);opacity:.1}}
}
`
export const LaunchButton = forwardRef<HTMLButtonElement, LaunchButtonProps>(function LaunchButton(
  { status = "idle", children, className = "", type = "button", disabled, onClick, ...props },
  ref,
) {
  const busy = status === "launching"
  return (
    <>
      <style>{rules}</style>
      <button
        {...props}
        ref={ref}
        type={type}
        disabled={disabled}
        aria-disabled={busy || disabled}
        aria-busy={busy}
        data-flight={status}
        className={("ndd-launch " + className).trim()}
        onClick={(e) => {
          if (busy) e.preventDefault()
          else onClick?.(e)
        }}
      >
        <span aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: -1 }}>
          {Array.from({ length: 15 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  "--top": ((i * 31 + 7) % 100) + "%",
                  "--left": ((i * 47 + 6) % 100) + "%",
                  animationDelay: -(i * 0.17) + "s",
                } as React.CSSProperties
              }
            />
          ))}
        </span>
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          {status === "done" ? (
            <path
              d="m4 16 8 8L28 7"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : status === "error" ? (
            <path
              d="M6 6l20 20M6 26 26 6"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          ) : (
            <>
              <path className="ndd-exhaust" d="M12 25Q16 43 20 25" fill="#ffca5d" />
              <path d="M10 14Q4 16 4 26l7-4M22 14q6 2 6 12l-7-4" opacity=".8" />
              <path
                fillRule="evenodd"
                d="M16 0C9 6 8 16 12 23H20C24 16 23 6 16 0M16 8a3 3 0 1 0 .01 6A3 3 0 0 0 16 8"
              />
              <path stroke="currentColor" strokeWidth="2" d="M12 25H20" />
            </>
          )}
        </svg>
        <span aria-live="polite">
          {children ??
            { idle: "Launch", launching: "In flight", done: "Launched", error: "Retry" }[status]}
        </span>
      </button>
    </>
  )
})
