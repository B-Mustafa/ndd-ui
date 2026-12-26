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

const insights = [
  {
    name: "Visitors",
    text: "See which days brought people in.",
    values: [1230, 1782, 1345, 1921, 2471, 2083, 2860],
    accent: "#b9fa70",
  },
  {
    name: "Orders",
    text: "Follow purchases through the week.",
    values: [51, 83, 56, 48, 86, 105, 78],
    accent: "#bcabff",
  },
  {
    name: "Revenue",
    text: "Spot the days with bigger baskets.",
    values: [1890, 4210, 2250, 2403, 3141, 4271, 5502],
    accent: "#ff9a5b",
  },
]
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const css = `
.ft-week{container-type:inline-size;width:100%;background:#121714;color:#f8fff9;font:500 clamp(14px,1rem,18px)/1.45 Inter,Arial,sans-serif;letter-spacing:-.025em}
.ft-week *{box-sizing:border-box}
.ft-inner{display:grid;grid-template-columns:39% 1fr;gap:6%;padding:6cqw;align-items:center}
.ft-week h2{font:600 clamp(34px,5.2cqw,80px)/.98 Inter,Arial,sans-serif;letter-spacing:-.07em;color:inherit;margin:0 0 .74em}
.ft-week button{font:inherit;cursor:pointer;color:inherit;border:0;background:none;letter-spacing:inherit;padding:0}
.ft-week button:focus-visible{outline:2px solid var(--tone);outline-offset:4px}
.ft-tabs button {display:grid;justify-items:start;gap:5px;text-align:left;width:100%;padding:1.05em 0 1.05em 1em;border-left:2px solid #383e3a;color:#c7d0c8;font-size:clamp(14px,1.85cqw,22px)}
.ft-tabs button[aria-pressed=true]{border-color:var(--tone);color:var(--tone)}
.ft-tabs span{color:#bfcbc4;font-size:.87em;letter-spacing:-.02em}
.ft-panel{background:linear-gradient(140deg,#252d27,#19211b);box-shadow:inset 0 0 0 1px #ffffff1c,0 3cqw 6cqw -2cqw #0008;border-radius:2cqw;padding:7%;min-width:0}
.ft-meta{display:flex;justify-content:space-between;align-items:center;color:#c4d1c7;font-size:clamp(11px,1.46cqw,17px)}
.ft-number{display:block;font-size:clamp(35px,5.8cqw,86px);line-height:1.1;margin:.18em 0 .56em;letter-spacing:-.075em;font-weight:560;font-variant-numeric:tabular-nums}
.ft-bars{position:relative;display:flex;justify-content:space-between;gap:3%;height:clamp(114px,19cqw,270px);background:repeating-linear-gradient(0deg,#ffffff15 0 1px,transparent 1px 25%);margin-bottom:2em}
.ft-bars button{width:100%;position:relative;height:100%;display:flex;align-items:end;justify-content:center}
.ft-bars i{display:block;width:90%;background:var(--tone);border-radius:.36em .36em 0 0;opacity:.36}
.ft-bars button:is(:hover,[aria-pressed=true]) i{opacity:1;background:repeating-linear-gradient(-48deg,#fff4 0 1px,transparent 1px 5px),var(--tone)}
.ft-bars span{position:absolute;top:calc(100% + .7em);font-size:clamp(10px,1.3cqw,16px);color:#d5dfd6}
@media(prefers-reduced-motion:no-preference){.ft-bars i{transition:height .5s cubic-bezier(.22,.91,.24,1),opacity .25s,background-color .35s}}
@container(max-width:600px){
 .ft-inner{display:block;padding:8cqw 6cqw}.ft-tabs{display:flex;gap:6px;margin-bottom:1.5em}.ft-tabs button{display:block;border:0;border-bottom:2px solid #38453b;text-align:center;padding:.65em 0;font-size:clamp(12px,3.9cqw,18px)}
 .ft-tabs span{display:none}.ft-week h2{max-width:12ch;font-size:clamp(30px,9cqw,48px)}.ft-panel{border-radius:16px}
}
`
export default function FeatureTour() {
  const [active, set] = useState(insights[0])
  const [day, select] = useState<number | null>(null)
  const format = (n: number) => (active.name === "Revenue" ? "$" : "") + n.toLocaleString("en-US")
  const total = active.values.reduce((sum, v) => sum + v, 0)
  return (
    <section
      aria-label="Store analytics"
      className="ft-week"
      style={{ "--tone": active.accent } as React.CSSProperties}
    >
      <style>{css}</style>
      <div className="ft-inner">
        <div>
          <h2>Your week in numbers.</h2>
          <div className="ft-tabs" role="group" aria-label="Metric">
            {insights.map((s) => (
              <button
                type="button"
                key={s.name}
                aria-pressed={s === active}
                onClick={() => {
                  set(s)
                  select(null)
                }}
              >
                {s.name}
                {s === active && <span>{s.text}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="ft-panel">
          <div aria-live="polite" aria-atomic="true">
            <div className="ft-meta">
              <span>{active.name}</span>
              <span>{day === null ? "Last 7 days" : days[day]}</span>
            </div>
            <strong className="ft-number">
              {format(day === null ? total : active.values[day])}
            </strong>
          </div>
          <div
            className="ft-bars"
            role="group"
            aria-label="Select a day or press it again to see the week"
          >
            {days.map((label, i) => (
              <button
                key={label}
                type="button"
                aria-label={label + ", " + format(active.values[i])}
                aria-pressed={day === i}
                onClick={() => select(day === i ? null : i)}
              >
                <i
                  style={{
                    height: (active.values[i] * 94) / Math.max(1, ...active.values) + "%",
                    opacity: day === null ? 1 : undefined,
                  }}
                />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
