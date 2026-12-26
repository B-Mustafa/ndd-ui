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

export interface KeyscapeProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Render 8 to 96 units of grid resolution. */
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

export function Keyscape({
  color = "#7b74ff",
  density = 48,
  speed = 0.8,
  paused = false,
  className,
  style,
}: KeyscapeProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0)
  const offset = useRef({ x: 0, y: 0 })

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

    let targetX = 0,
      targetY = 0
    const follow = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      targetX = clamp(event.clientX - box.left, 0, 0, box.width) / (box.width || 1) - 0.5
      targetY = clamp(event.clientY - box.top, 0, 0, box.height) / (box.height || 1) - 0.5
    }
    const center = () => {
      targetX = targetY = 0
    }

    const draw = () => {
      if (!width || !height) return
      const { sin, cos, min, max, ceil, hypot } = Math
      const t = phase.current
      const ink = getComputedStyle(canvas).color
      const u = max(5, max(width, height * 1.2) / (10 + count * 0.29))
      const h = u * 0.54
      const cx = width * (0.5 + 0.2 * sin(t * 0.71) + offset.current.x * 0.72)
      const cy = height * (0.5 + 0.17 * cos(t * 0.51) + offset.current.y * 0.72)
      ctx.save()
      ctx.fillStyle = "#0b0b12"
      ctx.fillRect(0, 0, width, height)
      const quad = (x: number, y: number, dx: number, dy: number, bx: number, by: number) => {
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + dx, y + dy)
        ctx.lineTo(x + dx + bx, y + dy + by)
        ctx.lineTo(x + bx, y + by)
        ctx.closePath()
        ctx.fill()
      }
      // Paint from the back row forward, so lifted tops occlude the next riser.
      for (let row = -1; row <= ceil(height / h) + 8; row++) {
        for (let col = -1; col < ceil(width / (2 * u)) + 1; col++) {
          const x = (2 * col + (row & 1)) * u,
            base = row * h
          const d = hypot(x - cx, (base - cy) * 1.28) / max(width, height)
          const crest = (0.5 + 0.5 * cos(27 * d - t * 3)) ** 3
          const rise = crest * Math.exp(-d * 2.3)
          const pulse = Math.exp(-d * d * 55)
          const intensity = min(1, 0.1 * crest + rise * 0.98 + pulse * 0.64)
          const y = base - u * (rise * 1.6 + pulse * 0.75)
          const w = u * 0.94,
            z = h * 0.94
          ctx.fillStyle = "#10111a"
          quad(x - w, y, w, z, 0, u * 2.6)
          ctx.fillStyle = "#070910"
          quad(x, y + z, w, -z, 0, u * 2.6)
          ctx.fillStyle = ink
          ctx.globalAlpha = intensity * 0.35
          quad(x - w, y, w, z, 0, u * 0.5)
          ctx.globalAlpha = intensity * 0.72
          quad(x, y + z, w, -z, 0, u * 0.5)
          ctx.globalAlpha = 1
          ctx.fillStyle = "#222534"
          quad(x, y - z, w, z, -w, z)
          ctx.globalAlpha = 0.045 + intensity * 0.95
          ctx.fillStyle = ink
          ctx.fill()
          ctx.globalAlpha = 0.09 + 0.33 * intensity
          ctx.strokeStyle = "#f6fdff"
          ctx.lineWidth = max(0.55, u * 0.02)
          ctx.stroke()
          ctx.globalAlpha = 1
        }
      }
      const shade = ctx.createRadialGradient(
        width / 2,
        height / 2,
        0,
        width / 2,
        height / 2,
        hypot(width, height) * 0.6,
      )
      shade.addColorStop(0, "transparent")
      shade.addColorStop(1, "#03030cda")
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, width, height)
      ctx.restore()
    }

    const tick = (now: number) => {
      if (now - last >= 32) {
        if (last) phase.current += Math.min(0.07, (now - last) / 1000) * rate
        offset.current.x += (targetX - offset.current.x) * 0.11
        offset.current.y += (targetY - offset.current.y) * 0.11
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
    canvas.addEventListener("pointermove", follow)
    canvas.addEventListener("pointerleave", center)
    canvas.addEventListener("pointercancel", center)
    size.observe(canvas)
    viewport.observe(canvas)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    resize()
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      canvas.removeEventListener("pointermove", follow)
      canvas.removeEventListener("pointerleave", center)
      canvas.removeEventListener("pointercancel", center)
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
