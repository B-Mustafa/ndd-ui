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
import { useState } from "react"

// Replace these example USD amounts with your own rates.
const options = [
  { label: "Landing page", price: 900 },
  { label: "Studio website", price: 2400 },
  { label: "Online store", price: 3900 },
]
const services = [
  { label: "Visual identity", price: 650 },
  { label: "Copywriting", price: 400 },
  { label: "Motion design", price: 550 },
]
const money = (n: number) => "$" + n.toLocaleString("en-US")
const css = `
.scope-form{container-type:inline-size;background:#ebe8ff;color:#251b4a;width:100%;font:510 15px/1.4 Inter,Arial,sans-serif;letter-spacing:-.03em}
.scope-form *{box-sizing:border-box}
.scope-layout{display:grid;grid-template-columns:1.32fr 1fr;gap:6%;padding:6cqw;font-size:clamp(13px,1.65cqw,20px)}
.scope-form h2{font:670 clamp(32px,4.6cqw,66px)/1.03 Inter,Arial,sans-serif;letter-spacing:-.066em;margin:0 0 .8em;color:inherit}
.scope-form label,.scope-form .scope-label{font-weight:630;display:block;letter-spacing:-.025em}
.scope-form select{display:block;width:100%;font:inherit;font-weight:500;border:1px solid #241a4938;color:inherit;border-radius:.7em;background:#faf9ff;padding:.92em;margin:.6em 0 1.5em;cursor:pointer;color-scheme:light}
.scope-form .scope-options{margin-top:.55em}
.scope-form .scope-options label{display:flex;align-items:center;gap:.7em;padding:.95em 0;border-bottom:1px solid #251b4a24;cursor:pointer;font-weight:500}
.scope-form input{accent-color:#562ed2;width:1.25em;height:1.25em;font:inherit;margin:0;cursor:pointer}
.scope-form label span{margin-left:auto;font-variant-numeric:tabular-nums}
.scope-paper{font-family:ui-monospace,monospace;letter-spacing:-.04em;background:white;padding:9%;position:relative;align-self:center;box-shadow:0 12px 25px -12px #51309a52;transform:rotate(1.3deg)}
.scope-paper:after{position:absolute;content:"";inset:auto 0 -7px;height:8px;background:linear-gradient(135deg,white 50%,transparent 51%) 0 0/14px 14px,linear-gradient(-135deg,white 50%,transparent 51%) 0 0/14px 14px}
.scope-paper div{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:.9em;margin:.68em 0}
.scope-paper small{display:block;font-size:.8em;text-transform:uppercase;letter-spacing:.11em;font-weight:650;margin-bottom:2em}
.scope-paper output{border-top:1px dashed #9286b7;display:block;margin-top:.54em;padding:.5em 0 .55em;font:680 clamp(32px,4.45cqw,64px)/1 Inter,Arial,sans-serif;letter-spacing:-.06em}
.scope-paper a{display:flex;align-items:center;justify-content:space-between;gap:.5em;border-radius:.56em;background:#592dd2;color:white;text-decoration:none;padding:1em;font:590 .94em/1.25 Inter,Arial,sans-serif;letter-spacing:-.025em}
.scope-paper a:hover{background:#4521ad}
.scope-form :is(a,select,input):focus-visible{outline:3px solid #825cff;outline-offset:4px}
@media(prefers-reduced-motion:no-preference){.scope-paper output span{display:block;animation:scope-total .33s ease-out}@keyframes scope-total{from{opacity:0;transform:translateY(.22em)}}}
@container(max-width:610px){.scope-layout{display:block;padding:7cqw 6cqw 9cqw}.scope-paper{margin:2em 0 0;padding:7%;transform:none}.scope-paper small{margin-bottom:1.1em}}
`
export default function ProjectEstimate() {
  const [kind, set] = useState(0)
  const [extras, select] = useState<string[]>([])
  const lines = [options[kind], ...services.filter((s) => extras.includes(s.label))]
  const total = lines.reduce((sum, s) => sum + s.price, 0)
  const brief = [
    "Project estimate (USD)",
    "",
    ...lines.map((s) => s.label + "  " + money(s.price)),
    "",
    "Estimated total  " + money(total),
  ].join("\n")
  return (
    <section className="scope-form" aria-label="Project estimate">
      <style>{css}</style>
      <div className="scope-layout">
        <div>
          <h2>Build your brief.</h2>
          <label>
            Project type
            <select value={kind} onChange={(e) => set(Number(e.target.value))}>
              {options.map((s, i) => (
                <option key={s.label} value={i}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <span className="scope-label">Optional services</span>
          <div className="scope-options">
            {services.map((s) => (
              <label key={s.label}>
                <input
                  type="checkbox"
                  checked={extras.includes(s.label)}
                  onChange={(e) =>
                    select(
                      e.target.checked ? [...extras, s.label] : extras.filter((v) => v !== s.label),
                    )
                  }
                />
                {s.label}
                <span>+{money(s.price)}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="scope-paper">
          <small>Estimate · USD</small>
          {lines.map((s) => (
            <div key={s.label}>
              {s.label}
              <span>{money(s.price)}</span>
            </div>
          ))}
          <output aria-label="Estimated total">
            <span key={total}>{money(total)}</span>
          </output>
          <a
            download="project-brief.txt"
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(brief)}
          >
            Download brief <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  )
}
