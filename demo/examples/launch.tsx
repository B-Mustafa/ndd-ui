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
export default function ProductLaunch() {
  const [features, setFeatures] = useState(false)
  return (
    <div className="orbit-launch">
      <style>{`
   .orbit-launch {display:flex;flex-direction:column;justify-content:space-between;gap:3em;min-height:100%;width:100%;box-sizing:border-box;text-align:center;background:radial-gradient(ellipse 70% 70% at 50% 114%,#5a92df,#122745 39%,#090d16 90%);color:#fff;padding:5%;font:16px/1.45 Inter,system-ui,sans-serif;container-type:inline-size}
   .orbit-launch h2 {margin:0;line-height:1.05;font-size:clamp(32px,9cqw,95px);letter-spacing:-.065em;color:white}
   .orbit-launch p {color:#dfeaff;margin:22px auto;font:inherit;max-width:30em}
   .orbit-launch button {font:inherit;background:#fff;color:#101114;border:0;padding:11px 22px;border-radius:44px;cursor:pointer}
  `}</style>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <b>◉ Orbit</b>
        <span>For teams</span>
      </div>
      <div>
        <div aria-live="polite">
          {features ? (
            <>
              <h2>Made to share.</h2>
              <p>Shared notebooks · Fast search · Version history</p>
            </>
          ) : (
            <>
              <h2>Ideas in sync.</h2>
              <p>One shared space for your team’s notes, decisions and next steps.</p>
            </>
          )}
        </div>
        <button type="button" onClick={() => setFeatures(!features)}>
          {features ? "Go back" : "See features"}
        </button>
      </div>
      <small>Orbit for teams</small>
    </div>
  )
}
