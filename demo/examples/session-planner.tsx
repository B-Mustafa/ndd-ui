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

// Times are UTC. The preview never writes to a calendar.
const sessions = [
  {
    time: "09:30",
    end: "10:00",
    name: "Type on the street",
    host: "Leena Shah",
    room: "West",
    kind: "Talk",
  },
  {
    time: "10:15",
    end: "11:00",
    name: "Drawing with light",
    host: "Sam Lee",
    room: "East",
    kind: "Lab",
  },
  {
    time: "10:15",
    end: "11:00",
    name: "After the grid",
    host: "Ines Ruiz",
    room: "West",
    kind: "Talk",
  },
  {
    time: "11:15",
    end: "12:00",
    name: "Sound as a material",
    host: "Arun Roy",
    room: "East",
    kind: "Lab",
  },
]
const date = "20270312"
const options = ["All", "Talk", "Lab", "Saved"]
const css = `
.sp-day{container-type:inline-size;width:100%;background:#1c2459;color:#f8f4ec;font:500 15px/1.4 Inter,Arial,sans-serif;letter-spacing:-.02em}
.sp-day *{box-sizing:border-box}
.sp-day button{border:0;padding:0;background:none;color:inherit;cursor:pointer;font:inherit;letter-spacing:inherit}
.sp-day button:focus-visible{outline:3px solid #fbcb82;outline-offset:4px}
.sp-day button:disabled{opacity:.5;cursor:default}
.sp-wrap{padding:4.7cqw 5cqw;font-size:clamp(13px,1.56cqw,22px)}
.sp-wrap header,.sp-wrap nav,.sp-bottom,.sp-tabs,.sp-date{display:flex;align-items:center;justify-content:space-between;gap:1em;flex-wrap:wrap}
.sp-wrap h2{font:560 clamp(40px,6.2cqw,90px)/.95 Inter,Arial,sans-serif;color:inherit;letter-spacing:-.079em;margin:0}
.sp-wrap header svg{width:6.8em}
.sp-wrap nav{margin:2em 0 1em}
.sp-date,.sp-row time{font:500 .93em ui-monospace,monospace}
.sp-row{display:grid;grid-template-columns:13% 1fr 20% auto;align-items:center;gap:1.4em;padding:1em 0;border-top:1px solid #fbf9ff60}
.sp-row strong{font-size:1.32em;line-height:1.14;letter-spacing:-.04em;font-weight:550;display:block}
.sp-row small{display:block;color:#c6cae7;font-size:.89em;margin-top:.24em}
.sp-tabs button{border-bottom:1px solid transparent;padding:.35em 0;color:#c6cae7}
.sp-tabs [aria-pressed=true],.sp-tabs button:hover{color:#fff;border-color:currentColor}
.sp-row button{display:grid;place-items:center;border-radius:50%;border:1px solid #ffffff9e;width:2.5em;height:2.5em}
.sp-row button svg{width:1.2em}
.sp-row [aria-pressed=true],.sp-row button:hover{background:#ffce91;color:#14183a;border-color:#ffce91}
.sp-bottom{padding-top:1.4em;border-top:1px solid #fbf9ff60}
.sp-bottom button{border-bottom:1px solid;padding-bottom:.2em}
.sp-empty{padding:3em 0}
@media(prefers-reduced-motion:no-preference){
 .sp-row button{transition:background .25s}
 .sp-row [aria-pressed=true] svg{animation:sp-tick .38s ease-out}
 @keyframes sp-tick{from{transform:rotate(-120deg) scale(.6)}}
}
@container(max-width:540px){
 .sp-wrap{padding:8cqw 6cqw}
 .sp-wrap header svg{width:4.5em}
 .sp-wrap h2{font-size:10cqw}
 .sp-row{grid-template-columns:1fr auto;gap:.55em}
 .sp-row button{grid-column:2;grid-row:1/4}
 .sp-row strong{font-size:1.27em}
 .sp-row time{color:#ffce91}
 .sp-bottom{gap:.6em}
}
`
export default function SessionPlanner() {
  const [filter, pick] = useState("All")
  const [booked, save] = useState<typeof sessions>([])
  const visible = sessions.filter(
    (s) => filter === "All" || filter === s.kind || (filter === "Saved" && booked.includes(s)),
  )
  const [message, announce] = useState("")
  function toggle(s: (typeof sessions)[number]) {
    if (booked.includes(s)) {
      save(booked.filter((other) => other !== s))
      announce("Removed " + s.name)
      return
    }
    const clashes = booked.filter((other) => other.time < s.end && s.time < other.end)
    save([...booked.filter((other) => !clashes.includes(other)), s])
    announce(
      clashes.length
        ? "Replaced " + clashes.map((other) => other.name).join(", ") + " in this time slot."
        : "Added " + s.name,
    )
  }
  function download() {
    const stamp = new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d+Z/, "Z")
    const time = (value: string) => date + "T" + value.replace(":", "") + "00Z"
    const escape = (s: string) => s.replace(/([\\,;])/g, "\\$1").replace(/\r?\n/g, "\\n")
    const events = sessions.flatMap((s, i) =>
      booked.includes(s)
        ? [
            "BEGIN:VEVENT",
            "UID:forma-" + date + "-" + i + "@example.com",
            "DTSTAMP:" + stamp,
            "DTSTART:" + time(s.time),
            "DTEND:" + time(s.end),
            "SUMMARY:" + escape(s.name),
            "DESCRIPTION:" + escape(s.host),
            "LOCATION:" + escape(s.room + " Hall"),
            "END:VEVENT",
          ]
        : [],
    )
    const data = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//NDD UI//Forma//EN",
      ...events,
      "END:VCALENDAR",
      "",
    ].join("\r\n")
    const link = document.createElement("a")
    link.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(data)
    link.download = "forma.ics"
    link.click()
  }
  return (
    <section className="sp-day" aria-label="Conference schedule">
      <style>{css}</style>
      <div className="sp-wrap">
        <header>
          <h2>Forma Day</h2>
          <svg viewBox="0 0 100 42" aria-hidden="true" fill="#ffce91">
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} transform={"translate(" + i * 11 + " 0)"} d="M0 0h8l13 42h-8z" />
            ))}
          </svg>
        </header>
        <nav aria-label="Schedule filters">
          <div className="sp-tabs">
            {options.map((option) => (
              <button
                type="button"
                key={option}
                aria-pressed={filter === option}
                onClick={() => pick(option)}
              >
                {option}
                {option === "Saved" ? " (" + booked.length + ")" : ""}
              </button>
            ))}
          </div>
          <span className="sp-date">12 MAR 2027 · UTC</span>
        </nav>
        {visible.map((s) => {
          const saved = booked.includes(s)
          const clash = booked.find((b) => b !== s && b.time < s.end && s.time < b.end)
          const label = clash ? "Replace " + clash.name + " with " + s.name : "Save " + s.name
          return (
            <div className="sp-row" key={s.name}>
              <time>{s.time}</time>
              <div>
                <strong>{s.name}</strong>
                <small>{s.host}</small>
              </div>
              <div>
                {s.kind} / {s.room}
                {clash && <small>Swaps with {clash.name}</small>}
              </div>
              <button
                type="button"
                aria-label={label}
                title={label}
                aria-pressed={saved}
                onClick={() => toggle(s)}
              >
                <svg
                  viewBox="0 0 22 22"
                  aria-hidden="true"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  fill="none"
                >
                  <path d={saved ? "M3 11l5 5L19 5" : "M3 11h16M11 3v16"} />
                </svg>
              </button>
            </div>
          )
        })}
        {!visible.length && (
          <div className="sp-empty">Save a session with the + button to see it here.</div>
        )}
        <div className="sp-bottom">
          <span role="status">{message || "One session per time slot."}</span>
          <button type="button" disabled={!booked.length} onClick={download}>
            Export calendar ↓
          </button>
        </div>
      </div>
    </section>
  )
}
