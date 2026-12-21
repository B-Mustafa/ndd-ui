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

export interface OrbitProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Render 8 to 96 strands. */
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

export function Orbit({
  color = "#ff8618",
  density = 48,
  speed = 0.8,
  paused = false,
  className,
  style,
}: OrbitProps) {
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
      const c = ctx,
        w = width,
        h = height,
        t = phase.current
      const { PI, sin, abs } = Math,
        tau = 2 * PI
      const colorValue = getComputedStyle(canvas).color
      c.clearRect(0, 0, w, h)
      c.save()
      c.save()
      c.translate(w / 2, h / 2)
      c.rotate(-0.45)
      c.globalCompositeOperation = "lighter"
      const r = Math.min(w * 0.38, h * 0.39)
      for (let i = 0; i < count; i++) {
        const progress = i / count
        const a = progress * PI + t * 0.18
        c.beginPath()
        c.ellipse(0, 0, r, r * (0.14 + 0.54 * abs(sin(progress * 3.5 + t * 0.6))), a, 0, tau)
        c.strokeStyle = colorValue
        c.globalAlpha = 0.28 + 0.37 * progress
        c.lineWidth = w < 480 ? 0.56 : 1
        c.stroke()
      }
      c.restore()
      c.restore()
    }
    const tick = (now: number) => {
      if (now - last >= 32) {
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
  }, [color, density, paused, speed, className, style])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", aspectRatio: "16 / 9", color, ...style }}
    />
  )
}
