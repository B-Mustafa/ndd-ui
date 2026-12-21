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
export default function StudioPortfolio() {
  const [work, setWork] = useState(false)
  return (
    <div className="arlo-studio">
      <style>{`
    .arlo-studio {box-sizing:border-box;width:100%;min-height:100%;display:flex;flex-direction:column;gap:3em;justify-content:space-between;background:radial-gradient(ellipse 26% 48% at 88% 54%,#e9631b,#ed6924 63%,transparent 64%),#ece9df;color:#171614;padding:6%;font:15px/1.5 Inter,system-ui,sans-serif;container-type:inline-size}
    .arlo-studio .arlo-row {display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:clamp(12px,2.2cqw,17px)}
    .arlo-studio button {background:#171614;border:0;color:white;border-radius:40px;cursor:pointer;padding:12px 18px;font:inherit}
    .arlo-studio h2 {color:inherit;letter-spacing:-.06em;font-size:clamp(28px,8cqw,100px);line-height:1;margin:0 0 16px}
    .arlo-studio p {font:inherit;color:inherit;margin:0 0 6px}
   `}</style>
      <div className="arlo-row">
        <b>Arlo Studio</b>
        <button type="button" onClick={() => setWork(!work)}>
          {work ? "About" : "Selected work"}
        </button>
      </div>
      <div aria-live="polite" style={{ maxWidth: "66%" }}>
        {work ? (
          <>
            <h2>Selected work</h2>
            <p>Ochre House · Interiors</p>
            <p>Field Study · Exhibition</p>
          </>
        ) : (
          <>
            <h2>
              Objects
              <br />
              in space.
            </h2>
            <p>Art direction and spatial design.</p>
          </>
        )}
      </div>
      <div className="arlo-row">
        London, UK<span>Independent practice</span>
      </div>
    </div>
  )
}
