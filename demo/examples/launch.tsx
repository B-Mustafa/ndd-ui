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
import { useRef, useState } from "react"

const tasks = [
  ["Sign off the new icons", "Art", "IR"],
  ["Check the mobile layout", "Design", "JS"],
  ["Record the launch demo", "Video", "MS"],
  ["Publish the release notes", "Docs", "IR"],
]
const css = `
.orbit-launch{container-type:inline-size;color:#192838;background:#f6f8fa;width:100%;color-scheme:light;font:500 16px/1.45 Inter,Arial,sans-serif;letter-spacing:-.023em}
.orbit-launch *{box-sizing:border-box}
.orbit-launch :is(p,h2,h3){margin:0;font:inherit;color:inherit;letter-spacing:inherit}
.orbit-launch button{border:0;padding:0;color:inherit;background:none;font:inherit;letter-spacing:inherit;cursor:pointer}
.orbit-launch :is(button,summary):focus-visible{outline:3px solid #2168ec;outline-offset:3px}
.orbit-launch button:hover{text-decoration:underline;text-underline-offset:4px}
.orbit-launch .ol-nav,.ol-brand,.ol-line,.ol-entry{display:flex;align-items:center;gap:.8em}
.orbit-launch .ol-nav{padding:2.3cqw 5cqw;font-size:clamp(13px,1.4cqw,21px);border-bottom:1px solid #152a3a24}
.ol-brand{font-size:1.48em;font-weight:720;letter-spacing:-.07em;gap:.34em;margin-right:auto}
.ol-brand svg{width:1.18em}
.orbit-launch .ol-main{display:grid;grid-template-columns:43fr 57fr;gap:4cqw;padding:4.5cqw 5cqw;align-items:center}
.ol-main h2{font-size:6.5cqw;line-height:.98;font-weight:630;letter-spacing:-.078em}
.ol-main p{font-size:clamp(14px,1.69cqw,25px);font-weight:440;margin:2cqw 0 3cqw;max-width:31ch;color:#4d6072;text-wrap:pretty}
.orbit-launch .ol-save{display:inline-flex;align-items:center;gap:1em;background:#164ee8;color:#fff;font-size:clamp(13px,1.34cqw,22px);padding:.88em 1.33em;border-radius:.6em;font-weight:590}
.orbit-launch .ol-save:hover{background:#103da8;text-decoration:none}
.ol-tasks{min-width:0;position:relative;border:1px solid #12294322;background:white;border-radius:1.05em;box-shadow:0 24px 46px -24px #29407542,0 4px 9px #183c6310;font-size:clamp(12px,1.26cqw,24px);padding:1.5em 1.6em 1em}
.ol-line{justify-content:space-between}
.ol-tasks h3{font-weight:650;font-size:1.27em;letter-spacing:-.04em}
.ol-tasks button{color:#47586c;font-size:.95em}
.ol-meter{display:flex;height:.37em;gap:.3em;margin:.85em 0 1.3em}
.ol-meter i{flex:1;background:#e3e9f0;border-radius:2px}
.ol-meter i[data-done=true]{background:#1e60f9}
.ol-entry{cursor:pointer;padding:1em 0;border-top:1px solid #e1e7ed}
.ol-entry input{accent-color:#164ee8;width:1.2em;height:1.2em;margin:0;cursor:pointer;flex-shrink:0}
.ol-entry input:checked+span{text-decoration:line-through;color:#657180}
.ol-entry small{font-size:.87em;color:#576879;margin-left:auto}
.ol-entry b{font:600 .84em/2.4 Inter,system-ui;border-radius:50%;background:#c3ebdf;width:2.4em;text-align:center;flex-shrink:0}
.ol-entry:nth-child(4) b{background:#e2d3fc}
.ol-entry:nth-child(5) b{background:#ffdbac}
.ol-steps{background:#143dd6;color:#fff;padding:5cqw}
.ol-steps h3,.ol-questions h3{font-size:clamp(25px,3.7cqw,60px);font-weight:570;line-height:1.1;letter-spacing:-.052em}
.ol-steps ol{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:4cqw;margin:4cqw 0 0;padding:0}
.ol-steps li{border-top:1px solid #ffffff6e;padding:1.1em 0 .6em;font-size:clamp(14px,1.5cqw,23px);text-wrap:pretty}
.ol-steps b{display:block;font-size:1.15em;letter-spacing:-.04em;margin:0 0 .65em}
.ol-questions{padding:6cqw 5cqw;display:grid;grid-template-columns:35% 1fr;gap:3cqw}
.ol-questions details{border-top:1px solid #1a2c3d30;padding:1.2em 0;font-size:clamp(14px,1.57cqw,25px)}
.ol-questions summary{cursor:pointer;font-weight:590}
.ol-questions p{margin-top:.65em;color:#47586c;font-weight:420}
@container(max-width:760px){
  .orbit-launch .ol-nav{padding-block:1.25em}
  .orbit-launch .ol-main,.ol-questions{grid-template-columns:minmax(0,1fr);gap:8cqw;padding:9cqw 5cqw}
  .ol-main h2{font-size:clamp(36px,10cqw,66px);max-width:12ch}
  .ol-main p{margin:1em 0 1.4em;max-width:43ch}
  .ol-steps{padding:9cqw 5cqw}
  .ol-steps ol{grid-template-columns:1fr}
  .ol-tasks{font-size:clamp(12px,3.3cqw,18px);padding:1.25em}
}
@container(max-width:420px){.ol-entry small{display:none}.ol-entry b{margin-left:auto}.ol-entry{gap:.6em}}
`

