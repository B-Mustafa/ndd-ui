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

import { useEffect, useState } from "react"

// Replace the name, address and studio hours with your own.
const studios = [
  { city: "Mumbai", zone: "Asia/Kolkata", email: "bom@example.com" },
  { city: "Lisbon", zone: "Europe/Lisbon", email: "lis@example.com" },
  { city: "Tokyo", zone: "Asia/Tokyo", email: "tyo@example.com" },
]
const css = `
.os-footer{container-type:inline-size;width:100%;background:#e4fb50;color:#16190f;font:530 15px/1.4 Inter,Arial,sans-serif;letter-spacing:-.035em}
.os-footer *{box-sizing:border-box}
.os-footer :is(a,button){letter-spacing:inherit;cursor:pointer;font:inherit;color:inherit;background:none;border:none;text-decoration:none;padding:0}
.os-footer :is(a,button):focus-visible{outline:2px solid;outline-offset:4px}
.os-footer :is(a,button):hover{text-decoration:underline;text-underline-offset:.2em}
.os-top,.os-end,.os-cities{display:flex;align-items:center;justify-content:space-between;gap:1.1em;flex-wrap:wrap}
.os-inner{padding:3.2cqw 4.1cqw 2.2cqw;font-size:clamp(13px,1.52cqw,24px)}
.os-top{border-bottom:1px solid;padding:0 0 1.4em;align-items:flex-start}
.os-footer .os-contact{font-size:clamp(22px,3.5cqw,62px);line-height:1.14;letter-spacing:-.068em;display:flex;gap:.36em;align-items:center;margin-top:.25em}
.os-contact button{border-radius:50%;width:1.92em;height:1.92em;border:1px solid;display:grid;place-items:center;font-size:.54em}
.os-contact button:hover{background:#15180f;color:#e4fb50;text-decoration:none}
.os-contact svg{width:1em}
.os-cities{justify-content:flex-start;gap:1.3em}
.os-cities button[aria-pressed=true]{text-decoration:underline;text-underline-offset:.26em;text-decoration-thickness:.12em}
.os-time{display:flex;align-items:center;gap:.58em;justify-content:end;font:500 .94em/1.5 ui-monospace,monospace;margin-top:1.15em}
.os-time i{width:.72em;height:.72em;border:1px solid;border-radius:50%}
.os-time i[data-open=true]{background:currentColor}
.os-mark{display:block;width:100%;margin:1.2cqw 0 2.3cqw;overflow:visible;touch-action:pan-y}
.os-mark text{font:830 248px Inter,Arial,sans-serif;letter-spacing:-.055em}
.os-end{border-top:1px solid;padding:1.18em 0 .38em;font-size:.88em}
.os-end button{display:inline-flex;align-items:center;gap:.5em}
.os-end button:before{content:"";width:1em;height:1em;border-radius:50%;background:#171a10}
.os-footer[data-invert=true]{background:#16190f;color:#e4fb50}
.os-footer[data-invert=true] .os-end button:before{background:#e4fb50}
@media(prefers-reduced-motion:no-preference){
 .os-mark g{transition:transform .3s cubic-bezier(.22,.8,.25,1)}
 .os-footer{transition:background-color .25s,color .25s}
}
@container(max-width:590px){
 .os-inner{padding:6cqw 5cqw 4cqw}
 .os-time{justify-content:start;margin-top:.7em}
 .os-mark{margin:5cqw 0}
 .os-end{font-size:12px}
}
`
export default function StudioFooter() {
  const [city, choose] = useState(0)
  const [inverted, invert] = useState(false)
  const [now, tick] = useState<Date>()
  const [status, report] = useState("")
  const office = studios[city]
  useEffect(() => {
    tick(new Date())
    const timer = setInterval(() => tick(new Date()), 15000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => report(""), 2300)
    return () => clearTimeout(timer)
  }, [status])
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: office.zone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
  const parts = now ? format.formatToParts(now) : []
  const hour = Number(parts.find((p) => p.type === "hour")?.value)
  const open =
    hour >= 10 &&
    hour < 18 &&
    !["Sat", "Sun"].includes(parts.find((p) => p.type === "weekday")?.value ?? "")
  async function copy() {
    try {
      await navigator.clipboard.writeText(office.email)
      report("Email copied")
    } catch {
      report("Select the email to copy it")
    }
  }
  return (
    <footer className="os-footer" data-invert={inverted} aria-label="Offset studio">
      <style>{css}</style>
      <div className="os-inner">
        <div className="os-top">
          <div>
            <span role="status">{status || "Project enquiries"}</span>
            <div className="os-contact">
              <a href={"mailto:" + office.email}>{office.email}</a>
              <button onClick={copy} type="button" aria-label="Copy studio email">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.65"
                  aria-hidden="true"
                >
                  <rect x="8" y="8" width="13" height="13" rx="2" />
                  <path d="M5 16H3V3H16V5" />
                </svg>
              </button>
            </div>
          </div>
          <div>
            <div className="os-cities" role="group" aria-label="Office">
              {studios.map(({ city: name }, i) => (
                <button
                  type="button"
                  aria-pressed={city === i}
                  key={name}
                  onClick={() => {
                    choose(i)
                    report("")
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="os-time">
              <i data-open={open} />
              {now ? format.format(now) + " · " + (open ? "Open" : "Closed") : "Local time"}
            </div>
          </div>
        </div>
        <svg
          className="os-mark"
          viewBox="0 0 940 236"
          role="img"
          aria-label="Offset"
          onPointerMove={(e) => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
            const box = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty(
              "--shift",
              ((e.clientX - box.left) / box.width - 0.5) * 46 + "px",
            )
            e.currentTarget.style.setProperty(
              "--rise",
              ((e.clientY - box.top) / box.height) * 24 + "px",
            )
          }}
          onPointerLeave={(e) => {
            e.currentTarget.removeAttribute("style")
          }}
        >
          {Array.from({ length: 6 }, (_, i) => (
            <g
              key={i}
              style={{
                transform:
                  "translate(calc(var(--shift, 8px) * " +
                  (1 - i / 5) +
                  "),calc(var(--rise, 16px) * " +
                  (1 - i / 5) +
                  "))",
              }}
            >
              <text
                x="-8"
                y="198"
                textLength="840"
                lengthAdjust="spacingAndGlyphs"
                fill={i === 5 ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.8"
              >
                Offset
              </text>
            </g>
          ))}
          <g transform="translate(900 55)" stroke="currentColor" strokeWidth="6" fill="none">
            <circle r="32" />
            <path d="M-11 17V-16H2A10 10 0 0 1 2 4H-10M3 4L13 17" />
          </g>
        </svg>
        <div className="os-end">
          <span>© Offset Design Office</span>
          <button type="button" aria-pressed={inverted} onClick={() => invert(!inverted)}>
            Invert ink
          </button>
        </div>
      </div>
    </footer>
  )
}
