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
import { useId, useRef, useState } from "react"

const work = [
  {
    name: "Turntable",
    field: "Kinetic installation",
    year: 2026,
    ink: "#fb5520",
    ground: "#272724",
    note: "Thirty-six aluminium fins turn around a common axis. As visitors walk past, the apertures open into a single circle.",
  },
  {
    name: "Low light",
    field: "Lighting",
    year: 2025,
    ink: "#d7d5af",
    ground: "#4a392d",
    note: "A table lamp made of stacked shades. Each disc shields the bulb while reflecting a little light onto the one above.",
  },
  {
    name: "The interval",
    field: "Exhibition design",
    year: 2024,
    ink: "#9bbcf8",
    ground: "#222e45",
    note: "A series of offset frames turns the entrance to a gallery into a short, shifting corridor.",
  },
]
// Procedural drawings keep this example self-contained. Replace Study with your own images.
function Study({ index }: { index: number }) {
  const id = useId()
  const piece = work[index]
  const count = [36, 14, 23][index]
  return (
    <svg viewBox="0 0 600 460" aria-hidden="true" style={{ display: "block", width: "100%" }}>
      <defs>
        <linearGradient id={id} x1="0" y1=".1" x2=".75" y2="1">
          <stop stopColor="white" stopOpacity=".53" />
          <stop offset=".22" stopColor={piece.ink} />
          <stop offset=".58" stopColor={piece.ink} />
          <stop offset="1" stopColor="#000" stopOpacity=".83" />
        </linearGradient>
        <radialGradient id={id + "-shadow"}>
          <stop />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="327" cy="405" rx="250" ry="27" fill={"url(#" + id + "-shadow)"} opacity=".85" />
      <g transform="translate(300 214)" fill={piece.ink}>
        {Array.from({ length: count }, (_, i) => {
          const t = i / (count - 1)
          const shape =
            index === 0 ? (
              <path
                fillRule="evenodd"
                d="M-118-148H118Q140-148 140-126V126Q140 148 118 148H-118Q-140 148-140 126V-126Q-140-148-118-148ZM-74 0a74 74 0 1 0 148 0a74 74 0 1 0-148 0"
              />
            ) : index === 1 ? (
              <ellipse rx={88 + 94 * Math.sin(Math.PI * t)} ry="31" />
            ) : (
              <path fillRule="evenodd" d="M-99-121H99V121H-99ZM-80-102H80V102H-80Z" />
            )
          const transform =
            index === 0
              ? "translate(" +
                (t * 206 - 103) +
                " " +
                (29 - t * 58) +
                ") skewY(12) scale(.53 1) rotate(" +
                (t * 94 - 10) +
                ")"
              : index === 1
                ? "translate(0 " + (150 - 300 * t) + ")"
                : "translate(" +
                  (230 * t - 115) +
                  " " +
                  (43 - t * 86) +
                  ") rotate(" +
                  (46 * t - 23) +
                  ")"
          return (
            <g transform={transform} key={i}>
              {shape}
              <g stroke="#000" strokeOpacity=".24" strokeWidth="1.4" fill={"url(#" + id + ")"}>
                {shape}
              </g>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

const css = `
.arlo-studio{width:100%;container-type:inline-size;background:#f4f1e9;color:#20201e;font:500 15px/1.4 Inter,Arial,sans-serif;letter-spacing:-.022em}
.arlo-studio *{box-sizing:border-box}
.arlo-studio :is(button,a){font:inherit;color:inherit;background:none;border:none;padding:0;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:.6em;letter-spacing:inherit}
.arlo-studio :is(button,a):hover{text-decoration:underline;text-underline-offset:.3em}
.arlo-studio :is(button,a):focus-visible{outline:3px solid #bf501e;outline-offset:3px}
.arlo-studio :is(h2,h3,p){font:inherit;letter-spacing:inherit;color:inherit;margin:0}
.arlo-studio .ar-nav,.arlo-studio .ar-line{display:flex;align-items:center;justify-content:space-between;gap:1em}
.arlo-studio .ar-nav{padding:2.2cqw 4cqw;font-size:clamp(13px,1.42cqw,23px)}
.ar-nav strong{font-size:1.65em;font-weight:760;letter-spacing:-.075em;margin-right:auto}
.ar-nav strong svg{vertical-align:-.01em;margin-left:.15em}
.arlo-studio .ar-hero{display:grid;grid-template-columns:46% 54%;align-items:center;overflow:hidden;position:relative;padding:1.7cqw 4cqw 2.4cqw;color:#faf7ef;background:var(--ground)}
.arlo-studio .ar-hero h2{font:520 8.4cqw/.93 Inter,Arial,sans-serif;letter-spacing:-.084em;margin:3cqw 0 2cqw;position:relative;z-index:1}
.arlo-studio .ar-meta{font:500 clamp(10px,1.18cqw,19px)/1.4 ui-monospace,monospace;letter-spacing:.05em;text-transform:uppercase}
.arlo-studio .ar-view{margin-top:3cqw;font-size:clamp(13px,1.5cqw,25px);border-bottom:1px solid;padding-bottom:.25em}
.arlo-studio .ar-work{padding:5cqw 4cqw 7cqw}
.arlo-studio .ar-work h3,.arlo-studio .ar-bio h3{font-size:clamp(24px,4.3cqw,86px);letter-spacing:-.067em;line-height:1.04}
.arlo-studio .ar-arrows{display:flex;gap:6px}
.arlo-studio .ar-arrows button{width:clamp(36px,4cqw,64px);aspect-ratio:1;justify-content:center;border:1px solid #8a8983;border-radius:50%;font-size:1.1em}
.arlo-studio .ar-arrows button:hover{background:#20201e;color:#fff;text-decoration:none}
.arlo-studio .ar-list{margin-top:3.8cqw;border-bottom:1px solid #b5b4af}
.arlo-studio .ar-list button{display:grid;grid-template-columns:3ch 1fr 33% auto;text-align:left;width:100%;padding:1.15em 0;border-top:1px solid #b5b4af;font-size:clamp(14px,1.8cqw,28px)}
.arlo-studio .ar-list [aria-pressed=true]{color:#ac350b}
.arlo-studio .ar-list p{max-width:52ch;padding:0 0 2.4em 3.8em;font-size:clamp(13px,1.42cqw,22px);line-height:1.55;text-wrap:pretty}
.arlo-studio .ar-bio{background:#fb5825;color:#201a14;padding:6cqw 4cqw 3cqw;display:grid;gap:6cqw}
.arlo-studio .ar-bio h3{max-width:23ch;text-wrap:balance}
.arlo-studio .ar-bio a{text-decoration:underline;text-underline-offset:.25em}
.arlo-studio .ar-bio .ar-line{font-size:clamp(12px,1.5cqw,24px)}
@media(prefers-reduced-motion:no-preference){
  .arlo-studio .ar-hero svg{animation:ar-turn .64s ease-out}
  @keyframes ar-turn{from{opacity:.25;transform:translateX(5%) rotate(6deg)}}
}
@container (max-width:590px){
  .arlo-studio .ar-nav{padding:1.3em 5cqw}
  .arlo-studio .ar-hero{display:flex;flex-direction:column;align-items:stretch;padding:7cqw 5cqw 0}
  .arlo-studio .ar-hero h2{font-size:14cqw}
  .arlo-studio .ar-view{position:absolute;right:5cqw;top:3.8cqw}
  .arlo-studio .ar-list button{grid-template-columns:2ch 1fr auto}
  .arlo-studio .ar-list button .ar-field{display:none}
  .arlo-studio .ar-list p{padding-left:2.8em}
  .arlo-studio .ar-work,.arlo-studio .ar-bio{padding:8cqw 5cqw}
}
`
export default function StudioPortfolio() {
  const [index, select] = useState(0)
  const active = work[index]
  const start = useRef<HTMLDivElement>(null),
    projects = useRef<HTMLDivElement>(null),
    studio = useRef<HTMLDivElement>(null)
  function visit(node: HTMLDivElement | null) {
    node?.focus({ preventScroll: true })
    node?.scrollIntoView({
      block: "nearest",
      container: "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    } as ScrollIntoViewOptions)
  }
  function cycle(step: number) {
    select((i) => (i + step + work.length) % work.length)
  }
  return (
    <div className="arlo-studio">
      <style>{css}</style>
      <div className="ar-nav" tabIndex={-1} ref={start}>
        <strong>
          Arlo
          <svg aria-hidden="true" viewBox="0 0 24 24" width=".8em" height=".8em">
            <path
              stroke="#de400c"
              strokeWidth="3.6"
              d="M12 0v24M0 12h24M3.5 3.5l17 17M3.5 20.5l17-17"
            />
          </svg>
        </strong>
        <button type="button" onClick={() => visit(projects.current)}>
          Work
        </button>
        <button type="button" onClick={() => visit(studio.current)}>
          Studio ↓
        </button>
      </div>
      <div className="ar-hero" style={{ "--ground": active.ground } as React.CSSProperties}>
        <div aria-live="polite">
          <span className="ar-meta">
            Project 0{index + 1} / 0{work.length}
          </span>
          <h2>{active.name}</h2>
          <div className="ar-meta">{active.field}</div>
          <button type="button" className="ar-view" onClick={() => visit(projects.current)}>
            Project notes ↓
          </button>
        </div>
        <Study key={index} index={index} />
      </div>
      <div className="ar-work" tabIndex={-1} ref={projects}>
        <div className="ar-line">
          <h3>Selected work</h3>
          <div className="ar-arrows">
            <button type="button" aria-label="Previous project" onClick={() => cycle(-1)}>
              ←
            </button>
            <button type="button" aria-label="Next project" onClick={() => cycle(1)}>
              →
            </button>
          </div>
        </div>
        <div className="ar-list">
          {work.map((piece, i) => (
            <div key={piece.name}>
              <button type="button" aria-pressed={i === index} onClick={() => select(i)}>
                <span className="ar-meta">0{i + 1}</span>
                {piece.name}
                <span className="ar-field">{piece.field}</span>
                <span className="ar-meta">{piece.year}</span>
              </button>
              {index === i && <p>{piece.note}</p>}
            </div>
          ))}
        </div>
      </div>
      <div className="ar-bio" tabIndex={-1} ref={studio}>
        <h3>Arlo is a London design studio working across objects, light and exhibition spaces.</h3>
        <div className="ar-line">
          <a href="mailto:hello@example.com">hello@example.com →</a>
          <button type="button" onClick={() => visit(start.current)}>
            Back to top ↑
          </button>
        </div>
      </div>
    </div>
  )
}
