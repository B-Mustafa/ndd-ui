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
import { useState, useId } from "react"

const events = [
  {
    name: ["Off", "Grid"],
    date: "14 JUN",
    time: "10 AM – 1 PM",
    topic: "Creative coding",
    copy: "Build a living poster with type, loops and a few lines of code.",
    detail:
      "Studio 04 · Bring a laptop. We’ll explore printed grids, write our first loop and export a poster.",
    paper: "#f5efdf",
    ink: "#22201c",
    accent: "#ff501e",
  },
  {
    name: ["Soft", "Type"],
    date: "21 JUN",
    time: "2 PM – 5 PM",
    topic: "Lettering",
    copy: "Cut, fold and stretch a set of letters into a playful new typeface.",
    detail:
      "Print room · Paper and tools provided. Sketch letterforms, build a paper alphabet and pull a print.",
    paper: "#d5c9ff",
    ink: "#171037",
    accent: "#5132ed",
  },
  {
    name: ["In", "Orbit"],
    date: "28 JUN",
    time: "4 PM – 7 PM",
    topic: "Motion design",
    copy: "Make a seamless loop using rhythm, rotation and a single shape.",
    detail:
      "Studio 02 · Bring your laptop. Storyboard a loop, choreograph a shape and render a six-second animation.",
    paper: "#d6f765",
    ink: "#17221c",
    accent: "#05765d",
  },
]
const css = `
.fc-poster {container-type:inline-size; width:100%;font-family:Inter,Arial,sans-serif;letter-spacing:-.035em; overflow:hidden;isolation:isolate}
.fc-poster *{box-sizing:border-box}
.fc-poster button{display:inline-flex;align-items:center;justify-content:center;gap:.9em;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;cursor:pointer;padding:0;letter-spacing:-.025em}
.fc-poster button:focus-visible{outline:3px solid currentColor;outline-offset:3px}
.fc-inside{padding:3.1cqw 4.6cqw;position:relative}
.fc-line{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:clamp(12px,1.55cqw,21px);font-weight:620}
.fc-brand {display:flex;gap:.32em;align-items:center;font-size:1.34em;font-weight:800;letter-spacing:-.065em}
.fc-poster .fc-mono{font:600 clamp(10px,1.23cqw,16px)/1.4 ui-monospace,monospace;letter-spacing:.04em;text-transform:uppercase}
.fc-body{display:grid;grid-template-columns:47% 53%;align-items:center;padding:4cqw 0 5cqw;min-height:45cqw}
.fc-info{position:relative;z-index:1}
.fc-poster h2 {font:760 12.4cqw/.82 Inter,Arial,sans-serif;color:inherit;letter-spacing:-.094em;margin:2.4cqw 0}
.fc-poster p{color:inherit;font:460 clamp(14px,1.78cqw,24px)/1.38 Inter,Arial,sans-serif;letter-spacing:-.03em;max-width:31ch;margin:2.6cqw 0;text-wrap:pretty}
.fc-poster .fc-more{padding:.8em 1.18em;border-radius:3em;font-size:clamp(13px,1.63cqw,22px);font-weight:600;border:0}
.fc-poster .fc-more:focus-visible {outline-color:var(--fg-poster)}
.fc-art{width:115%;margin:-10% 0 -10% -7%; pointer-events:none}
.fc-bottom{border-top:1.5px solid;padding-top:1.8cqw}
.fc-nav {display:flex;align-items:center;gap:6px}
.fc-nav button{width:clamp(38px,4.4cqw,62px);aspect-ratio:1;border-radius:100%;font-size:1.3em}
.fc-nav button:hover{background:#0001}
.fc-poster .fc-agenda{padding:1.2em 0 0;border-top:1px solid;margin-bottom:.5em;max-width:none}
@media(prefers-reduced-motion:no-preference){
  .fc-art{animation:fc-arrive .8s cubic-bezier(.17,.88,.35,1) both,fc-turn 4.3s cubic-bezier(.18,.64,.24,1) both}
  .fc-info{animation:fc-in .48s ease both}
  @keyframes fc-arrive{from{opacity:0;transform:scale(.65)}}
  @keyframes fc-in{from{opacity:0;transform:translateY(10px)}}
  @keyframes fc-turn{from{rotate:-55deg}}
}
@container(max-width:540px){
  .fc-inside{padding:5.8cqw}
  .fc-body{padding:9cqw 0 6cqw;position:relative;display:block}
  .fc-art{width:50cqw;position:absolute;right:-5.8cqw;top:1cqw;margin:0}
  .fc-poster h2{font-size:18cqw;margin:5cqw 0 6cqw}
  .fc-poster p{max-width:84%;margin:0 0 5cqw}
  .fc-bottom{padding-top:4cqw}
  .fc-bottom .fc-date{display:grid;gap:.2em}
  .fc-date i{display:none}
  .fc-nav .fc-mono{white-space:nowrap}
}
`
export default function PosterHero() {
  const [index, setIndex] = useState(0)
  const [expanded, expand] = useState(false)
  const id = useId()
  const show = (step: number) => {
    setIndex((index + step + events.length) % events.length)
    expand(false)
  }
  const item = events[index]
  return (
    <section
      aria-label="Workshop program"
      className="fc-poster"
      style={
        { background: item.paper, color: item.ink, "--fg-poster": item.ink } as React.CSSProperties
      }
    >
      <style>{css}</style>
      <div className="fc-inside">
        <div className="fc-line">
          <span className="fc-brand">
            <svg width="1.17em" height="1.17em" viewBox="0 0 32 32" aria-hidden="true">
              {[0, 45, 90, 135].map((a) => (
                <path
                  key={a}
                  d="M16 0V32"
                  transform={`rotate(${a} 16 16)`}
                  stroke="currentColor"
                  strokeWidth="5"
                />
              ))}
            </svg>
            Form Club
          </span>
          <span className="fc-mono">Summer series</span>
        </div>
        <div className="fc-body">
          <div className="fc-info" aria-live="polite">
            <div key={item.topic}>
              <div className="fc-mono">{item.topic}</div>
              <h2>
                {item.name[0]}
                <br />
                {item.name[1]}
              </h2>
              <p>{item.copy}</p>
            </div>
            <button
              className="fc-more"
              type="button"
              style={{ color: item.paper, background: item.ink }}
              aria-expanded={expanded}
              aria-controls={id}
              onClick={() => expand(!expanded)}
            >
              {expanded ? "Hide details" : "Workshop details"}
              <span aria-hidden="true">{expanded ? "−" : "+"}</span>
            </button>
          </div>
          <svg key={index} className="fc-art" viewBox="-245 -245 490 490" aria-hidden="true">
            <g fill="none" strokeWidth={index === 1 ? 6 : 4.4}>
              {Array.from({ length: 60 }, (_, i) => {
                const a = i * 6,
                  rad = (a * Math.PI) / 180
                return (
                  <ellipse
                    key={i}
                    transform={`rotate(${a}) translate(${110 + 18 * Math.cos(rad * 3)} 0) rotate(${a / 2 + index * 30})`}
                    rx={index === 1 ? 70 : 99}
                    ry={index === 2 ? 23 : 48}
                    stroke={i < 35 ? item.accent : item.ink}
                  />
                )
              })}
            </g>
          </svg>
        </div>
        <div id={id} hidden={!expanded}>
          <p className="fc-agenda">{item.detail}</p>
        </div>
        <div className="fc-line fc-bottom">
          <span className="fc-mono fc-date">
            <span>{item.date}</span>
            <i aria-hidden="true"> &nbsp; / &nbsp; </i>
            <span>{item.time}</span>
          </span>
          <div className="fc-nav">
            <span className="fc-mono" style={{ marginRight: 6 }}>
              0{index + 1} / 03
            </span>
            <button type="button" aria-label="Previous workshop" onClick={() => show(-1)}>
              ←
            </button>
            <button type="button" aria-label="Next workshop" onClick={() => show(1)}>
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
