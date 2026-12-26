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
  [
    "Can I use a block in client work?",
    "Yes. Keep the MIT copyright and permission notice in the source you distribute.",
  ],
  ["Can I add more questions?", "Add one question and answer pair per entry to the answers array."],
]
export default function FAQ() {
  const base = useId()
  const [active, open] = useState(0)
  return (
    <section aria-label="Frequently asked questions" className="ndd-questions">
      <style>{`
        .ndd-questions{width:100%;container-type:inline-size;color:#172f29;background:#f1f4e6;font:500 15px/1.45 Inter,Arial,sans-serif;letter-spacing:-.02em}
        .ndd-questions *{box-sizing:border-box}
        .ndd-faq-layout{display:grid;grid-template-columns:36% 1fr;gap:7%;padding:7cqw 6cqw}
        .ndd-questions h2{margin:.25em 0 .6em;font:530 clamp(42px,6.7cqw,98px)/.93 Georgia,serif;letter-spacing:-.063em;color:inherit}
        .ndd-questions button:focus-visible{outline:2px solid #1f7c40;outline-offset:3px}
        .ndd-questions button:hover{color:#26614e!important}
        @container(max-width:600px){.ndd-faq-layout{display:block;padding:8cqw 6cqw}.ndd-faq-layout svg{display:block;margin-bottom:1.2em}}
        @media (prefers-reduced-motion: no-preference) {
          .ndd-answer {transition: grid-template-rows 360ms cubic-bezier(.32,0,.18,1)}
          .ndd-answer p {transition: opacity 220ms, transform 340ms cubic-bezier(.32,0,.18,1)}
          .ndd-answer[aria-hidden=false] p {transition-delay: 55ms}
          .ndd-question-icon {transition: transform 300ms cubic-bezier(.32,0,.18,1)}
        }
      `}</style>
      <div className="ndd-faq-layout">
        <div>
          <span style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: ".13em" }}>
            Support
          </span>
          <h2>Quick answers.</h2>
          <svg aria-hidden="true" width="85" height="44" viewBox="0 0 85 44">
            {[0, 1, 2, 3, 4].map((i) => (
              <ellipse
                key={i}
                cx={20 + i * 11}
                cy="22"
                rx="17"
                ry="20"
                fill="none"
                stroke="currentColor"
                transform={`rotate(25 ${20 + i * 11} 22)`}
              />
            ))}
          </svg>
        </div>
        <div style={{ borderBottom: "1px solid #19271942" }}>
          {answers.map(([question, answer], i) => {
            const id = base + "-answer-" + i
            const expanded = active === i
            return (
              <div key={question} style={{ borderTop: "1px solid #19271942" }}>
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
                    padding: "1.25em 0",
                    border: 0,
                    cursor: "pointer",
                    font: "inherit",
                    fontWeight: 500,
                    fontSize: "clamp(16px,2cqw,24px)",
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
                        color: "#456254",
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
      </div>
    </section>
  )
}
