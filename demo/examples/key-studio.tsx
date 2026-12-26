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

const finishes = [
  {
    name: "Matcha",
    case: "#95a889",
    key: "#eeeadd",
    edge: "#b5c2a2",
    accent: "#f7a33c",
    ink: "#233022",
    bg: "#c6d2bb",
  },
  {
    name: "Blueberry",
    case: "#888acf",
    key: "#f1efff",
    edge: "#adabe9",
    accent: "#f87e80",
    ink: "#241e4f",
    bg: "#cbccf1",
  },
  {
    name: "Clay",
    case: "#ce7d59",
    key: "#f4e6d3",
    edge: "#e7a27c",
    accent: "#ffdc71",
    ink: "#451c13",
    bg: "#efd0bd",
  },
]
const rows = [
  "esc 1 2 3 4 5 6 7 8 9 0 - = ←",
  "tab Q W E R T Y U I O P [ ] \\",
  "caps A S D F G H J K L ; ' enter",
  "shift Z X C V B N M , . / ↑ fn",
  "ctrl alt cmd space alt ← ↓ →",
]
const style = `
.kit {container-type:inline-size;width:100%;font:500 15px/1.42 Inter,Arial,sans-serif;letter-spacing:-.03em;background:#fcfbf7;color:#202220}
.kit *{box-sizing:border-box}
.kit button{font:inherit;color:inherit;border:0;padding:0;background:none;cursor:pointer;letter-spacing:inherit;display:inline-flex;align-items:center;justify-content:center}
.kit button:focus-visible{outline:3px solid #4056cf;outline-offset:4px}
.kit-wrap{display:grid;grid-template-columns:55% 1fr}
.kit-photo{position:relative;display:grid;place-items:center;overflow:hidden;isolation:isolate;background:linear-gradient(138deg,#fff5,#0001),var(--paper);min-height:41cqw}
.kit-photo:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,#fff2 0 28%,transparent 44% 70%,#00000009 90%)}
.kit-stamp{position:absolute;inset:7% 7% auto;display:flex;justify-content:space-between;font:600 clamp(10px,1.33cqw,17px)/1.3 monospace;letter-spacing:.08em}
.kit-board{width:90%;display:grid;aspect-ratio:2.65;gap:1.3%;padding:3.5% 2.6%;border-radius:1.6cqw;background:var(--case);
 box-shadow:inset 0 .3cqw .2cqw #ffffff7a,inset 0 -.2cqw #0002,0 .76cqw color-mix(in srgb,var(--case),black 38%),0 1.4cqw 1cqw #1113,0 3.6cqw 3.5cqw -1cqw #151d1670;
 transform:perspective(95cqw) rotateX(22deg) rotateZ(-16deg)}
.kit-row{display:flex;gap:.4%;min-height:0}
.kit-key{flex:1 1 0;min-width:0;font:bold .92cqw monospace;display:grid;place-items:center;background:linear-gradient(145deg,#fff3,transparent),var(--key);
 border-radius:.47cqw;box-shadow:0 .3cqw .04cqw color-mix(in srgb,var(--key),black 30%),0 .39cqw .26cqw #0007,inset 0 .13cqw #fff7,inset 0 -.22cqw .2cqw #0001}
.kit-key.edge{--key:var(--edge)}
.kit-key.hit{--key:var(--accent)}
.kit-info{padding:clamp(24px,4.5cqw,76px);align-self:center;font-size:clamp(13px,1.65cqw,20px)}
.kit-name{display:block;font-size:clamp(11px,1.3cqw,15px);text-transform:uppercase;letter-spacing:.11em}
.kit-info h2{margin:.25em 0;font:670 clamp(38px,5.15cqw,84px)/1 Inter,Arial,sans-serif;letter-spacing:-.075em;color:inherit}
.kit-info p{font:inherit;margin:0 0 1.6em;letter-spacing:-.02em;color:#535650}
.kit-finishes{display:flex;gap:.9em;margin:.8em 0 1.5em;padding-left:.12em}
.kit .kit-color{width:2.1em;aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1px #10200a1f}
.kit .kit-color[aria-pressed=true]{box-shadow:0 0 0 3px #fcfbf7,0 0 0 4.5px #202220}
.kit-switches{display:flex;gap:.5em;margin:.6em 0 1.4em}
.kit-switches button{padding:.74em 1em;flex:1;border-radius:.56em;border:1px solid #cccdc7}
.kit-switches button[aria-pressed=true]{background:#e9ece5;border-color:#242623}
.kit .kit-bag{width:100%;background:#202220;color:white;justify-content:space-between;padding:1.05em 1.2em;border-radius:.72em;font-weight:620}
.kit-bag:hover{background:#353933}
@container (max-width:590px){
 .kit-wrap{grid-template-columns:1fr}
 .kit-photo{min-height:72cqw}
 .kit-key{font-size:1.6cqw;border-radius:.8cqw;box-shadow:0 .6cqw .12cqw #0005,0 .8cqw .42cqw #0006,inset 0 .2cqw #fffa}
 .kit-board{border-radius:3cqw}
}
@media(prefers-reduced-motion:no-preference){
 .kit-photo,.kit-board,.kit-key{transition:background-color .45s,transform .45s ease}
 .kit-board{animation:kit-snap .5s cubic-bezier(.2,.88,.24,1.22)}
 .kit-key:hover{transform:translateY(.35cqw)}
 @keyframes kit-snap{from{transform:perspective(95cqw) rotateX(34deg) rotateZ(-12deg) translateY(-3%)}}
}
`
export default function KeyStudio() {
  const [finish, choose] = useState(finishes[0])
  const [switches, change] = useState("Linear")
  const [added, add] = useState(false)
  const price = switches === "Linear" ? 119 : 129
  return (
    <section className="kit" aria-label="Keyboard configurator">
      <style>{style}</style>
      <div className="kit-wrap">
        <div
          className="kit-photo"
          aria-hidden="true"
          style={
            {
              "--paper": finish.bg,
              "--key": finish.key,
              "--case": finish.case,
              "--edge": finish.edge,
              "--accent": finish.accent,
              color: finish.ink,
            } as React.CSSProperties
          }
        >
          <span className="kit-stamp">
            <span>KEY / 62</span>
            <span>0{finishes.indexOf(finish) + 1} — 03</span>
          </span>
          <div className="kit-board" key={finish.name}>
            {rows.map((row, i) => (
              <div className="kit-row" key={i}>
                {row.split(" ").map((label, j) => (
                  <span
                    key={j}
                    className={
                      "kit-key " +
                      (label === "esc" || label === "enter"
                        ? "hit"
                        : label.length > 1 || i === 4 || label === "↑" || label === "←"
                          ? "edge"
                          : "")
                    }
                    style={{ flexGrow: label === "space" ? 6 : label.length > 1 ? 1.58 : 1 }}
                  >
                    {label === "space" ? "" : label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="kit-info">
          <span className="kit-name">Fieldwork / Input series</span>
          <h2>Key 62</h2>
          <p>Compact mechanical keyboard with hot-swappable switches.</p>
          <div>
            Finish · <strong>{finish.name}</strong>
          </div>
          <div className="kit-finishes" role="group" aria-label="Keyboard finish">
            {finishes.map((f) => (
              <button
                type="button"
                key={f.name}
                aria-label={f.name}
                title={f.name}
                className="kit-color"
                aria-pressed={f === finish}
                style={{ background: f.case }}
                onClick={() => {
                  choose(f)
                  add(false)
                }}
              />
            ))}
          </div>
          Switches
          <div className="kit-switches" role="group" aria-label="Switches">
            {["Linear", "Tactile"].map((s) => (
              <button
                type="button"
                key={s}
                aria-pressed={s === switches}
                onClick={() => {
                  change(s)
                  add(false)
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="kit-bag"
            aria-pressed={added}
            onClick={() => add(!added)}
          >
            <span>{added ? "Remove from bag" : "Add to bag"}</span>
            <span aria-live="polite">${price}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
