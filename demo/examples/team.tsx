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

const people = [
  { name: "Mia Chen", role: "Art direction", color: "#ffbaa1", mark: "MC" },
  { name: "Jon Bell", role: "Engineering", color: "#b4d4ff", mark: "JB" },
  { name: "Avi Patel", role: "Motion design", color: "#d1bcff", mark: "AP" },
  { name: "Noa Reyes", role: "Copywriting", color: "#c3ebb8", mark: "NR" },
]
const css = `
.tp-crew{container-type:inline-size;width:100%;font:500 15px/1.45 Inter,Arial,sans-serif;letter-spacing:-.025em;background:#e4edf7;color:#172638}
.tp-crew *{box-sizing:border-box}
.tp-frame{display:grid;grid-template-columns:43% 1fr;gap:6%;padding:6cqw;font-size:clamp(14px,1.7cqw,21px)}
.tp-crew h2{font:660 clamp(34px,5cqw,66px)/1.02 Inter,Arial,sans-serif;letter-spacing:-.062em;color:inherit;margin:.44em 0}
.tp-crew button{display:flex;align-items:center;color:inherit;cursor:pointer;font:inherit;letter-spacing:inherit;padding:0;background:none;border:none;text-align:left}
.tp-crew button:focus-visible{outline:3px solid #275ddd;outline-offset:3px}
.tp-crew small{font-size:.88em;color:#546579}
.tp-team{display:flex;align-items:center;min-height:3.5em;margin:.7em 0}
.tp-tag{display:grid;place-items:center;border-radius:100%;background:#d1dfe9;width:2.9em;height:2.9em;font-weight:640;letter-spacing:-.04em;font-size:.9em;flex-shrink:0}
.tp-team .tp-tag{border:.13em solid #e4edf7;font-size:1.1em;margin-right:-.58em}
.tp-crew .tp-reset{font-size:.92em;text-decoration:underline;text-underline-offset:4px}
.tp-crew .tp-reset:disabled{opacity:.45;cursor:default}
.tp-list{padding:1em 1.45em;border-radius:1.3em;background:#fff;align-self:center;box-shadow:0 16px 35px -20px #25456854}
.tp-list button{width:100%;gap:.8em;padding:.98em 0;border-bottom:1px solid #27396320;line-height:1.3}
.tp-list button:last-child{border:0}
.tp-list button small{display:block;margin-top:.25em}
.tp-list button:hover{color:#2556b9}
.tp-list button i{width:1.65em;height:1.65em;border-radius:.49em;display:grid;place-items:center;border:1px solid #b4c3d5;margin-left:auto;font-style:normal;flex-shrink:0}
.tp-list button[aria-pressed=true] i{background:#2058c8;border-color:#2058c8;color:#fff}
@media(prefers-reduced-motion:no-preference){.tp-team .tp-tag,.tp-list button[aria-pressed=true] i{animation:tp-in .33s cubic-bezier(.2,.9,.3,1.38)}@keyframes tp-in{from{opacity:0;transform:scale(.65) translateY(10%)}}}
@container(max-width:540px){.tp-frame{display:block;padding:7cqw}.tp-list{margin-top:1.2em}.tp-team{margin:.4em 0}.tp-list{padding:.5em 1.2em}}
`
export default function TeamPicker() {
  const [team, set] = useState<string[]>([])
  return (
    <section className="tp-crew" aria-label="Project team">
      <style>{css}</style>
      <div className="tp-frame">
        <div>
          <small>Project workspace</small>
          <h2>Build your team.</h2>
          <div aria-live="polite">
            {team.length} of {people.length} selected
          </div>
          <div className="tp-team" aria-hidden="true">
            {people
              .filter((p) => team.includes(p.name))
              .map((p) => (
                <span key={p.name} className="tp-tag" style={{ background: p.color }}>
                  {p.mark}
                </span>
              ))}
            {!team.length && (
              <span
                className="tp-tag"
                style={{ background: "transparent", border: "1px dashed #71889f" }}
              >
                +
              </span>
            )}
          </div>
          <button
            className="tp-reset"
            type="button"
            disabled={!team.length}
            onClick={() => set([])}
          >
            Clear selection
          </button>
        </div>
        <div className="tp-list">
          {people.map((p) => {
            const selected = team.includes(p.name)
            return (
              <button
                key={p.name}
                type="button"
                aria-label={"Select " + p.name}
                aria-pressed={selected}
                onClick={() => set(selected ? team.filter((n) => n !== p.name) : [...team, p.name])}
              >
                <span className="tp-tag" style={{ background: p.color }}>
                  {p.mark}
                </span>
                <span>
                  {p.name}
                  <small>{p.role}</small>
                </span>
                <i aria-hidden="true">{selected ? "✓" : "+"}</i>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
