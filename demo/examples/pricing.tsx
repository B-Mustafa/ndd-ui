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

export default function Pricing() {
  const [annual, setAnnual] = useState(false)
  return (
    <div
      style={{
        background: "#171719",
        padding: 26,
        width: "min(100%, 360px)",
        boxSizing: "border-box",
        borderRadius: 20,
        color: "#fff",
        border: "1px solid #ffffff25",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <strong style={{ fontSize: 24 }}>Studio</strong>
        <button
          type="button"
          aria-label="Annual billing"
          aria-pressed={annual}
          onClick={() => setAnnual(!annual)}
          style={{
            cursor: "pointer",
            padding: "12px 17px",
            fontSize: 15,
            border: 0,
            borderRadius: 32,
            color: annual ? "#111" : "#fff",
            background: annual ? "white" : "#303034",
          }}
        >
          {annual ? "Annual" : "Monthly"} ⇄
        </button>
      </div>
      <div aria-live="polite" style={{ paddingTop: 28, color: "#ccc" }}>
        <strong style={{ color: "white", fontSize: 42, letterSpacing: "-.05em" }}>
          {annual ? "$15" : "$18"}
        </strong>{" "}
        / month
        <div style={{ fontSize: 14, marginTop: 10 }}>
          {annual ? "Billed annually at $180" : "Monthly billing"}
        </div>
      </div>
    </div>
  )
}
