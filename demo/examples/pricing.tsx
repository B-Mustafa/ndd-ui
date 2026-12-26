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
const plans = [
  {
    title: "Solo",
    monthly: 0,
    yearly: 0,
    benefits: ["1 editor", "2 projects", "Community support"],
  },
  {
    title: "Studio",
    monthly: 18,
    yearly: 15,
    benefits: ["5 editors", "Unlimited projects", "Version history"],
  },
  {
    title: "Agency",
    monthly: 54,
    yearly: 45,
    benefits: ["20 editors", "Client workspaces", "Priority support"],
  },
]
const css = `
.plan-section{container-type:inline-size;width:100%;font:510 15px/1.35 Inter,Arial,sans-serif;background:#eae9e4;color:#191914;letter-spacing:-.027em}
.plan-section *{box-sizing:border-box}
.plan-section button{cursor:pointer;display:inline-flex;align-items:center;border:0;color:inherit;letter-spacing:inherit;background:none;padding:0;font:inherit;text-align:left}
.plan-section button:focus-visible{outline:3px solid #275bdd;outline-offset:4px}
.plan-wrap{padding:5.3cqw;display:grid;grid-template-columns:1.4fr 1fr;gap:7%;align-items:center;font-size:clamp(14px,1.58cqw,21px)}
.plan-top{display:flex;align-items:center;justify-content:space-between;gap:1em;margin-bottom:2.2em;flex-wrap:wrap}
.plan-top h2{font:580 clamp(34px,4.65cqw,76px)/1 Inter,Arial,sans-serif;letter-spacing:-.072em;margin:0;color:inherit}
.plan-top button{font-size:.9em;gap:.65em}
.plan-top i{position:relative;display:inline-block;width:2.6em;height:1.55em;background:#a6a59d;border-radius:3em}
.plan-top i:after{content:"";position:absolute;inset:.21em auto auto .21em;width:1.13em;height:1.13em;background:white;border-radius:50%;box-shadow:0 1px 3px #0003}
.plan-top button[aria-pressed=true] i{background:#292726}
.plan-top button[aria-pressed=true] i:after{transform:translateX(1.05em)}
.plan-choices{border-bottom:1px solid #24231944}
.plan-choices button{width:100%;padding:1.32em .15em;border-top:1px solid #24231944;gap:1em;line-height:1.43}
.plan-choices button:hover strong{text-decoration:underline;text-underline-offset:.18em}
.plan-choices button i{display:block;flex-shrink:0;width:1.1em;aspect-ratio:1;border-radius:50%;border:1px solid #626159}
.plan-choices button[aria-pressed=true] i{background:#1e1d1a;border-color:#1e1d1a;box-shadow:inset 0 0 0 .18em #eae9e4}
.plan-choices button span:last-child{margin-left:auto;white-space:nowrap}
.plan-choices strong{display:inline-block;font-size:1.3em;font-weight:580;letter-spacing:-.05em}
.plan-choices small{display:block;font-size:.84em;color:#55554d}
.plan-receipt{filter:drop-shadow(0 12px 12px #3320021a);transform:rotate(2.4deg)}
.plan-slip{font:500 .9em/1.44 ui-monospace,monospace;background:#fffdf7;padding:2.1em 1.85em;letter-spacing:-.035em;mask:linear-gradient(#000 0 0) center / 100% calc(100% - 10px) no-repeat,conic-gradient(from -45deg at 50% 100%,#000 90deg,transparent 0) bottom / 10px 6px repeat-x,conic-gradient(from 135deg at 50% 0,#000 90deg,transparent 0) top / 10px 6px repeat-x}
.plan-slip header,.plan-slip div{display:flex;align-items:baseline;justify-content:space-between;gap:.8em;flex-wrap:wrap}
.plan-slip header{align-items:center;padding-bottom:1.6em;font-size:.89em;border-bottom:1px dashed}
.plan-slip header b{font:780 1.55em Inter,sans-serif;letter-spacing:-.076em}
.plan-slip ul{list-style:none;padding:0;margin:1.4em 0 1.6em}
.plan-slip li{margin:.38em 0}
.plan-slip li:before{content:"+ ";color:#636356}
.plan-slip div{margin-top:.54em}
.plan-slip .plan-total{display:block;border-top:1px dashed;padding-top:1em;margin-top:1.3em;font-weight:750}
.plan-slip footer{display:block;padding:.58em;background:#ff652f;color:#1b170e;margin-top:1.3em;font-size:.86em;text-align:center}
@media(prefers-reduced-motion:no-preference){
 .plan-top i:after{transition:transform .22s}
 .plan-slip ul{animation:plan-roll .32s ease-out}
 @keyframes plan-roll{from{transform:translateY(-.55em) rotate(-2deg)}}
}
@container(max-width:705px){.plan-wrap{grid-template-columns:minmax(0,1fr);gap:2em;padding:8cqw 6cqw}.plan-top{margin-bottom:1.1em}.plan-choices button{padding:1em 0;font-size:.95em;gap:.75em}.plan-receipt{width:min(92%,380px);justify-self:center}.plan-slip{padding:1.85em 1.5em}}
`
export default function Pricing() {
  const [annual, toggle] = useState(false)
  const [selected, pick] = useState(plans[1])
  const months = annual ? 12 : 1
  const rate = annual ? selected.yearly : selected.monthly
  const saving = (selected.monthly - selected.yearly) * 12
  return (
    <section className="plan-section" aria-label="Choose a plan">
      <style>{css}</style>
      <div className="plan-wrap">
        <div>
          <div className="plan-top">
            <h2>Plans</h2>
            <button
              type="button"
              aria-label="Annual billing"
              aria-pressed={annual}
              onClick={() => toggle(!annual)}
            >
              Monthly <i aria-hidden="true" /> Annual
            </button>
          </div>
          <div className="plan-choices">
            {plans.map((p) => (
              <button
                key={p.title}
                type="button"
                aria-label={"Choose " + p.title}
                aria-pressed={p === selected}
                onClick={() => pick(p)}
              >
                <i aria-hidden="true" />
                <span>
                  <strong>{p.title}</strong>
                  <small>{p.benefits[0]}</small>
                </span>
                <span>
                  <strong>${annual ? p.yearly : p.monthly}</strong> / mo
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="plan-receipt">
          <div className="plan-slip">
            <header>
              <b>Proof.</b>PLAN ESTIMATE
            </header>
            <ul key={selected.title + months}>
              {selected.benefits.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
            <div>
              <span>
                {months} × ${rate}
              </span>
              <span>${rate * months}</span>
            </div>
            <div className="plan-total" aria-live="polite">
              {selected.title} · ${rate * months} per {annual ? "year" : "month"}
            </div>
            <footer>
              {saving
                ? annual
                  ? "Annual savings · $" + saving
                  : "Save $" + saving + " with annual billing"
                : "No payment required"}
            </footer>
          </div>
        </div>
      </div>
    </section>
  )
}
