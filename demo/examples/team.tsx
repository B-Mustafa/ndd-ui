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
const people = ["Mia Chen", "Jon Bell", "Avi Patel"]
export default function TeamPicker() {
  const [members, setMembers] = useState<string[]>([])
  return (
    <div
      style={{
        background: "#171719",
        padding: 24,
        width: "min(100%, 370px)",
        boxSizing: "border-box",
        borderRadius: 20,
        color: "#fff",
        border: "1px solid #ffffff25",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <strong style={{ fontSize: 23, display: "block", marginBottom: 16 }}>Project team</strong>
      {people.map((name, i) => {
        const added = members.includes(name)
        return (
          <div
            key={name}
            style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0" }}
          >
            <span
              aria-hidden="true"
              style={{
                background: ["#fed9ab", "#bcdaf5", "#d2c3f7"][i],
                color: "#151515",
                borderRadius: "50%",
                width: 34,
                height: 34,
                display: "grid",
                placeItems: "center",
              }}
            >
              {name[0]}
            </span>
            {name}
            <button
              type="button"
              aria-label={"Select " + name}
              aria-pressed={added}
              onClick={() =>
                setMembers(added ? members.filter((other) => other !== name) : [...members, name])
              }
              style={{
                cursor: "pointer",
                marginLeft: "auto",
                borderRadius: 10,
                padding: "10px 16px",
                fontSize: 14,
                border: 0,
                color: added ? "#111" : "#fff",
                background: added ? "white" : "#303034",
              }}
            >
              {added ? "Added" : "Add"}
            </button>
          </div>
        )
      })}
      <div aria-live="polite" style={{ marginTop: 14, color: "#bbb", fontSize: 14 }}>
        {members.length} selected
      </div>
    </div>
  )
}
