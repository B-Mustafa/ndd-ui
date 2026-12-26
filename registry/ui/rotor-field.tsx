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

import { useEffect, useRef, type CSSProperties } from "react"

export interface RotorFieldProps {
  /** Blade pigment. Accepts CSS colors and custom properties. */
  color?: string
  /** Number of metal blades, clamped to 8–96. */
  density?: number
  /** Rotation multiplier from 0 to 3. Zero freezes the sculpture. */
  speed?: number
  paused?: boolean
  /** Follow the pointer within the canvas or across its parent. */
  track?: "canvas" | "parent" | "none"
  /** Leave space on the left of wide banners and show a rotating dial. */
  banner?: boolean
  className?: string
  style?: CSSProperties
}

export function RotorField({
  color = "#ff6614",
  density = 64,
  speed = 0.8,
  paused = false,
  track = "canvas",
  banner = false,
  className,
  style,
}: RotorFieldProps) {
  const node = useRef<HTMLCanvasElement>(null)
  const pose = useRef({ angle: 0, x: 0, y: 0 })
  useEffect(() => {
    const element = node.current
    const ctx = element?.getContext("2d")
    if (!element || !ctx) return
    const canvas = element,
      c = ctx
    const surface = track === "parent" ? (canvas.parentElement ?? canvas) : canvas
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const count = Number.isFinite(density) ? Math.round(Math.max(8, Math.min(density, 96))) : 64
    const rate = Number.isFinite(speed) ? Math.min(3, Math.max(0, speed)) : 0.8
    const state = pose.current
    let frame = 0,
      previous = 0,
      visible = true,
      width = 0,
      height = 0,
      x = 0,
      y = 0,
      kick = 0
    const { sin, cos, PI } = Math
    const pigment = getComputedStyle(canvas).color
    // Cache discrete shades rather than parsing a unique CSS color per face and frame.
    const shades = new Map<string, string>()
    const shade = (other: string, percent: number) => {
      const amount = Math.round(percent)
      const key = other + amount
      if (!shades.has(key))
        shades.set(key, "color-mix(in srgb, " + pigment + ", " + other + " " + amount + "%)")
      return shades.get(key)!
    }
    // Sweep rounded rectangular cross sections around a ring. The long edge
    // twists through one full turn as it travels around the circumference.
    const outline = Array.from({ length: 24 }, (_, i) => {
      const a = ((Math.floor(i / 6) + (i % 6) / 5) * PI) / 2
      return [
        (i < 6 || i >= 18 ? 0.34 : -0.34) + 0.049 * cos(a),
        (i < 12 ? 0.127 : -0.127) + 0.049 * sin(a),
      ]
    })
    function paint() {
      c.clearRect(0, 0, width, height)
      const a = state.angle,
        pitch = 0.77 + 0.2 * sin(a * 1.6) + state.y * 0.63,
        roll = -0.54 + 0.12 * cos(a) + state.x * 0.66
      const wide = banner && width > 600 && width / height > 1.55
      const origin = width * (wide ? 0.735 : 0.5)
      // Leave space for the long ticks even inside a phone-sized preview.
      const scale = banner
        ? Math.max(1, Math.min(height * 0.384, (Math.min(width - origin, height / 2) - 14) / 1.215))
        : Math.min(width * 0.415, height * 0.428)
      if (banner) {
        // The registration marks turn more slowly than the blades.
        c.save()
        c.translate(origin, height * 0.5)
        c.rotate(a * 0.083 + state.x * 0.075)
        c.strokeStyle = pigment
        for (let i = 0; i < 240; i++) {
          const strong = i % 20 === 0
          const r = 1.215 * scale
          c.lineWidth = strong ? 1.5 : 1
          c.globalAlpha = strong ? 0.61 : 0.23
          c.beginPath()
          c.moveTo(r, 0)
          c.lineTo(r + (strong ? 10 : i % 5 === 0 ? 6 : 2.2), 0)
          c.stroke()
          c.rotate(PI / 120)
        }
        c.globalAlpha = 0.14
        c.lineWidth = 0.7
        c.beginPath()
        c.arc(0, 0, scale * 1.178, 0, PI * 2)
        c.stroke()
        c.restore()
      }
      const cy = cos(pitch),
        sy = sin(pitch),
        cr = cos(roll),
        sr = sin(roll)
      const slices = Array.from({ length: count }, (_, i) => {
        const phi = (2 * PI * i) / count + a * 0.41,
          twist = phi - a - 0.26 + 0.45 * state.x
        const u = cos(phi),
          v = sin(phi),
          p = cos(twist),
          q = sin(twist)
        function project(r: number, s: number) {
          const radius = 0.69 + r * p - s * q
          const z = r * q + s * p
          const h = radius * v * cy - z * sy
          const depth = radius * v * sy + z * cy
          const k = (scale * 4.6) / (4.6 - depth)
          return {
            x: origin + k * (radius * u * cr - h * sr),
            y: height * 0.5 + k * (radius * u * sr + h * cr),
            depth,
          }
        }
        return { project, depth: project(0, 0).depth, phi, twist }
      })
      slices.sort((s, t) => s.depth - t.depth)
      for (const slice of slices) {
        const { project, phi, twist } = slice
        const start = project(-0.39, -0.17),
          end = project(0.39, 0.17)
        const spec = Math.pow(Math.abs(cos(phi + twist * 0.38 - 0.35 + state.y)), 6)
        const grad = c.createLinearGradient(start.x, start.y, end.x, end.y)
        grad.addColorStop(0, shade("#ffede1", 25 + spec * 60))
        grad.addColorStop(0.13, shade("#ffe8b9", spec * 77))
        grad.addColorStop(0.48, shade("#461100", 22 - spec * 19))
        grad.addColorStop(0.84, shade("#180402", 94 - spec * 30))
        grad.addColorStop(1, shade("#ffeaba", 10 + spec * 65))
        c.beginPath()
        for (const [j, pt] of outline.entries()) {
          const point = project(pt[0], pt[1])
          if (j === 0) c.moveTo(point.x, point.y)
          else c.lineTo(point.x, point.y)
        }
        c.closePath()
        c.fillStyle = grad
        c.fill()
        c.lineWidth = Math.max(0.55, scale * 0.005)
        c.strokeStyle = shade("#ffe9da", 18 + 55 * spec)
        c.stroke()
      }
    }
    function tick(now: number) {
      const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0
      previous = now
      const approach = 1 - Math.exp(-6 * dt)
      state.x += (x - state.x) * approach
      state.y += (y - state.y) * approach
      state.angle += dt * rate * (0.41 + kick)
      kick *= Math.exp(-3 * dt)
      paint()
      frame = requestAnimationFrame(tick)
    }
    function sync() {
      cancelAnimationFrame(frame)
      previous = 0
      if (!visible || document.hidden) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      if (!width || !height) return
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      paint()
      if (!paused && rate && !media.matches) frame = requestAnimationFrame(tick)
    }
    function follow(e: PointerEvent) {
      if (paused || media.matches || !rate) return
      const bounds = surface.getBoundingClientRect()
      x = (2 * (e.clientX - bounds.left)) / bounds.width - 1
      y = (2 * (e.clientY - bounds.top)) / bounds.height - 1
      if (e.type === "pointerdown" && e.target === canvas) kick = 4
    }
    function rest() {
      x = y = 0
    }
    const resize = new ResizeObserver(sync)
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    resize.observe(canvas)
    intersection.observe(canvas)
    if (track !== "none") {
      surface.addEventListener("pointermove", follow)
      surface.addEventListener("pointerdown", follow)
      surface.addEventListener("pointerleave", rest)
      surface.addEventListener("pointercancel", rest)
    }
    document.addEventListener("visibilitychange", sync)
    media.addEventListener("change", sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      intersection.disconnect()
      document.removeEventListener("visibilitychange", sync)
      media.removeEventListener("change", sync)
      surface.removeEventListener("pointermove", follow)
      surface.removeEventListener("pointerdown", follow)
      surface.removeEventListener("pointerleave", rest)
      surface.removeEventListener("pointercancel", rest)
    }
  }, [color, density, paused, speed, track, banner])
  return (
    <canvas
      ref={node}
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", aspectRatio: "16 / 9", color, ...style }}
    />
  )
}
