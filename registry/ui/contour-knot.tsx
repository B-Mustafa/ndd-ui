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

export interface ContourKnotProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Shading color for the solid interior of each ring. */
  ink?: string
  /** Render 8 to 96 contour groups. */
  density?: number
  /** Motion multiplier from 0 to 3. Zero freezes the frame. */
  speed?: number
  paused?: boolean
  className?: string
  style?: CSSProperties
}

function clamp(value: number, fallback: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}

function paint(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  count: number,
  colorValue: string,
  ink: string,
) {
  const { sin, cos, PI, hypot } = Math,
    tau = PI * 2
  const pitch = 0.44 + sin(t * 0.39) * 0.135,
    yaw = -0.11 + cos(0.41 * t) * 0.22,
    roll = 0.28 + Math.sin(0.28 * t) * 0.17
  // Project a torus knot and sample its tangent to orient each contour.
  const path = (a: number) => {
    const r = 1.8 + 0.62 * cos(3 * a)
    const x = r * cos(2 * a),
      y = r * sin(2 * a),
      z = 1.21 * sin(3 * a)
    const u = y * cos(pitch) - z * sin(pitch),
      v = y * sin(pitch) + z * cos(pitch)
    const p = x * cos(yaw) + v * sin(yaw)
    return [
      p * cos(roll) - u * sin(roll),
      p * sin(roll) + u * cos(roll),
      v * cos(yaw) - x * sin(yaw),
    ]
  }
  const radius = 0.605
  const rings = []
  let l = Infinity,
    r = -Infinity,
    b = -Infinity,
    f = Infinity
  for (let i = 0; i < count; i++) {
    const a = (i / count) * tau
    const [x, y, z] = path(a)
    const [nx, ny, nz] = path(a + 0.002)
    const dx = nx - x,
      dy = ny - y,
      dz = nz - z
    const thick = Math.abs(dz) / hypot(dx, dy, dz)
    const angle = Math.atan2(dy, dx) + PI / 2
    rings.push({ x, y, z, angle, thick })
    l = Math.min(l, x - radius)
    r = Math.max(r, x + radius)
    f = Math.min(f, y - radius)
    b = Math.max(b, y + radius)
  }
  const k = Math.min(w / (r - l), h / (b - f) / 0.72) * 0.955
  c.clearRect(0, 0, w, h)
  c.save()
  c.translate(w / 2, h / 2)
  c.scale(k, k * 0.72)
  c.translate(-(l + r) / 2, -(f + b) / 2)
  c.lineWidth = Math.max(0.85, k * 0.019) / k
  c.strokeStyle = colorValue
  c.fillStyle = ink
  for (const { x, y, z, angle, thick } of rings.sort((a, b) => a.z - b.z)) {
    c.beginPath()
    c.ellipse(x, y, radius, radius * thick, angle, 0, tau)
    c.globalAlpha = 1
    c.fill()
    c.globalAlpha = Math.max(0.18, Math.min(1, 0.67 + 0.25 * z))
    c.stroke()
    if (z > 1.04) {
      c.strokeStyle = "#fff4db"
      c.globalAlpha = Math.min(0.65, (z - 1.04) * 0.6)
      c.stroke()
      c.strokeStyle = colorValue
    }
  }
  c.restore()
}

export function ContourKnot({
  color = "#ff8618",
  ink = "#080808",
  density = 48,
  speed = 0.8,
  paused = false,
  className,
  style,
}: ContourKnotProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const count = Math.round(clamp(density, 48, 8, 96))
    const rate = clamp(speed, 0.8, 0, 3)
    let visible = true
    let frame: number | null = null
    let last = 0
    let width = 0
    let height = 0

    const draw = () => {
      if (!width || !height) return
      paint(
        ctx,
        width,
        height,
        phase.current,
        Math.min(count * 9, Math.max(120, Math.round(width * 1.3))),
        getComputedStyle(canvas).color,
        ink,
      )
    }
    const tick = (now: number) => {
      if (now - last >= 38) {
        if (last) phase.current += Math.min(0.07, (now - last) / 1000) * rate
        last = now
        draw()
      }
      frame = requestAnimationFrame(tick)
    }

    const sync = () => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      last = 0
      if (!visible || document.hidden || !width || !height) return
      draw()
      if (!paused && rate && !motion.matches) frame = requestAnimationFrame(tick)
    }

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const scale = Math.min(window.devicePixelRatio || 1, 2, 4096 / (Math.max(width, height) || 1))
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      sync()
    }

    const size = new ResizeObserver(resize)
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    size.observe(canvas)
    viewport.observe(canvas)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    resize()
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      size.disconnect()
      viewport.disconnect()
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [color, ink, density, paused, speed, className, style])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", aspectRatio: "16 / 9", color, ...style }}
    />
  )
}
