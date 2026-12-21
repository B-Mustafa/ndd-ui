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
import { useId, useState } from "react"

const answers = [
  [
    "Can I change the styling?",
    "Yes. Edit the colors, spacing and typography directly in the component.",
  ],
  [
    "How do I install it?",
    "Copy the source into a component file in your React project and import the default export.",
  ],
  ["Can I add more questions?", "Add one question and answer pair per entry to the answers array."],
]
export default function FAQ() {
  const base = useId()
  const [active, open] = useState(0)
  return (
    <div
      style={{
        background: "#171719",
        padding: 26,
        width: "min(100%, 410px)",
        boxSizing: "border-box",
        borderRadius: 20,
        color: "#fff",
        border: "1px solid #ffffff25",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <strong style={{ fontSize: 24, display: "block", marginBottom: 18 }}>Quick answers</strong>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .ndd-answer {transition: grid-template-rows 360ms cubic-bezier(.32,0,.18,1)}
          .ndd-answer p {transition: opacity 220ms, transform 340ms cubic-bezier(.32,0,.18,1)}
          .ndd-answer[aria-hidden=false] p {transition-delay: 55ms}
          .ndd-question-icon {transition: transform 300ms cubic-bezier(.32,0,.18,1)}
        }
      `}</style>
      {answers.map(([question, answer], i) => {
        const id = base + "-answer-" + i
        const expanded = active === i
        return (
          <div key={question} style={{ borderTop: "1px solid #ffffff25" }}>
            <button
              type="button"
              id={id + "-button"}
              aria-controls={id}
              aria-expanded={expanded}
              onClick={() => open(expanded ? -1 : i)}
              style={{
                display: "flex",
                width: "100%",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "start",
                gap: 12,
                padding: "16px 0",
                border: 0,
                cursor: "pointer",
                font: "inherit",
                fontWeight: 500,
                fontSize: 16,
                letterSpacing: "-.02em",
                background: "transparent",
                color: "inherit",
                opacity: 1,
              }}
            >
              {question}
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 20 20"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.6"
                style={{ flexShrink: 0 }}
              >
                <path d="M3 10h14" />
                <path
                  className="ndd-question-icon"
                  d="M10 3v14"
                  style={{
                    transformOrigin: "center",
                    transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
                  }}
                />
              </svg>
            </button>
            <div
              className="ndd-answer"
              id={id}
              role="region"
              aria-labelledby={id + "-button"}
              aria-hidden={!expanded}
              style={{ display: "grid", gridTemplateRows: expanded ? "1fr" : "0fr" }}
            >
              <div style={{ minHeight: 0, overflow: "hidden" }}>
                <p
                  style={{
                    color: "#bdbdc1",
                    margin: 0,
                    paddingBottom: 18,
                    lineHeight: 1.55,
                    fontSize: 15,
                    opacity: expanded ? 1 : 0,
                    transform: expanded ? "translateY(0)" : "translateY(-6px)",
                  }}
                >
                  {answer}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
