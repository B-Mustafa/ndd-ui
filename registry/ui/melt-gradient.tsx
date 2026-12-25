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

export interface MeltGradientProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Render 8 to 96 units of wave frequency. */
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

export function MeltGradient({
  color = "#ff5077",
  density = 48,
  speed = 0.8,
  paused = false,
  className,
  style,
}: MeltGradientProps) {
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
      const { sin, cos, max } = Math
      const t = phase.current
      const ink = getComputedStyle(canvas).color
      // Slice a moving gradient along a bent coordinate system. Drawing at
      // small intervals avoids a per-pixel shader or a dependency on WebGL.
      ctx.save()
      ctx.fillStyle = "#161039"
      ctx.fillRect(0, 0, width, height)
      const stride = max(1, Math.ceil(width / 640))
      const frequency = 2.6 + count * 0.05
      for (let x = 0; x < width; x += stride) {
        const u = x / width
        const bend = 0.19 * sin(u * frequency + t * 0.53) + 0.07 * cos(u * 8 - t * 0.35)
        const lip = 0.46 + bend + 0.15 * cos(u * 3 + t * 0.31)
        const spread = 0.7 + 0.17 * cos(u * 5.3 - t * 0.42) + 0.11 * sin(t * 0.42 + u * 6)
        const ramp = ctx.createLinearGradient(
          0,
          height * (lip - spread * 0.57),
          0,
          height * (lip + spread * 0.54),
        )
        ramp.addColorStop(0, "#120e31")
        ramp.addColorStop(0.17, "#422377")
        ramp.addColorStop(0.38, ink)
        ramp.addColorStop(0.52, "#ffe7c4")
        ramp.addColorStop(0.62, ink)
        ramp.addColorStop(0.82, "#622580")
        ramp.addColorStop(1, "#180d3e")
        ctx.fillStyle = ramp
        ctx.fillRect(x, 0, stride + 1, height)
      }
      // Drift a second, cooler fold across the first.
      ctx.globalCompositeOperation = "screen"
      const glow = ctx.createRadialGradient(
        width * 0.8,
        height * 0.23,
        0,
        width * 0.8,
        height * 0.23,
        max(width, height) * 0.62,
      )
      glow.addColorStop(0, "#385efe")
      glow.addColorStop(1, "transparent")
      ctx.fillStyle = glow
      ctx.globalAlpha = 0.79 + 0.16 * cos(t * 0.52)
      ctx.fillRect(0, 0, width, height)
      const second = ctx.createRadialGradient(
        width * 0.14,
        height * 0.76,
        0,
        width * 0.14,
        height * 0.76,
        max(width, height) * 0.6,
      )
      second.addColorStop(0, ink)
      second.addColorStop(1, "transparent")
      ctx.fillStyle = second
      ctx.globalAlpha = 0.54 + 0.22 * sin(t * 0.45)
      ctx.fillRect(0, 0, width, height)
      ctx.restore()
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
