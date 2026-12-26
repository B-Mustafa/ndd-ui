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
.plan-section{container-type:inline-size;width:100%;font:500 15px/1.35 Inter,Arial,sans-serif;background:#f7f6f3;color:#201e1d;letter-spacing:-.025em}
.plan-section *{box-sizing:border-box}
.plan-section button{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;border:0;color:inherit;letter-spacing:inherit;background:none;padding:0;font:inherit}
.plan-section button:focus-visible{outline:3px solid #2868f8;outline-offset:3px}
.plan-wrap{padding:5.5cqw;font-size:clamp(13px,1.6cqw,20px)}
.plan-top{display:flex;align-items:center;justify-content:space-between;gap:1.2em;margin-bottom:2em;flex-wrap:wrap}
.plan-top h2{font:660 clamp(30px,4cqw,76px)/1 Inter,Arial,sans-serif;letter-spacing:-.067em;margin:0;color:inherit}
.plan-top button{font-size:.92em;gap:.65em}
.plan-top i{position:relative;display:inline-block;width:2.6em;height:1.55em;background:#b1afa8;border-radius:3em}
.plan-top i:after{content:"";position:absolute;inset:.21em auto auto .21em;width:1.13em;height:1.13em;background:white;border-radius:50%;box-shadow:0 1px 3px #0003}
.plan-top button[aria-pressed=true] i{background:#292726}
.plan-top button[aria-pressed=true] i:after{transform:translateX(1.05em)}
.plan-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.35cqw}
.plan-choices article{border:1px solid #23231e22;border-radius:1.1em;padding:1.45em;background:white;display:flex;flex-direction:column;gap:.9em;position:relative}
.plan-choices article:nth-child(2){background:linear-gradient(154deg,#ffb576,#ff814c);color:#271b11}
.plan-choices h3{font:650 1.25em/1.35 Inter,Arial,sans-serif;margin:0;color:inherit;letter-spacing:-.045em}
.plan-choices strong{font-size:2.65em;font-weight:650;letter-spacing:-.075em}
.plan-choices small{display:block;font-size:.85em}
.plan-choices ul{list-style:none;margin:0;padding:.9em 0 0;border-top:1px solid #1919152b;font-size:.95em}
.plan-choices li{margin-bottom:.65em;display:flex;gap:.55em}
.plan-choices li:before{content:"✓";font-weight:800}
.plan-choices button{width:100%;padding:.83em .4em;border:1px solid #17151055;border-radius:.61em;font-weight:610;margin-top:auto}
.plan-choices button[aria-pressed=true]{background:#1c1b19;color:white}
.plan-choices button:hover{box-shadow:0 0 0 1px #1c1b19}
.plan-total{margin-top:1.35em;text-align:center;font-size:.95em}
@media(prefers-reduced-motion:no-preference){
 .plan-top i:after{transition:transform .22s}
 .plan-choices strong{display:inline-block;animation:plan-roll .35s ease-out}
 @keyframes plan-roll{from{opacity:0;transform:translateY(.23em)}}
}
@container(max-width:700px){.plan-choices{grid-template-columns:1fr;gap:1em}.plan-choices article{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:1em;padding:1.35em}.plan-choices ul{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:.45em 1em}.plan-choices li{margin:0}.plan-choices button{grid-column:1/-1}.plan-choices strong{font-size:2em}.plan-top{margin-bottom:1.4em}}
`
export default function Pricing() {
  const [annual, toggle] = useState(false)
  const [selected, pick] = useState(plans[1])
  return (
    <section aria-label="Choose a plan" className="plan-section">
      <style>{css}</style>
      <div className="plan-wrap">
        <div className="plan-top">
          <h2>Pick your plan.</h2>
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
            <article key={p.title}>
              <h3>{p.title}</h3>
              <div>
                <strong key={String(annual)}>${annual ? p.yearly : p.monthly}</strong> / mo
                <small>
                  {!p.monthly
                    ? "Free forever"
                    : annual
                      ? "Billed annually at $" + p.yearly * 12
                      : "Monthly billing"}
                </small>
              </div>
              <ul>
                {p.benefits.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
              <button
                type="button"
                aria-label={"Choose " + p.title}
                aria-pressed={p === selected}
                onClick={() => pick(p)}
              >
                {p === selected ? "Selected ✓" : "Choose " + p.title}
              </button>
            </article>
          ))}
        </div>
        <div className="plan-total" aria-live="polite">
          {selected.title} ·{" "}
          {annual
            ? "$" + selected.yearly * 12 + " per year"
            : "$" + selected.monthly + " per month"}
        </div>
      </div>
    </section>
  )
}
