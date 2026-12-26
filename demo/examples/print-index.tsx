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

import { useId, useState } from "react"

const issues = [
  {
    name: "Signal",
    year: 2026,
    ink: "#1a1c21",
    stock: "#ff4b19",
    note: "A study of the space between stations. Circular cuts translate a field recording of shortwave radio into a two-colour print.",
  },
  {
    name: "Duplex",
    year: 2025,
    ink: "#142383",
    stock: "#cbd6fa",
    note: "Two sets of parallel lines cross the gutter of a folded sheet. The interference pattern changes as the paper opens.",
  },
  {
    name: "Shelter",
    year: 2024,
    ink: "#354636",
    stock: "#f4efdc",
    note: "An arch repeats across the paper like a row of covered walkways. The shapes come from shadows measured at midday.",
  },
]
function Print({ index }: { index: number }) {
  const { name, ink, stock, year } = issues[index]
  return (
    <svg viewBox="0 0 320 420" width="100%" height="100%" aria-hidden="true">
      <path fill={stock} d="M0 0H320V420H0Z" />
      <g fill={ink} fontFamily="Inter,Arial,sans-serif">
        <text x="18" y="72" fontSize="73" fontWeight="700" letterSpacing="-6">
          {name}
        </text>
        <text x="22" y="111" fontSize="12" fontWeight="560">
          OCTAVE EDITIONS
        </text>
        <text x="288" y="111" fontSize="12" textAnchor="end">
          {year}
        </text>
        <path d="M22 119H296" stroke={ink} />
      </g>
      <g stroke={ink} fill="none" strokeWidth="4">
        {Array.from({ length: 24 }, (_, i) => {
          const r = i * 6
          if (index === 0)
            return (
              <ellipse
                key={i}
                cx={154}
                cy={272}
                rx={129}
                ry={25 + i * 1.3}
                transform={"rotate(" + i * 7.5 + " 154 272)"}
              />
            )
          if (index === 1)
            return (
              <path key={i} d={"M22 " + (132 + r) + "L159 " + (389 - r) + "L298 " + (132 + r)} />
            )
          return (
            <path
              key={i}
              d={
                "M" +
                (23 + r * 0.8) +
                " 396V267a" +
                (137 - r * 0.8) +
                " " +
                (137 - r * 0.8) +
                " 0 0 1 " +
                (274 - r * 1.6) +
                " 0V396"
              }
            />
          )
        })}
      </g>
    </svg>
  )
}
const css = `
.oe-index{background:#e3e1db;color:#191915;container-type:inline-size;width:100%;font:510 16px/1.42 Inter,Arial,sans-serif;letter-spacing:-.03em}
.oe-index *{box-sizing:border-box}
.oe-body{display:grid;grid-template-columns:45% 55%}
.oe-index button{border:none;background:none;color:inherit;letter-spacing:inherit;padding:0;cursor:pointer;font:inherit}
.oe-index button:focus-visible{outline:3px solid #3554d5;outline-offset:4px}
.oe-list{padding:5cqw 0 5cqw 5cqw;display:flex;flex-direction:column;justify-content:space-between;gap:4.5cqw}
.oe-kicker{display:flex;gap:.75em;align-items:center;font:550 clamp(12px,1.23cqw,22px) ui-monospace,monospace;text-transform:uppercase;letter-spacing:-.02em}
.oe-list h2{font:480 6.6cqw/.91 Inter,Arial,sans-serif;letter-spacing:-.08em;margin:0;color:inherit}
.oe-list h2 em{font:italic 1em/.9 Georgia,serif;letter-spacing:-.074em}
.oe-options{border-bottom:1px solid #1d1e1b66}
.oe-options button{display:grid;grid-template-columns:2.4em 1fr auto auto;align-items:center;text-align:left;gap:1em;padding:1.02em 0;width:100%;border-top:1px solid #1d1e1b66;font-size:clamp(13px,1.66cqw,25px)}
.oe-options small{font:500 .85em ui-monospace,monospace}
.oe-options i{border-radius:50%;width:.65em;aspect-ratio:1;display:block;border:1px solid #333}
.oe-options button[aria-pressed=true] i{background:currentColor}
.oe-options button:hover span{text-decoration:underline;text-underline-offset:.18em}
.oe-display{position:relative;display:grid;place-items:center;perspective:1000px;padding:5cqw 3cqw 6cqw}
.oe-display:after{position:absolute;bottom:2cqw;content:"";width:34%;height:1.4cqw;border-radius:50%;background:#2c251a42;filter:blur(.8cqw)}
.oe-display .oe-book{position:relative;display:block;aspect-ratio:320/420;width:61%;transform-style:preserve-3d;transform:rotateX(var(--rx,6deg)) rotateY(var(--ry,-12deg)) rotateZ(-5deg);touch-action:pan-y;box-shadow:1px 1px #151515,2px 2px #aaa99c,3px 3px #f8f7f2,4px 4px #b4b0a0,5px 5px #f8f7f2,6px 6px #37352b,7px 8px 4px #0002,13px 18px 25px #0003}
.oe-display .oe-book:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#0004,transparent 1%,#fff3 2.7%,#0002 3.45%,#fff1 4%,transparent 5%,transparent 90%,#0001),linear-gradient(110deg,#fff2,transparent 65%)}
.oe-book svg{display:block}
.oe-info{position:absolute;inset:0;display:flex;justify-content:space-between;flex-direction:column;text-align:left;padding:9%;line-height:1.36;font-size:clamp(13px,1.78cqw,23px)}
.oe-info b{font-size:1.3em;letter-spacing:-.04em}
.oe-index .oe-flip{font-size:clamp(13px,1.37cqw,21px);width:fit-content;border-bottom:1px solid;padding-bottom:.23em}
@media(prefers-reduced-motion:no-preference){
 .oe-book{transition:transform .38s cubic-bezier(.2,.65,.24,1);animation:oe-drop .46s cubic-bezier(.17,.8,.25,1)}
 .oe-info{animation:oe-open .42s ease-out}
 @keyframes oe-drop{from{opacity:.25;transform:translateX(14%) rotate(7deg) rotateY(48deg)}}
 @keyframes oe-open{from{opacity:0;transform:rotateY(80deg)}}
}
@container(max-width:610px){
 .oe-body{grid-template-columns:1fr;padding:6cqw}
 .oe-list{display:contents}
 .oe-list h2{font-size:10.4cqw;margin-top:.3em}
 .oe-display{grid-row:3;padding:7cqw 0 10cqw}
 .oe-display .oe-book{width:min(68%,245px)}
 .oe-options{margin:4cqw 0}
 .oe-info{font-size:clamp(11px,3.8cqw,16px)}
}
`
export default function PrintIndex() {
  const noteId = useId()
  const [index, select] = useState(0)
  const [back, turn] = useState(false)
  const issue = issues[index]
  return (
    <section className="oe-index" aria-label="Octave print archive">
      <style>{css}</style>
      <div className="oe-body">
        <div className="oe-list">
          <div className="oe-kicker">
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="4" />
            </svg>
            Octave Editions
          </div>
          <h2>
            Print <em>archive</em>
          </h2>
          <div className="oe-options">
            {issues.map((item, i) => (
              <button
                key={item.name}
                type="button"
                aria-pressed={i === index}
                onClick={() => {
                  turn(false)
                  select(i)
                }}
              >
                <small>0{i + 1}</small>
                <span>{item.name}</span>
                <small>{item.year}</small>
                <i />
              </button>
            ))}
          </div>
          <button
            className="oe-flip"
            type="button"
            aria-expanded={back}
            aria-describedby={back ? noteId : undefined}
            onClick={() => turn(!back)}
          >
            {back ? "Show cover" : "Read edition notes"} →
          </button>
        </div>
        <div
          className="oe-display"
          onPointerMove={(e) => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
            const r = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty(
              "--ry",
              ((e.clientX - r.left) / r.width - 0.5) * 40 + "deg",
            )
            e.currentTarget.style.setProperty(
              "--rx",
              (0.5 - (e.clientY - r.top) / r.height) * 34 + "deg",
            )
          }}
          onPointerLeave={(e) => e.currentTarget.removeAttribute("style")}
        >
          <button
            key={issue.name}
            type="button"
            className="oe-book"
            aria-label={"Flip " + issue.name}
            aria-describedby={back ? noteId : undefined}
            aria-pressed={back}
            onClick={() => turn(!back)}
          >
            <Print index={index} />
            {back && (
              <span
                id={noteId}
                className="oe-info"
                style={{ background: issue.ink, color: issue.stock }}
              >
                <b>{issue.name}</b>
                {issue.note}
                <span>Octave / {issue.year}</span>
              </span>
            )}
          </button>
        </div>
      </div>
    </section>
  )
}