export default function ProductLaunch() {
  const [done, setDone] = useState([0, 1])
  const steps = useRef<HTMLDivElement>(null),
    questions = useRef<HTMLDivElement>(null)
  function jump(node: HTMLDivElement | null) {
    node?.focus({ preventScroll: true })
    node?.scrollIntoView({
      block: "nearest",
      container: "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    } as ScrollIntoViewOptions)
  }
  function save() {
    const text = [
      "# Orbit 2.0",
      "",
      ...tasks.map(
        ([name, , owner], i) =>
          "- [" + (done.includes(i) ? "x" : " ") + "] " + name + " (" + owner + ")",
      ),
    ].join("\n")
    const link = document.createElement("a")
    link.href = "data:text/markdown;charset=utf-8," + encodeURIComponent(text)
    link.download = "release-checklist.md"
    link.click()
  }
  return (
    <div className="orbit-launch">
      <style>{css}</style>
      <div className="ol-nav">
        <div className="ol-brand">
          <svg viewBox="0 0 36 36" fill="none" stroke="#164ee8" strokeWidth="3" aria-hidden="true">
            {[0, 60, 120].map((a) => (
              <ellipse
                key={a}
                cx="18"
                cy="18"
                rx="16"
                ry="7"
                transform={"rotate(" + a + " 18 18)"}
              />
            ))}
          </svg>
          Orbit
        </div>
        <button type="button" onClick={() => jump(steps.current)}>
          How it works
        </button>
        <button type="button" onClick={() => jump(questions.current)}>
          FAQ
        </button>
      </div>
      <div className="ol-main">
        <div>
          <h2>Ready to ship?</h2>
          <p>Check off launch tasks with your team. Export the list to your next pull request.</p>
          <button type="button" className="ol-save" onClick={save}>
            Export Markdown <span aria-hidden="true">↓</span>
          </button>
        </div>
        <div className="ol-tasks" role="group" aria-label="Release checklist">
          <div className="ol-line">
            <h3>Orbit 2.0</h3>
            <span aria-live="polite">
              {done.length} / {tasks.length} done
            </span>
          </div>
          <div className="ol-meter" aria-hidden="true">
            {tasks.map(([name], i) => (
              <i key={name} data-done={i < done.length} />
            ))}
          </div>
          {tasks.map(([name, category, owner], i) => (
            <label className="ol-entry" key={name}>
              <input
                type="checkbox"
                checked={done.includes(i)}
                onChange={() =>
                  setDone((old) => (old.includes(i) ? old.filter((x) => x !== i) : [...old, i]))
                }
              />
              <span>{name}</span>
              <small>{category}</small>
              <b>{owner}</b>
            </label>
          ))}
          <button type="button" onClick={() => setDone([0, 1])}>
            Reset example
          </button>
        </div>
      </div>
      <div ref={steps} tabIndex={-1} className="ol-steps">
        <h3>From checklist to pull request</h3>
        <ol>
          <li>
            <b>01 &nbsp; Review</b>Check the owner and the task before you mark an item complete.
          </li>
          <li>
            <b>02 &nbsp; Export</b>Download the Markdown file. It includes open work and finished
            tasks.
          </li>
          <li>
            <b>03 &nbsp; Share</b>Paste the list into a pull request so reviewers can see what’s
            left.
          </li>
        </ol>
      </div>
      <div ref={questions} tabIndex={-1} className="ol-questions">
        <h3>Questions</h3>
        <div>
          <details>
            <summary>Where does the checklist live?</summary>
            <p>The example runs in this tab. Export a copy before you refresh the page.</p>
          </details>
          <details>
            <summary>Can I edit the exported file?</summary>
            <p>
              Yes. Open it in any text editor to add tasks, change names or update the checkboxes.
            </p>
          </details>
          <details>
            <summary>Does this need a GitHub account?</summary>
            <p>
              You can create and download a checklist without signing in. The file works in any
              editor that supports Markdown task lists.
            </p>
          </details>
        </div>
      </div>
    </div>
  )
}
