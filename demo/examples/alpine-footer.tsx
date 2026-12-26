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

import { useRef, useState, useId } from "react"

const valleys = [
  {
    name: "Spiti",
    sky: ["#47459e", "#f59786", "#ffcc7f"],
    ridge: ["#c7615b", "#a43e44", "#612346", "#291b3f", "#17132a"],
    sun: "#fff9c2",
  },
  {
    name: "Zanskar",
    sky: ["#3b737e", "#8fcbb6", "#fbecba"],
    ridge: ["#91b697", "#659685", "#295f61", "#113943", "#0b222d"],
    sun: "#fff8d3",
  },
  {
    name: "Lahaul",
    sky: ["#101332", "#545baa", "#fead98"],
    ridge: ["#947aa8", "#5c5387", "#3f376d", "#23234b", "#11132e"],
    sun: "#e5eeff",
  },
]
function mountains(seed: number) {
  const outlines = Array.from({ length: 5 }, (_, i) => {
    let path = "M0 410"
    for (let x = 0; x <= 1200; x += 3) {
      let y = 189 + i * 42 + (i % 2 ? 1 : -1) * 0.045 * (x - 600)
      for (let j = 0; j < 8; j++) {
        const phase = seed * 77 + i * 51 + j * 13
        y += Math.cos(phase + x * 0.009 * 2 ** j) * 54 * (1 - i * 0.1) * 0.55 ** j
      }
      path += "L" + x + " " + Math.round(y)
    }
    return path + "V410Z"
  })
  return outlines
}
const paths = valleys.map((_, i) => mountains(i + 1))
const css = `
.rl-base{width:100%;container-type:inline-size;background:var(--rock);color:#fffcf3;font:500 14px/1.36 Inter,Arial,sans-serif;letter-spacing:-.022em}
.rl-base *{box-sizing:border-box}
.rl-scene{position:relative;isolation:isolate}
.rl-scene svg{width:100%;height:auto;display:block}
.rl-scene h2{font:500 10.6cqw/.95 Georgia,serif;margin:0;color:inherit;letter-spacing:-.083em;position:absolute;top:3.2cqw;left:4cqw;pointer-events:none;text-shadow:0 2px 24px #25153055}
.rl-tools,.rl-choices,.rl-credit,.rl-choices button,.rl-base .rl-save{display:flex;align-items:center;flex-wrap:wrap;gap:1.25em}
.rl-tools,.rl-credit{margin-inline:4cqw;justify-content:space-between;font-size:clamp(13px,1.5cqw,22px)}
.rl-tools{padding:1.7em 0;border-bottom:1px solid #fff5}
.rl-credit{padding:1.4em 0;font-size:clamp(12px,1.28cqw,19px);color:#fffcf3cd}
.rl-base button{font:inherit;letter-spacing:inherit;color:inherit;border:none;padding:0;background:none;cursor:pointer}
.rl-base button:hover{text-decoration:underline;text-underline-offset:.3em}
.rl-base button:focus-visible{outline:2px solid;outline-offset:5px}
.rl-choices button{gap:.45em;min-height:34px}
.rl-choices button::before{content:"";display:block;width:.6em;aspect-ratio:1;border:1px solid;border-radius:50%}
.rl-choices [aria-pressed=true]::before{background:currentColor}
.rl-base .rl-save{border:1px solid #fffcf3aa;border-radius:2em;padding:.67em 1.15em;gap:1em}
@media(prefers-reduced-motion:no-preference){
 .rl-scene svg{animation:rl-show .6s ease-out}
 .rl-scene circle{transition:transform .65s cubic-bezier(.15,.72,.2,1)}
 @keyframes rl-show{from{opacity:.6}}
}
@container(max-width:550px){
 .rl-scene svg{height:44cqw}
 .rl-scene h2{font-size:14cqw;top:5cqw}
 .rl-tools,.rl-credit{gap:.8em;margin-inline:6cqw;padding:1.2em 0}
 .rl-credit{display:grid;gap:.4em}
 .rl-choices{gap:1em}
}
`
export default function AlpineFooter() {
  const [valley, pick] = useState(0)
  const site = valleys[valley]
  const drawing = useRef<SVGSVGElement>(null)
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "") + "-sky"
  function save() {
    const svg = drawing.current!.cloneNode(true) as SVGSVGElement
    svg.setAttribute("width", "2400")
    svg.setAttribute("height", "820")
    svg.removeAttribute("class")
    const text = new XMLSerializer().serializeToString(svg)
    const href = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }))
    const link = document.createElement("a")
    link.href = href
    link.download = site.name.toLowerCase() + ".svg"
    link.click()
    setTimeout(() => URL.revokeObjectURL(href), 1000)
  }
  return (
    <footer
      className="rl-base"
      style={{ "--rock": site.ridge[4] } as React.CSSProperties}
      aria-label="Ridgeline journal"
    >
      <style>{css}</style>
      <div className="rl-scene">
        <h2>Ridgeline</h2>
        <svg
          key={site.name}
          ref={drawing}
          viewBox="0 0 1200 410"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          onPointerMove={(e) => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
            const box = e.currentTarget.getBoundingClientRect()
            const u = (e.clientX - box.left) / box.width,
              v = (e.clientY - box.top) / box.height
            e.currentTarget.querySelector("circle")!.style.transform =
              "translate(" + (u - 0.5) * 300 + "px," + (v * 128 - 47) + "px)"
          }}
          onPointerLeave={(e) =>
            e.currentTarget.querySelector("circle")!.style.removeProperty("transform")
          }
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2=".1" y2=".65">
              {site.sky.map((color, i) => (
                <stop key={i} stopColor={color} offset={i * 0.5} />
              ))}
            </linearGradient>
          </defs>
          <path fill={"url(#" + id + ")"} d="M0 0h1200v410H0z" />
          <circle cx="892" cy="144" r="73" fill={site.sun} />
          {paths[valley].map((d, i) => (
            <path key={i} d={d} fill={site.ridge[i]} />
          ))}
        </svg>
      </div>
      <div className="rl-tools">
        <div className="rl-choices" role="group" aria-label="Choose a landscape">
          {valleys.map((v, i) => (
            <button key={v.name} type="button" aria-pressed={i === valley} onClick={() => pick(i)}>
              {v.name}
            </button>
          ))}
        </div>
        <button className="rl-save" type="button" onClick={save}>
          Save landscape <span aria-hidden="true">↓</span>
        </button>
      </div>
      <div className="rl-credit">
        <span>© Ridgeline Journal</span>
        <span>Himalayan studies &nbsp; / &nbsp; 0{valley + 1} of 03</span>
      </div>
    </footer>
  )
}
