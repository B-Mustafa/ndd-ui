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
.tp-crew{container-type:inline-size;width:100%;font:480 15px/1.42 Inter,Arial,sans-serif;letter-spacing:-.022em;background:#17191b;color:#f4f4f3;color-scheme:dark}
.tp-crew *{box-sizing:border-box}
.tp-frame{display:grid;grid-template-columns:1fr 40%;gap:7%;padding:5.5cqw;font-size:clamp(14px,1.53cqw,21px)}
.tp-crew :is(h2,h3){font:550 clamp(24px,3.2cqw,54px)/1.12 Inter,Arial,sans-serif;letter-spacing:-.055em;color:inherit;margin:0 0 .8em}
.tp-crew h3{font-size:1.32em}
.tp-crew :is(button,input,select){display:flex;align-items:center;color:inherit;cursor:pointer;font:inherit;letter-spacing:inherit;padding:0;background:none;border:none;text-align:left}
.tp-crew :is(button,input,select):focus-visible{outline:2px solid #acdbff;outline-offset:3px}
.tp-crew small{font-size:.87em;color:#bdbfc3}
.tp-find{display:flex;align-items:center;gap:.7em;background:#242629;border:1px solid #383b40;border-radius:.5em;padding:.6em .84em;margin:0 0 .6em}
.tp-find input{width:100%;min-width:0;font-size:1em;cursor:text}
.tp-find input::placeholder{color:#a7a9ad}
.tp-find input:focus-visible{outline:none}
.tp-find:focus-within{outline:2px solid #acdbff;outline-offset:2px}
.tp-list button{width:100%;gap:.96em;padding:.92em .1em;border-bottom:1px solid #383b40;line-height:1.3}
.tp-list button:last-child{border:0}
.tp-list button small{display:block;margin-top:.18em}
.tp-list button:hover{color:#a5cfff}
.tp-list button i{width:1.6em;height:1.6em;border-radius:.45em;display:grid;place-items:center;border:1px solid #75777b;margin-left:auto;font-style:normal;flex-shrink:0}
.tp-list button[aria-pressed=true] i{background:#adceff;border-color:#adceff;color:#111}
.tp-tag{display:grid;place-items:center;border-radius:50%;color:#17191b;width:2.77em;height:2.77em;font-weight:655;letter-spacing:-.045em;font-size:.9em;flex-shrink:0}
.tp-team{display:flex;flex-direction:column;background:#222427;border:1px solid #3c3d41;border-radius:.65em;padding:1.5em}
.tp-team label,.tp-controls{display:flex;align-items:center;justify-content:space-between;gap:.75em;flex-wrap:wrap}
.tp-team label{padding:.9em 0;font-size:.93em;border-bottom:1px solid #42454b}
.tp-team select{border:1px solid #5b5f65;font-size:.93em;border-radius:.35em;padding:.38em .4em;background:#303439}
.tp-controls{margin-top:auto;padding-top:1.35em;font-size:.91em}
.tp-crew .tp-reset{text-decoration:underline;text-underline-offset:4px}
.tp-crew button:disabled{opacity:.5;cursor:default}
.tp-team .tp-copy{border-radius:.42em;padding:.66em 1em;background:#f1f2f4;color:#121214;font-weight:560}
.tp-team .tp-empty{margin-block:1.4em;max-width:24ch;font-weight:430;line-height:1.55}
.tp-crew textarea{background:#141516;color:inherit;width:100%;padding:.6em;margin-top:.6em;border:1px solid #545557}
@media(prefers-reduced-motion:no-preference){.tp-team label,.tp-list button[aria-pressed=true] i{animation:tp-in .23s ease-out}@keyframes tp-in{from{opacity:0;transform:translateY(.33em)}}}
@container(max-width:660px){.tp-frame{display:block;padding:6cqw}.tp-team{margin-top:1em;padding:1.3em}.tp-list button{padding:.8em 0}}
`
export default function TeamPicker() {
  const [team, set] = useState<string[]>([])
  const [access, assign] = useState<Record<string, string>>({})
  const [term, search] = useState("")
  const visible = people.filter((p) =>
    (p.name + " " + p.role).toLowerCase().includes(term.trim().toLowerCase()),
  )
  const roster = team.map((name) => name + " — " + (access[name] ?? "Viewer")).join("\n")
  const [copied, feedback] = useState("")
  async function copy() {
    try {
      await navigator.clipboard.writeText(roster)
      feedback("Copied")
    } catch {
      feedback("Manual")
    }
  }
  return (
    <section className="tp-crew" aria-label="Project team">
      <style>{css}</style>
      <div className="tp-frame">
        <div>
          <h2>Project access</h2>
          <div className="tp-find">
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <circle cx="8" cy="8" r="6" />
              <path d="M13 13l5 5" />
            </svg>
            <input
              type="search"
              aria-label="Filter people"
              placeholder="Filter by name or role"
              value={term}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <div className="tp-list">
            {visible.map((p) => {
              const selected = team.includes(p.name)
              return (
                <button
                  key={p.name}
                  type="button"
                  aria-label={"Select " + p.name}
                  aria-pressed={selected}
                  onClick={() => {
                    feedback("")
                    set(selected ? team.filter((n) => n !== p.name) : [...team, p.name])
                  }}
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
            {!visible.length && (
              <small role="status">No matches. Try a different name or role.</small>
            )}
          </div>
        </div>
        <div className="tp-team">
          <h3>Access list</h3>
          <small aria-live="polite">
            {team.length} of {people.length} selected
          </small>
          {!team.length && (
            <small className="tp-empty">
              Select people to assign access levels and copy the list.
            </small>
          )}
          {team.map((name) => (
            <label key={name}>
              {name}
              <select
                value={access[name] ?? "Viewer"}
                onChange={(e) => {
                  assign({ ...access, [name]: e.target.value })
                  feedback("")
                }}
              >
                <option>Viewer</option>
                <option>Editor</option>
                <option>Admin</option>
              </select>
            </label>
          ))}
          <div className="tp-controls">
            <button
              type="button"
              className="tp-reset"
              disabled={!team.length}
              onClick={() => {
                set([])
                feedback("")
                assign({})
              }}
            >
              Clear selection
            </button>
            <button
              className="tp-copy"
              disabled={!team.length}
              type="button"
              onClick={copy}
              aria-live="polite"
            >
              {copied === "Copied" ? "Copied" : "Copy list"}
            </button>
          </div>
          {copied === "Manual" && (
            <textarea
              aria-label="Copy access list manually"
              onFocus={(e) => e.target.select()}
              readOnly
              value={roster}
            />
          )}
        </div>
      </div>
    </section>
  )
}
