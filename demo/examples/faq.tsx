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
      {answers.map(([question, answer], i) => (
        <details
          key={question}
          open={i === 0}
          style={{ borderTop: "1px solid #ffffff25", padding: "14px 0" }}
        >
          <summary style={{ cursor: "pointer", fontSize: 16 }}>{question}</summary>
          <p style={{ color: "#bbb", margin: "10px 0 0", fontSize: 15, lineHeight: 1.55 }}>
            {answer}
          </p>
        </details>
      ))}
    </div>
  )
}
