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
    "Which film can I send in?",
    "We develop 35 mm and 120 rolls in colour negative or black and white. Leave the film inside its canister or sealed paper backing.",
  ],
  [
    "How should I pack my rolls?",
    "Keep each roll in a plastic pot. Add your order number, wrap the pots in paper and use a padded envelope.",
  ],
  [
    "When will my scans arrive?",
    "Allow three working days for colour and five for black and white. We email a download link when the scans are ready.",
  ],
  [
    "Can I keep the negatives?",
    "Choose pickup or return postage on your order. We cut and sleeve each roll unless you request an uncut strip.",
  ],
]
function Film({ index }: { index: number }) {
  return (
    <svg className="lab-roll" viewBox="0 0 260 112" aria-hidden="true">
      <path d="M44 16H255V99H44Z" fill="#2f211c" />
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i} fill="#f8d99c">
          <rect x={84 + i * 12} y="20" width="7" height="5" />
          <rect x={84 + i * 12} y="90" width="7" height="5" />
        </g>
      ))}
      {answers.map((_, i) => (
        <g key={i} transform={"translate(" + (90 + i * 41) + " 29)"}>
          <rect width="37" height="56" fill={i === index ? "#ff5b20" : "#9e5436"} />
          <text
            x="18"
            y="34"
            fontSize="16"
            fontFamily="monospace"
            textAnchor="middle"
            fill={i === index ? "#191613" : "#ffe2be"}
          >
            0{i + 1}
          </text>
        </g>
      ))}
      <path fill="#221f1d" d="M32 0H53V8H80V108H6V8H32Z" />
      <path fill="#ffbe23" d="M9 14H77V101H9Z" />
      <path fill="#ff5b20" d="M9 80H77V101H9Z" />
      <path fill="#ffffff38" d="M18 14H30V101H18Z" />
      <text x="14" y="49" fontSize="27" fontWeight="900" fill="#231b14" letterSpacing="-2">
        400
      </text>
      <text x="14" y="65" fontSize="11" fontWeight="750" fill="#231b14">
        135 / 36
      </text>
    </svg>
  )
}

export default function FAQ() {
  const base = useId()
  const [active, open] = useState(0)
  return (
    <section aria-label="Frequently asked questions" className="ndd-questions">
      <style>{`
        .ndd-questions{width:100%;container-type:inline-size;color:#291e19;background:#f9ecd5;font:500 15px/1.45 Inter,Arial,sans-serif;letter-spacing:-.02em}
        .ndd-questions *{box-sizing:border-box}
        .ndd-faq-layout{display:grid;grid-template-columns:36% 1fr;gap:7%;padding:7cqw 6cqw}
        .ndd-questions h2{margin:.25em 0 .6em;font:690 clamp(34px,5.5cqw,98px)/.93 Inter,Arial,sans-serif;letter-spacing:-.079em;color:inherit}
        .lab-roll{width:83%;max-width:340px}.ndd-questions button:focus-visible{outline:2px solid #a03814;outline-offset:3px}
        .ndd-questions button:hover{color:#853315!important}
        @container(max-width:600px){.ndd-faq-layout{display:block;padding:8cqw 6cqw}.ndd-faq-layout .lab-roll{display:block;width:52%;margin-bottom:2em}}
        @media (prefers-reduced-motion: no-preference) {
          .lab-roll rect {transition:fill .22s ease-out}
          .ndd-answer {transition: grid-template-rows 360ms cubic-bezier(.32,0,.18,1)}
          .ndd-answer p {transition: opacity 220ms, transform 340ms cubic-bezier(.32,0,.18,1)}
          .ndd-answer[aria-hidden=false] p {transition-delay: 55ms}
          .ndd-question-icon {transition: transform 300ms cubic-bezier(.32,0,.18,1)}
        }
      `}</style>
      <div className="ndd-faq-layout">
        <div>
          <span style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: ".13em" }}>
            Frame 36 / Film lab
          </span>
          <h2>Film drop-off</h2>
          <Film index={active} />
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
                        color: "#664633",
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
